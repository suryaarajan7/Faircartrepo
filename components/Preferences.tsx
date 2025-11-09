
import React, { useState, useEffect } from 'react';
import { usePreferences } from '../context/PreferencesContext';
import { PreferenceSet, ProductCategory } from '../types';
import { ArrowLeftIcon, PlusIcon, PencilIcon, TrashIcon, CheckCircleIcon } from './Icons';

interface PreferencesProps {
  onBack: () => void;
}

const availableColors = ['black', 'white', 'grey', 'red', 'blue', 'green', 'brown', 'navy'];
const colorHexMap: { [key: string]: string } = {
  black: '#000000', white: '#FFFFFF', grey: '#808080', red: '#FF0000',
  blue: '#0000FF', green: '#008000', brown: '#A52A2A', navy: '#000080',
};
const availableCategories: ProductCategory[] = [
    'apparel', 'footwear', 'jewellery', 'electronics', 'toy', 'beauty', 'sports', 'pets', 'kitchen', 'furniture', 'automotive', 'health', 'office', 'garden', 'books'
];

const initialSetState: Omit<PreferenceSet, 'id'> = {
    name: '',
    preferredColors: [],
    applicableCategories: [],
};

const PreferenceSetModal: React.FC<{
    set: PreferenceSet | Omit<PreferenceSet, 'id'> | null;
    onClose: () => void;
    onSave: (set: PreferenceSet | Omit<PreferenceSet, 'id'>) => void;
}> = ({ set, onClose, onSave }) => {
    const [currentSet, setCurrentSet] = useState(set || initialSetState);

    useEffect(() => {
        setCurrentSet(set || initialSetState);
    }, [set]);

    if (!set) return null;

    const handleSave = () => {
        if (currentSet.name.trim()) {
            onSave(currentSet);
            onClose();
        }
    };

    const handleColorClick = (color: string) => {
        const newColors = currentSet.preferredColors.includes(color)
            ? currentSet.preferredColors.filter(c => c !== color)
            : [...currentSet.preferredColors, color];
        setCurrentSet(prev => ({ ...prev, preferredColors: newColors }));
    };

    const handleCategoryChange = (category: ProductCategory) => {
        const newCategories = currentSet.applicableCategories.includes(category)
            ? currentSet.applicableCategories.filter(c => c !== category)
            : [...currentSet.applicableCategories, category];
        setCurrentSet(prev => ({ ...prev, applicableCategories: newCategories }));
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-30 flex items-center justify-center p-4 animate-fade-in" style={{ animationDuration: '200ms' }}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-lg p-6 flex flex-col max-h-[90vh]">
                <h2 className="text-2xl font-bold mb-4 flex-shrink-0">{'id' in set ? 'Edit' : 'Create'} Preference Set</h2>
                <div className="space-y-4 overflow-y-auto pr-2">
                    <div>
                        <label htmlFor="setName" className="block text-sm font-medium text-slate-700 mb-1">Set Name</label>
                        <input
                            type="text" id="setName"
                            value={currentSet.name}
                            onChange={(e) => setCurrentSet(prev => ({ ...prev, name: e.target.value }))}
                            placeholder="e.g., Party Wear"
                            className="w-full px-3 py-2 border-2 border-slate-300 rounded-md focus:ring-accenture-green focus:border-accenture-green"
                        />
                    </div>
                    <div>
                        <h3 className="text-sm font-medium text-slate-700 mb-2">Applicable Categories</h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {availableCategories.map(cat => (
                                <label key={cat} className="flex items-center gap-2 cursor-pointer p-2 border-2 rounded-md has-[:checked]:bg-accenture-green/20 has-[:checked]:border-accenture-green">
                                    <input
                                        type="checkbox"
                                        checked={currentSet.applicableCategories.includes(cat)}
                                        onChange={() => handleCategoryChange(cat)}
                                        className="h-4 w-4 rounded border-slate-300 text-accenture-green focus:ring-accenture-green"
                                    />
                                    <span className="text-sm capitalize">{cat}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                    <div>
                        <h3 className="text-sm font-medium text-slate-700 mb-2">Color Preferences</h3>
                        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                            {availableColors.map(color => (
                                <button
                                    key={color} onClick={() => handleColorClick(color)}
                                    className={`h-12 w-12 rounded-lg border-4 transition-all duration-200 flex items-center justify-center ${currentSet.preferredColors.includes(color) ? 'border-accenture-green-dark' : 'border-transparent hover:border-slate-300'}`}
                                    style={{ backgroundColor: colorHexMap[color], outline: '1px solid rgba(0,0,0,0.1)' }}
                                    aria-label={`Select color ${color}`} aria-pressed={currentSet.preferredColors.includes(color)}
                                >
                                    {currentSet.preferredColors.includes(color) && <svg className={`w-6 h-6 ${color === 'white' ? 'text-black' : 'text-white'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="mt-6 flex justify-end gap-3 flex-shrink-0">
                    <button onClick={onClose} className="px-4 py-2 font-semibold text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200 transition-colors">Cancel</button>
                    <button onClick={handleSave} className="px-4 py-2 font-semibold text-slate-800 bg-accenture-green rounded-md hover:bg-accenture-green-dark transition-colors">Save</button>
                </div>
            </div>
        </div>
    );
};


export const Preferences: React.FC<PreferencesProps> = ({ onBack }) => {
    const { preferences, toggleEnabled, addSet, updateSet, deleteSet, setActiveSetId } = usePreferences();
    const [editingSet, setEditingSet] = useState<PreferenceSet | Omit<PreferenceSet, 'id'> | null>(null);

    const handleSave = (set: PreferenceSet | Omit<PreferenceSet, 'id'>) => {
        if ('id' in set) {
            updateSet(set);
        } else {
            addSet(set);
        }
    };
    
    const handleActivate = (setId: string) => {
        if (preferences.activeSetId === setId) {
            setActiveSetId(null); // Deactivate if already active
        } else {
            setActiveSetId(setId);
        }
    }

    return (
        <div className="w-full max-w-4xl mx-auto animate-fade-in">
            {editingSet && <PreferenceSetModal set={editingSet} onClose={() => setEditingSet(null)} onSave={handleSave} />}
            <button
                onClick={onBack}
                className="inline-flex items-center gap-1.5 mb-6 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-accenture-green rounded-md px-2 py-1 -ml-2"
            >
                <ArrowLeftIcon className="w-4 h-4" />
                Back to Search
            </button>

            <div className="bg-white p-6 sm:p-8 rounded-lg shadow-md border border-slate-200">
                <h1 className="text-3xl font-bold text-slate-800 mb-2">Tailor Your Preferences</h1>
                <p className="text-slate-500 mb-8">Create and manage preference sets to customize your search results.</p>

                <div className="border-b border-slate-200 pb-6 mb-6">
                    <h2 className="text-xl font-semibold text-slate-700 mb-3">Personalized Results</h2>
                    <div className="flex items-center justify-between bg-slate-50 p-4 rounded-lg">
                        <label htmlFor="pref-toggle" className="font-medium text-slate-700 cursor-pointer">
                            Enable personalized search results
                        </label>
                        <div className="relative inline-block w-12 align-middle select-none">
                            <input type="checkbox" name="pref-toggle" id="pref-toggle" checked={preferences.enabled} onChange={toggleEnabled} className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer"/>
                            <label htmlFor="pref-toggle" className="toggle-label block overflow-hidden h-6 rounded-full bg-slate-300 cursor-pointer"></label>
                        </div>
                    </div>
                    <style>{`.toggle-checkbox:checked { right: 0; border-color: #82b300; } .toggle-checkbox:checked + .toggle-label { background-color: #a1e000; }`}</style>
                </div>

                <div className={`transition-opacity duration-300 ${preferences.enabled ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
                    <h2 className="text-xl font-semibold text-slate-700 mb-4">Your Preference Sets</h2>
                    <div className="space-y-4">
                        {preferences.sets.map(set => (
                            <div key={set.id} className="border-2 rounded-lg p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-bold text-lg text-slate-800">{set.name}</h3>
                                        {preferences.activeSetId === set.id && <span className="text-xs font-bold bg-accenture-green text-accenture-text px-2 py-0.5 rounded-full">ACTIVE</span>}
                                    </div>
                                    <div className="text-sm text-slate-500 mt-1 flex flex-wrap gap-x-3 gap-y-1">
                                       {set.applicableCategories.length > 0 && <span>Categories: <span className="font-medium capitalize">{set.applicableCategories.join(', ')}</span></span>}
                                       {set.preferredColors.length > 0 && <span>Colors: <span className="font-medium capitalize">{set.preferredColors.join(', ')}</span></span>}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0 w-full sm:w-auto">
                                     <button onClick={() => handleActivate(set.id)} className={`w-full sm:w-auto flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm font-semibold rounded-md transition-colors border-2 ${preferences.activeSetId === set.id ? 'bg-accenture-green text-slate-800 border-accenture-green' : 'bg-white text-accenture-text border-accenture-green hover:bg-accenture-green/20'}`}>
                                        <CheckCircleIcon className="w-4 h-4" /> {preferences.activeSetId === set.id ? 'Active' : 'Activate'}
                                    </button>
                                    <button onClick={() => setEditingSet(set)} className="p-2 text-slate-500 hover:bg-slate-100 rounded-md"><PencilIcon className="w-5 h-5"/></button>
                                    <button onClick={() => deleteSet(set.id)} className="p-2 text-red-500 hover:bg-red-100 rounded-md"><TrashIcon className="w-5 h-5"/></button>
                                </div>
                            </div>
                        ))}
                        {preferences.sets.length === 0 && <p className="text-slate-500 text-center py-4">You have no saved preference sets.</p>}
                    </div>
                     <button onClick={() => setEditingSet(initialSetState)} className="mt-6 w-full flex items-center justify-center gap-2 p-3 text-sm font-semibold text-accenture-text bg-accenture-green/20 rounded-lg border-2 border-dashed border-accenture-green hover:bg-accenture-green/40 transition-colors">
                        <PlusIcon className="w-5 h-5" /> Add New Preference Set
                    </button>
                </div>

            </div>
        </div>
    );
};