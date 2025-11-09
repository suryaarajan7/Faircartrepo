
import React from 'react';
import { SparklesIcon } from './Icons';

export const InlineAd: React.FC = () => {
  return (
    <a 
      href="#" 
      onClick={(e) => e.preventDefault()}
      className="bg-slate-800 rounded-lg p-6 my-2 flex items-center justify-between col-span-full hover:bg-slate-700 transition-colors"
    >
      <div className="text-white">
        <p className="text-xs font-bold uppercase tracking-wider text-accenture-green">Sponsored</p>
        <h4 className="text-xl font-bold mt-1">Get the Perfect Night's Sleep</h4>
        <p className="text-slate-300 text-sm">Shop premium mattresses from SleepyHead. Starting at just ₹8,999.</p>
      </div>
      <div className="hidden sm:block">
        <SparklesIcon className="w-12 h-12 text-accenture-green opacity-80" />
      </div>
    </a>
  );
};
