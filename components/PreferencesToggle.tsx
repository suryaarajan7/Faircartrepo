import React from 'react';
import { usePreferences } from '../context/PreferencesContext';

export const PreferencesToggle: React.FC = () => {
    // FIX: Property 'setPreferences' does not exist on type 'PreferencesContextType'. Use 'toggleEnabled' instead.
    // FIX: Destructure 'toggleEnabled' from the context instead of the non-existent 'setPreferences'.
    // Replaced setPreferences with the correct toggleEnabled function from the context.
    const { preferences, toggleEnabled } = usePreferences();

    const handleToggle = () => {
        // FIX: Call 'toggleEnabled' from the context to update the state.
        // FIX: Call 'toggleEnabled' directly to update the preference state.
        // Using the provided context function to handle state updates.
        toggleEnabled();
    };
    
    return (
        <div className="w-full max-w-2xl mx-auto -mt-4 mb-6 flex items-center justify-end gap-3">
             <label htmlFor="search-pref-toggle" className="text-sm font-medium text-slate-600 cursor-pointer">
                Use my preferences
            </label>
            <div className="relative inline-block w-10 align-middle select-none transition duration-200 ease-in">
                <input
                    type="checkbox"
                    name="search-pref-toggle"
                    id="search-pref-toggle"
                    checked={preferences.enabled}
                    onChange={handleToggle}
                    className="toggle-checkbox absolute block w-5 h-5 rounded-full bg-white border-4 appearance-none cursor-pointer"
                    style={{ top: '2px', left: '2px' }}
                />
                <label
                    htmlFor="search-pref-toggle"
                    className="toggle-label block overflow-hidden h-6 w-10 rounded-full bg-slate-300 cursor-pointer"
                ></label>
            </div>
                <style>{`
                .toggle-checkbox { transition: left 0.2s ease-in-out; }
                .toggle-checkbox:checked { left: 18px; border-color: #82b300; }
                .toggle-checkbox:checked + .toggle-label { background-color: #a1e000; }
            `}</style>
        </div>
    )
}
