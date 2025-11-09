import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { MenuCategory, ProductCategory } from '../types';
import { GridIcon, CloseIcon } from './Icons';
import { useGender } from '../context/AuthContext';

interface CategoryMenuProps {
  categories: MenuCategory[];
  onCategorySelect: (categoryId: ProductCategory) => void;
}

export const CategoryMenu: React.FC<CategoryMenuProps> = ({ categories, onCategorySelect }) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);
  const { gender } = useGender();

  const closeEntireMenu = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleItemClick = (item: MenuCategory) => {
    onCategorySelect(item._id);
    closeEntireMenu();
  };

  const toggleMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(prev => !prev);
  };

  const displayedCategories = useMemo(() => {
    if (gender === 'all') {
      return categories;
    }
    return categories
      .map(cat => ({
        ...cat,
        subcategories: cat.subcategories.filter(sub => !sub.gender || sub.gender === gender)
      }))
      .filter(cat => cat.subcategories.length > 0);
  }, [categories, gender]);


  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(event.target as Node)) {
        if (isOpen) {
          closeEntireMenu();
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, closeEntireMenu]);

  const numItems = displayedCategories.length;
  const angleStep = numItems > 0 ? 360 / numItems : 0;

  const isMobile = typeof window !== 'undefined' ? window.innerWidth <= 480 : false;
  const translation = isMobile ? -100 : -120;

  return (
    <div className={`category-menu-container ${isOpen ? 'menu-open' : ''}`} ref={menuContainerRef}>
      <div className={`cn-wrapper ${isOpen ? 'opened-nav' : ''}`}>
        {displayedCategories.map((item, index) => {
          const itemName = item.category;
          const rotationAngle = index * angleStep;
          return (
            <div
              key={item._id}
              className="menu-item"
              role="button"
              tabIndex={isOpen ? 0 : -1}
              style={{
                transform: isOpen ? `rotate(${rotationAngle}deg) translateY(${translation}px)` : 'translateY(0)',
                transitionDelay: isOpen ? `${index * 0.05}s` : '0s',
              }}
              onClick={() => handleItemClick(item)}
              onKeyDown={(e) => e.key === 'Enter' && handleItemClick(item)}
            >
              <a aria-label={itemName}>
                <span style={{ display: 'inline-block', transform: isOpen ? `rotate(-${rotationAngle}deg)` : 'none' }}>
                  {itemName}
                </span>
              </a>
            </div>
          );
        })}
      </div>
      <button onClick={toggleMenu} className="cn-button" aria-haspopup="true" aria-expanded={isOpen}>
        {isOpen ? (
          <CloseIcon className="w-6 h-6 text-accenture-text" />
        ) : (
          <GridIcon className="w-6 h-6 text-accenture-text" />
        )}
      </button>
    </div>
  );
};