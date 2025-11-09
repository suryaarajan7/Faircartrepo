

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { CartIcon, GlobeIcon } from './Icons';

type OnboardingData = {
    location: string;
    language: string;
    currency: string;
};

const ProgressBar: React.FC<{ step: number; totalSteps: number }> = ({ step, totalSteps }) => {
    const progressPercentage = (step / totalSteps) * 100;
    return (
        <div className="w-full bg-slate-200 rounded-full h-2.5 mb-8">
            <div
                className="bg-accenture-green h-2.5 rounded-full transition-all duration-500"
                style={{ width: `${progressPercentage}%` }}
            ></div>
        </div>
    );
};


export const Onboarding: React.FC = () => {
    const { updateProfile, user } = useAuth();
    const [step, setStep] = useState(1);
    const [settings, setSettings] = useState<OnboardingData>({
        location: 'India',
        language: 'English',
        currency: 'INR',
    });

    const handleNext = () => setStep(prev => prev + 1);
    const handleBack = () => setStep(prev => prev - 1);

    const handleFinish = () => {
        updateProfile(settings);
        // The App component will automatically transition away once the user object is updated.
    };
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setSettings(prev => ({ ...prev, [name]: value }));
    };

    const renderStep = () => {
        switch (step) {
            case 1:
                return (
                    <>
                        <h2 className="mt-4 text-3xl font-bold text-slate-800">Welcome to FairCart!</h2>
                        <p className="mt-2 text-sm text-slate-500">Let's get your account set up for the best shopping experience.</p>
                        <div className="mt-8">
                            <button onClick={handleNext} className="w-full flex justify-center py-3 px-4 text-sm font-medium text-slate-800 bg-accenture-green rounded-md hover:bg-accenture-green-dark">
                                Get Started
                            </button>
                        </div>
                    </>
                );
            case 2:
                return (
                     <>
                        <GlobeIcon className="w-12 h-12 mx-auto text-accenture-text" />
                        <h2 className="mt-4 text-2xl font-bold text-slate-800">Where are you shopping?</h2>
                        <p className="mt-2 text-sm text-slate-500">This helps us show products available in your region.</p>
                        <div className="mt-6">
                            <label htmlFor="location" className="sr-only">Location</label>
                            <select name="location" id="location" value={settings.location} onChange={handleChange} className="mt-1 block w-full pl-3 pr-10 py-3 border-2 border-slate-300 rounded-md focus:ring-accenture-green focus:border-accenture-green">
                                <option>India</option>
                                <option>United States</option>
                                <option>United Kingdom</option>
                            </select>
                        </div>
                        <div className="mt-8">
                            <button onClick={handleNext} className="w-full flex justify-center py-3 px-4 text-sm font-medium text-slate-800 bg-accenture-green rounded-md hover:bg-accenture-green-dark">
                                Next
                            </button>
                        </div>
                    </>
                );
             case 3:
                return (
                     <>
                        <GlobeIcon className="w-12 h-12 mx-auto text-accenture-text" />
                        <h2 className="mt-4 text-2xl font-bold text-slate-800">Choose your language</h2>
                         <div className="mt-6">
                            <label htmlFor="language" className="sr-only">Language</label>
                            <select name="language" id="language" value={settings.language} onChange={handleChange} className="mt-1 block w-full pl-3 pr-10 py-3 border-2 border-slate-300 rounded-md focus:ring-accenture-green focus:border-accenture-green">
                                <option>English</option>
                                <option>Hindi</option>
                                <option>Marathi</option>
                            </select>
                        </div>
                        <div className="mt-8 flex gap-3">
                            <button onClick={handleBack} className="w-full flex justify-center py-3 px-4 text-sm font-medium text-slate-700 bg-slate-200 rounded-md hover:bg-slate-300">
                                Back
                            </button>
                            <button onClick={handleFinish} className="w-full flex justify-center py-3 px-4 text-sm font-medium text-slate-800 bg-accenture-green rounded-md hover:bg-accenture-green-dark">
                                Done • Start Shopping
                            </button>
                        </div>
                    </>
                );
            default:
                return null;
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
            <div className="w-full max-w-md p-8 space-y-4 bg-white rounded-lg shadow-md animate-fade-in">
                {step > 1 && <ProgressBar step={step - 1} totalSteps={2} />}
                <div className="text-center">
                    {step === 1 && <CartIcon className="w-12 h-12 mx-auto text-accenture-text" />}
                    {renderStep()}
                </div>
            </div>
        </div>
    );
};