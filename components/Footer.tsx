
import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white shadow-inner mt-12 py-6">
      <div className="container mx-auto px-4 text-center text-slate-500">
        <p>&copy; {new Date().getFullYear()} FairCart. All Rights Reserved.</p>
        <p className="text-sm mt-1">Simplifying your cross-platform shopping experience.</p>
      </div>
    </footer>
  );
};