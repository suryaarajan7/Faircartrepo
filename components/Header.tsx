import React from 'react';
import { FilterState, View, Gender } from '../types';
import { useWishlist } from '../context/WishlistContext';
import { useAuth, useLanguage, useGender } from '../context/AuthContext';
import { UserMenu } from './UserMenu';
import { UnboxIcon, BotIcon, HeartIcon, CogIcon } from './Icons';

interface HeaderProps {
  currentView: View;
  setCurrentView: (view: View) => void;
  onGoHome: () => void;
  onOpenLanguageModal: () => void;
  onShowAbout: () => void;
}

const GenderSwitch: React.FC = () => {
  const { gender, setGender } = useGender();

  const getSliderClasses = () => {
    switch (gender) {
      case 'women':
        return 'translate-x-0 bg-accenture-green text-accenture-text border-transparent';
      case 'men':
        return 'translate-x-[52px] bg-accenture-green text-accenture-text border-transparent';
      case 'all':
      default:
        return 'translate-x-[26px] bg-white text-accenture-text border-slate-300';
    }
  };

  const getSymbol = () => {
    switch (gender) {
      case 'women':
        return '♀';
      case 'men':
        return '♂';
      default:
        return '';
    }
  };

  return (
    <div className="relative bg-slate-200/75 rounded-full h-8 w-[78px]" role="group" aria-label="Gender filter">
      {/* Static Labels on the Track */}
      <div className="absolute inset-0 flex items-center justify-around px-1" aria-hidden="true">
        <span className="text-xs font-bold text-slate-500 opacity-70">Her</span>
        <span className="text-xs font-bold text-slate-500 opacity-70">All</span>
        <span className="text-xs font-bold text-slate-500 opacity-70">Him</span>
      </div>
      
      {/* Sliding thumb */}
      <div
        className={`absolute top-1 left-1 h-6 w-6 rounded-full shadow-md transition-all duration-300 ease-in-out flex items-center justify-center font-bold text-base border ${getSliderClasses()}`}
        aria-hidden="true"
      >
        {getSymbol()}
      </div>

      {/* Clickable areas */}
      <div className="absolute inset-0 flex">
        <button
          onClick={() => setGender('women')}
          className="w-1/3 h-full rounded-l-full focus:outline-none focus-visible:ring-2 focus-visible:ring-accenture-green"
          aria-label="Filter for her"
          aria-pressed={gender === 'women'}
        />
        <button
          onClick={() => setGender('all')}
          className="w-1/3 h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-accenture-green"
          aria-label="Remove gender filter"
          aria-pressed={gender === 'all'}
        />
        <button
          onClick={() => setGender('men')}
          className="w-1/3 h-full rounded-r-full focus:outline-none focus-visible:ring-2 focus-visible:ring-accenture-green"
          aria-label="Filter for him"
          aria-pressed={gender === 'men'}
        />
      </div>
    </div>
  );
};


export const Header: React.FC<HeaderProps> = ({ currentView, setCurrentView, onGoHome, onOpenLanguageModal, onShowAbout }) => {
  const { wishlist } = useWishlist();
  const { isAuthenticated, logout } = useAuth();
  const { t } = useLanguage();

  const navItems = [
    { view: 'UNBOX' as View, labelKey: 'header.deals_events', icon: <UnboxIcon className="w-6 h-6" />, isActive: currentView === 'UNBOX', action: () => setCurrentView('UNBOX') },
    { view: 'SATI_SPACE' as View, labelKey: 'header.my_hub', icon: <BotIcon className="w-6 h-6" />, isActive: currentView === 'SATI_SPACE', action: () => setCurrentView('SATI_SPACE') },
    { view: 'WISHLIST' as View, labelKey: 'header.wishlist', icon: <HeartIcon className="w-6 h-6" />, isActive: currentView === 'WISHLIST', action: () => setCurrentView('WISHLIST'), badge: wishlist.length },
  ];

  const navButtonClasses = (isActive: boolean) => 
    `relative flex items-center justify-center md:justify-start gap-2 h-10 w-10 md:w-auto md:px-4 text-sm font-semibold transition-colors rounded-full hover:bg-slate-100 md:rounded-none md:hover:bg-transparent md:border-b-2 ${
      isActive 
        ? 'md:text-accenture-text md:border-accenture-green bg-slate-100 md:bg-transparent text-accenture-text' 
        : 'text-slate-600 md:border-transparent hover:text-slate-900'
    }`;


  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-sm shadow-sm">
      <div className="container mx-auto flex items-center justify-between h-16 px-4 md:px-6">
        <div 
          className="flex items-center cursor-pointer flex-shrink-0 mr-2 md:mr-6"
          onClick={onGoHome}
        >
          <div className="w-8 h-1.5 bg-accenture-green rounded-full"></div>
        </div>
        
        <div className="flex-grow" />
        
        <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
           {isAuthenticated ? (
             <>
                <nav className="flex items-center gap-1">
                    {navItems.map(item => (
                        <button 
                        key={item.view}
                        onClick={item.action} 
                        className={navButtonClasses(item.isActive)}
                        aria-label={t(item.labelKey)}
                        aria-current={item.isActive ? 'page' : undefined}
                        >
                        {item.icon}
                        <span className="hidden md:inline">{t(item.labelKey)}</span>
                        {item.badge > 0 && (
                            <span className="absolute -top-1 -right-1 flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-red-500 rounded-full border-2 border-white">
                            {item.badge}
                            </span>
                        )}
                        </button>
                    ))}
                </nav>
                <GenderSwitch />
                <UserMenu 
                  onShowProfile={() => setCurrentView('PROFILE')}
                  onShowSatiSpace={() => setCurrentView('SATI_SPACE')}
                  onShowHistory={() => setCurrentView('HISTORY')}
                  onShowCompare={() => setCurrentView('COMPARE')}
                  onOpenLanguageModal={onOpenLanguageModal}
                  onShowAbout={onShowAbout}
                  onLogout={logout} 
                />
             </>
          ) : (
             <div className="flex items-center gap-2">
                 <button className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-full">Login</button>
                 <button className="px-4 py-2 text-sm font-medium text-slate-800 bg-accenture-green rounded-full hover:bg-accenture-green-dark">Sign Up</button>
             </div>
          )}
        </div>
      </div>
    </header>
  );
};