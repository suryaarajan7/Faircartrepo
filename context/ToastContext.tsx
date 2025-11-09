
import React, { createContext, useState, useContext, ReactNode, useCallback } from 'react';

interface ToastContextType {
  showToast: (message: string) => void;
  toastMessage: string | null;
  hideToast: () => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000); // Auto-hide after 3 seconds
  }, []);
  
  const hideToast = useCallback(() => {
      setToastMessage(null);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, toastMessage, hideToast }}>
      {children}
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextType => {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
