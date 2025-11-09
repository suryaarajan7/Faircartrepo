
import React, { useEffect } from 'react';
import { useToast } from '../context/ToastContext';
import { CheckCircleIcon } from './Icons';

export const Toast: React.FC = () => {
  const { toastMessage, hideToast } = useToast();

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => {
        hideToast();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage, hideToast]);

  if (!toastMessage) {
    return null;
  }

  return (
    <div
      className="fixed bottom-20 left-1/2 -translate-x-1/2 flex items-center gap-3 px-6 py-3 text-sm font-semibold text-white bg-slate-800 rounded-lg shadow-lg z-50 animate-slide-up"
      role="status"
      aria-live="polite"
    >
      <CheckCircleIcon className="w-5 h-5 text-accenture-green" />
      <span>{toastMessage}</span>
    </div>
  );
};
