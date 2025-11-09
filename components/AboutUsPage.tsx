import React from 'react';
import { ArrowLeftIcon, BotIcon, ShieldCheckIcon, CpuChipIcon } from './Icons';
import { logoIconUrl } from '../assets/logo';

interface AboutUsPageProps {
  onBack: () => void;
}

export const AboutUsPage: React.FC<AboutUsPageProps> = ({ onBack }) => {
  return (
    <div className="w-full max-w-4xl mx-auto animate-fade-in p-4 sm:p-0">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 mb-6 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-accenture-green rounded-md px-2 py-1 -ml-2"
      >
        <ArrowLeftIcon className="w-4 h-4" />
        Back to Home
      </button>

      <div className="bg-white p-6 sm:p-10 rounded-lg shadow-md border border-slate-200">
        <div className="text-center mb-10">
          <img src={logoIconUrl} alt="FairCart Logo" className="w-24 h-24 mx-auto mb-2" />
          <h1 className="text-4xl font-extrabold text-slate-800">About FairCart</h1>
          <p className="mt-2 text-lg text-slate-500">Your Unified AI Shopping Companion</p>
        </div>

        <div className="space-y-12">
          {/* Our Mission Section */}
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-accenture-text mb-3">Our Mission: Simplifying Indian E-commerce</h2>
              <p className="text-slate-600 leading-relaxed">
                The Indian e-commerce landscape is vibrant, but chaotic. With countless platforms, fluctuating prices, and endless product options, finding the best deal can be overwhelming. FairCart was born from a simple idea: to bring clarity to this chaos. Our mission is to save you time and money by aggregating products from top retailers like Amazon, Flipkart, and Myntra into a single, easy-to-use platform.
              </p>
            </div>
            <div className="p-6 bg-slate-100 rounded-lg">
                <img src="https://images.unsplash.com/photo-1556740738-b6a63e27c4df?q=80&w=800&auto=format&fit=crop" alt="E-commerce" className="w-48 h-48 object-cover rounded-md"/>
            </div>
          </div>

          {/* Sati AI Section */}
          <div className="flex flex-col md:flex-row-reverse items-center gap-8">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-accenture-text mb-3">Meet Sati: Your AI Shopping Companion</h2>
              <p className="text-slate-600 leading-relaxed">
                Sati is the heart of FairCart. Powered by Google's advanced Gemini AI, Sati is more than just a search bar. She's a conversational expert ready to help you with deep product analysis, price comparisons, and personalized recommendations. From voice commands on the go to complex "quality vs. budget" scenarios, Sati is your guide to smarter shopping.
              </p>
            </div>
            <div className="p-6 bg-slate-100 rounded-full">
              <BotIcon className="w-24 h-24 text-accenture-green" />
            </div>
          </div>

          {/* Our Story Section */}
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-accenture-text mb-3">Our Story: Built with AI, for You</h2>
              <p className="text-slate-600 leading-relaxed">
                FairCart has a unique origin story. With zero human payroll, our platform is developed and maintained almost entirely by an AI-powered Gemini code assistant. This "AI-first" approach allows us to stay lean, innovate rapidly, and focus all our resources on a single goal: building the best possible shopping experience for you. We are a testament to the power of technology to create value efficiently.
              </p>
            </div>
             <div className="p-6 bg-slate-100 rounded-full">
              <CpuChipIcon className="w-24 h-24 text-accenture-green" />
            </div>
          </div>

          {/* Our Promise Section */}
          <div className="text-center border-t border-slate-200 pt-10">
            <ShieldCheckIcon className="w-16 h-16 text-accenture-green mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-accenture-text mb-3">Our Promise to You</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              We are committed to being a user-focused, privacy-first platform. Your trust is our most important asset. We adhere to the latest data protection regulations, like India's DPDP Act, ensuring your shopping data is handled with the utmost care and transparency. At FairCart, smarter shopping is also safer shopping.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};