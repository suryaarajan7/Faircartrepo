import React from 'react';
import { logoIconUrl } from '../assets/logo';

export const AnimatedLogo: React.FC = () => {
    return (
        <div className="flex flex-col items-center justify-center">
            <div className="w-40 h-40 rounded-full animate-pulse">
                <img src={logoIconUrl} alt="FairCart Loading..." className="w-full h-full" />
            </div>
        </div>
    );
};