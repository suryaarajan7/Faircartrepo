import React, { useState, useRef, useEffect } from 'react';
import { UserIcon, CogIcon, LogOutIcon, BotIcon, GlobeIcon, CompareIcon, InfoIcon, ClockIcon } from './Icons';
import { useLanguage } from '../context/AuthContext';

interface UserMenuProps {
  onShowProfile: () => void;
  onShowSatiSpace: () => void;
  onShowCompare: () => void;
  onOpenLanguageModal: () => void;
  onShowAbout: () => void;
  onLogout: () => void;
  onShowHistory: () => void;
}

export const UserMenu: React.FC<UserMenuProps> = ({ onShowProfile, onShowSatiSpace, onShowCompare, onOpenLanguageModal, onShowAbout, onLogout, onShowHistory }) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleToggle = () => setIsOpen(prev => !prev);
  
  const handleMenuClick = (action: () => void) => {
    action();
    setIsOpen(false);
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={handleToggle}
        className="flex items-center justify-center w-10 h-10 rounded-full text-slate-600 hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accenture-green"
        aria-label="Open user menu"
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        <CogIcon className="w-6 h-6" />
      </button>

      {isOpen && (
        <div
          className="absolute right-0 mt-2 w-56 bg-white rounded-md shadow-lg py-1 z-20 ring-1 ring-black ring-opacity-5 animate-fade-in"
          style={{ animationDuration: '150ms' }}
          role="menu"
          aria-orientation="vertical"
          aria-labelledby="user-menu-button"
        >
          <button
            onClick={() => handleMenuClick(onShowProfile)}
            className="w-full text-left flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
            role="menuitem"
          >
            <UserIcon className="w-5 h-5" />
            <span>{t('usermenu.my_profile')}</span>
          </button>
           <button
            onClick={() => handleMenuClick(onShowSatiSpace)}
            className="w-full text-left flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
            role="menuitem"
          >
            <BotIcon className="w-5 h-5" />
            <span>{t('usermenu.sati_space')}</span>
          </button>
          <button
            onClick={() => handleMenuClick(onShowHistory)}
            className="w-full text-left flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
            role="menuitem"
          >
            <ClockIcon className="w-5 h-5" />
            <span>{t('usermenu.my_history')}</span>
          </button>
          <button
            onClick={() => handleMenuClick(onShowCompare)}
            className="w-full text-left flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
            role="menuitem"
          >
            <CompareIcon className="w-5 h-5" />
            <span>{t('usermenu.sati_comparison')}</span>
          </button>
           <div className="border-t border-slate-100 my-1"></div>
          <button
            onClick={() => handleMenuClick(onOpenLanguageModal)}
            className="w-full text-left flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
            role="menuitem"
          >
            <GlobeIcon className="w-5 h-5" />
            <span>{t('usermenu.language')}</span>
          </button>
          <button
            onClick={() => handleMenuClick(onShowAbout)}
            className="w-full text-left flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
            role="menuitem"
          >
            <InfoIcon className="w-5 h-5" />
            <span>{t('usermenu.about_us')}</span>
          </button>
           <div className="border-t border-slate-100 my-1"></div>
          <button
            onClick={() => handleMenuClick(onLogout)}
            className="w-full text-left flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
            role="menuitem"
          >
            <LogOutIcon className="w-5 h-5" />
            <span>{t('usermenu.logout')}</span>
          </button>
        </div>
      )}
    </div>
  );
};