
import React from 'react';

export const BottomPageAd: React.FC = () => {
    return (
        <div className="my-12 p-8 bg-gray-100 rounded-lg text-center border-2 border-dashed">
            <p className="text-sm font-semibold text-gray-500 uppercase">Advertisement</p>
            <h3 className="text-2xl font-bold text-gray-800 mt-2">Discover Noise Smartwatches</h3>
            <p className="text-gray-600 mt-1">Track your fitness in style. Starting from ₹1,499.</p>
            <a href="#" onClick={e => e.preventDefault()} className="mt-4 inline-block px-6 py-2 bg-gray-800 text-white font-semibold rounded-md hover:bg-gray-700">
                Shop Now
            </a>
        </div>
    );
};
