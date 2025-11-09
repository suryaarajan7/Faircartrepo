import React, { useState, FormEvent, useRef, ChangeEvent } from 'react';
import { FilterState } from '../types';
import { CameraIcon, SearchIcon } from './Icons';
import { GoogleGenAI } from '@google/genai';

interface HomeSearchProps {
  onSearch: (query: string, filters?: Partial<FilterState>) => void;
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

// Helper to convert file to base64 and the format Gemini needs
const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};


export const HomeSearch: React.FC<HomeSearchProps> = ({ onSearch }) => {
  const [query, setQuery] = useState('');
  const [isImageSearching, setIsImageSearching] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query);
    }
  };

  const handleImageSearchClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsImageSearching(true);
    try {
      const imagePart = await fileToGenerativePart(file);
      const textPart = { text: 'Identify the main product in this image and return a concise, effective e-commerce search query for it. Respond with only the search query text, and nothing else.' };
      
      const response = await ai.models.generateContent({
          model: 'gemini-flash-latest',
          contents: { parts: [imagePart, textPart] }
      });

      const searchQuery = response.text.trim();
      if (searchQuery) {
        onSearch(searchQuery);
      } else {
        alert("Sati couldn't identify a product in the image. Please try another one.");
      }
    } catch (error) {
      console.error("Image search failed:", error);
      alert("There was an error processing the image. Please try again.");
    } finally {
      setIsImageSearching(false);
      // Reset file input value to allow selecting the same file again
      if(event.target) {
        event.target.value = '';
      }
    }
  };

  return (
    <div className="w-full my-12 flex flex-col items-center gap-4">
      <form onSubmit={handleSubmit} className="dynamic-search-pill" role="search" aria-label="Sati AI Search">
        <div className="home-search-pill__inner">
          <SearchIcon className="w-5 h-5 text-slate-400 flex-shrink-0" />
          <input
            type="text"
            className="home-search-pill__input"
            placeholder='"Ask Sati": show me black dress with white flowers...'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="button" onClick={handleImageSearchClick} className="home-search-pill__camera-btn" title="Search by image" disabled={isImageSearching}>
            {isImageSearching ? (
                <svg className="animate-spin h-6 w-6 text-accenture-text" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
            ) : (
                <CameraIcon className="w-6 h-6" />
            )}
          </button>
        </div>
      </form>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        capture="environment"
        className="hidden"
      />
    </div>
  );
};
