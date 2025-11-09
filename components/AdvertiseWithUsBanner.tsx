
import React from 'react';
import { useToast } from '../context/ToastContext';

export const AdvertiseWithUsBanner: React.FC = () => {
  const { showToast } = useToast();

  const handleContactClick = () => {
    showToast('Please contact sales@faircart.dev for advertising inquiries.');
  };

  return (
    <div className="bg-green-100 border-2 border-dashed border-green-300 rounded-lg p-8 my-8 text-center overflow-hidden relative animate-fade-in">
      <div className="absolute -top-10 -left-10 w-32 h-32 bg-green-200/50 rounded-full filter blur-xl"></div>
      <div className="absolute -bottom-12 -right-4 w-48 h-48 bg-green-200/50 rounded-full filter blur-xl"></div>
      
      <div className="relative z-10">
        <h2 className="text-3xl md:text-4xl font-extrabold text-green-800">
          Feature Your Products Here!
        </h2>
        <p className="mt-2 text-lg text-green-700">
          Want to reach thousands of savvy shoppers?
        </p>
        <button 
          onClick={handleContactClick}
          className="mt-6 px-8 py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition-all hover:shadow-lg hover:-translate-y-0.5"
        >
          Advertise With Us
        </button>
      </div>
    </div>
  );
};
