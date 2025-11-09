import React, { createContext, useState, useEffect, useContext, ReactNode, useCallback } from 'react';
import { PreferencesState, PreferenceSet } from '../types';

interface PreferencesContextType {
  preferences: PreferencesState;
  toggleEnabled: () => void;
  addSet: (set: Omit<PreferenceSet, 'id'>) => void;
  updateSet: (set: PreferenceSet) => void;
  deleteSet: (setId: string) => void;
  setActiveSetId: (setId: string | null) => void;
}

const PreferencesContext = createContext<PreferencesContextType | undefined>(undefined);

const defaultPreferences: PreferencesState = {
  enabled: false,
  sets: [],
  activeSetId: null,
};

export const PreferencesProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [preferences, setPreferences] = useState<PreferencesState>(() => {
    try {
      const stored = localStorage.getItem('userPreferences');
      return stored ? JSON.parse(stored) : defaultPreferences;
    } catch (error) {
      console.error("Failed to parse preferences from localStorage", error);
      return defaultPreferences;
    }
  });

  useEffect(() => {
    localStorage.setItem('userPreferences', JSON.stringify(preferences));
  }, [preferences]);

  const toggleEnabled = useCallback(() => {
    setPreferences(prev => ({ ...prev, enabled: !prev.enabled }));
  }, []);

  const addSet = useCallback((set: Omit<PreferenceSet, 'id'>) => {
    const newSet: PreferenceSet = { ...set, id: `pref-${Date.now()}` };
    setPreferences(prev => ({
      ...prev,
      sets: [...prev.sets, newSet],
    }));
  }, []);

  const updateSet = useCallback((updatedSet: PreferenceSet) => {
    setPreferences(prev => ({
      ...prev,
      sets: prev.sets.map(s => s.id === updatedSet.id ? updatedSet : s),
    }));
  }, []);

  const deleteSet = useCallback((setId: string) => {
    setPreferences(prev => ({
      ...prev,
      sets: prev.sets.filter(s => s.id !== setId),
      activeSetId: prev.activeSetId === setId ? null : prev.activeSetId,
    }));
  }, []);
  
  const setActiveSetId = useCallback((setId: string | null) => {
    setPreferences(prev => ({...prev, activeSetId: setId}));
  }, []);

  return (
    <PreferencesContext.Provider value={{ preferences, toggleEnabled, addSet, updateSet, deleteSet, setActiveSetId }}>
      {children}
    </PreferencesContext.Provider>
  );
};

export const usePreferences = (): PreferencesContextType => {
  const context = useContext(PreferencesContext);
  if (context === undefined) {
    throw new Error('usePreferences must be used within a PreferencesProvider');
  }
  return context;
};
