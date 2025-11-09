import React, { useState, useEffect, useRef } from 'react';
import { Address } from '../../types';
import { searchPincodes, searchAreas, searchCities, searchStates } from '../../services/productService';
import { useDebounce } from '../../hooks/useDebounce';
import { useLanguage } from '../../context/AuthContext';
import { CheckCircleIcon } from '../Icons';


interface AddressModalProps {
  addressToEdit: Address | null;
  onClose: () => void;
  onSave: (address: Omit<Address, 'id'>) => void;
}

const initialState: Omit<Address, 'id'> = {
  label: '',
  fullName: '',
  phone: '',
  streetAddress: '',
  city: '',
  state: '',
  pincode: '',
  isDefault: false,
};

type Suggestion = { pincode: string, city: string, state: string, area: string };
type CitySuggestion = { city: string, state: string };

export const AddressModal: React.FC<AddressModalProps> = ({ addressToEdit, onClose, onSave }) => {
  const [formData, setFormData] = useState({ ...initialState, area: '' });
  const modalRef = useRef<HTMLDivElement>(null);
  const [activeSuggestionField, setActiveSuggestionField] = useState<string | null>(null);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);
  
  const [pincodeSuggestions, setPincodeSuggestions] = useState<Suggestion[]>([]);
  const [areaSuggestions, setAreaSuggestions] = useState<Suggestion[]>([]);
  const [citySuggestions, setCitySuggestions] = useState<CitySuggestion[]>([]);
  const [stateSuggestions, setStateSuggestions] = useState<string[]>([]);

  const debouncedPincode = useDebounce(formData.pincode, 500);
  const debouncedArea = useDebounce(formData.area, 500);
  const debouncedCity = useDebounce(formData.city, 500);
  const debouncedState = useDebounce(formData.state, 500);

  useEffect(() => {
    if (addressToEdit) {
        const parts = addressToEdit.streetAddress.split(',');
        const street = parts.slice(0, -1).join(',').trim();
        const area = parts.length > 1 ? parts[parts.length - 1].trim() : '';
        setFormData({ ...initialState, ...addressToEdit, streetAddress: street, area: area });
    } else {
      setFormData({ ...initialState, area: '' });
    }
  }, [addressToEdit]);

  useEffect(() => { if(debouncedPincode.length >= 3 && activeSuggestionField === 'pincode') { searchPincodes(debouncedPincode).then(setPincodeSuggestions); } else { setPincodeSuggestions([]); } }, [debouncedPincode, activeSuggestionField]);
  useEffect(() => { if(debouncedArea.length >= 2 && activeSuggestionField === 'area') { searchAreas(debouncedArea).then(setAreaSuggestions); } else { setAreaSuggestions([]); } }, [debouncedArea, activeSuggestionField]);
  useEffect(() => { if(debouncedCity.length >= 2 && activeSuggestionField === 'city') { searchCities(debouncedCity).then(setCitySuggestions); } else { setCitySuggestions([]); } }, [debouncedCity, activeSuggestionField]);
  useEffect(() => { if(debouncedState.length >= 2 && activeSuggestionField === 'state') { searchStates(debouncedState).then(setStateSuggestions); } else { setStateSuggestions([]); } }, [debouncedState, activeSuggestionField]);
  
  const handleSelectSuggestion = (suggestion: Suggestion) => {
    setFormData(prev => ({ ...prev, pincode: suggestion.pincode, area: suggestion.area, city: suggestion.city, state: suggestion.state }));
    setActiveSuggestionField(null);
    setActiveSuggestionIndex(-1);
  };
  
  const handleSelectCity = (suggestion: CitySuggestion) => { setFormData(prev => ({...prev, city: suggestion.city, state: suggestion.state })); setActiveSuggestionField(null); setActiveSuggestionIndex(-1); };
  const handleSelectState = (suggestion: string) => { setFormData(prev => ({...prev, state: suggestion})); setActiveSuggestionField(null); setActiveSuggestionIndex(-1); };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') { setFormData(prev => ({...prev, [name]: (e.target as HTMLInputElement).checked})); } 
    else { setFormData(prev => ({ ...prev, [name]: value })); setActiveSuggestionField(name); setActiveSuggestionIndex(-1); }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const field = activeSuggestionField;
    if (!field) return;
    let suggestions: any[] = [];
    if (field === 'pincode' || field === 'area') suggestions = field === 'pincode' ? pincodeSuggestions : areaSuggestions;
    else if (field === 'city') suggestions = citySuggestions;
    else if (field === 'state') suggestions = stateSuggestions;
    if (suggestions.length === 0 && e.key !== 'Escape') return;

    switch (e.key) {
        case 'ArrowDown': e.preventDefault(); setActiveSuggestionIndex(prev => (prev < suggestions.length - 1 ? prev + 1 : prev)); break;
        case 'ArrowUp': e.preventDefault(); setActiveSuggestionIndex(prev => (prev > 0 ? prev - 1 : 0)); break;
        case 'Enter': if (activeSuggestionIndex > -1) { e.preventDefault(); const selected = suggestions[activeSuggestionIndex]; if (field === 'pincode' || field === 'area') handleSelectSuggestion(selected); else if (field === 'city') handleSelectCity(selected); else if (field === 'state') handleSelectState(selected); } break;
        case 'Escape': setActiveSuggestionField(null); break;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { area, ...addressBase } = formData;
    const finalAddress: Omit<Address, 'id'> = {
        ...addressBase,
        streetAddress: [formData.streetAddress, area].filter(Boolean).join(', '),
    };
    onSave(finalAddress);
  };

  const handleBlur = () => setTimeout(() => setActiveSuggestionField(null), 200);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" ref={modalRef} onClick={(e) => e.stopPropagation()}>
        <form onSubmit={handleSubmit}>
          <h3 className="font-bold text-xl mb-6">{addressToEdit ? 'Edit Address' : 'Add New Address'}</h3>
          <div className="space-y-5">
            <div className="form-row"><div className="form-group full-width"><label htmlFor="label">Label</label><input type="text" name="label" id="label" value={formData.label} onChange={handleChange} placeholder="e.g., Home, Work, Mom's Place" required /></div></div>
            <div className="form-row two-columns">
              <div className="form-group"><label htmlFor="fullName">Full Name</label><input type="text" name="fullName" id="fullName" value={formData.fullName} onChange={handleChange} required placeholder="Your full name"/></div>
              <div className="form-group"><label htmlFor="phone">Phone Number</label><input type="tel" name="phone" id="phone" value={formData.phone} onChange={handleChange} required placeholder="+91 98765 43210"/></div>
            </div>
            <div className="form-row"><div className="form-group full-width"><label htmlFor="streetAddress">House details</label><input type="text" name="streetAddress" id="streetAddress" value={formData.streetAddress} onChange={handleChange} required placeholder="House no., Building name"/></div></div>
            <div className="form-row"><div className="form-group full-width"><label htmlFor="area">Street / Area</label><div className="autocomplete-wrapper"><input type="text" name="area" id="area" value={formData.area} onChange={handleChange} onFocus={() => setActiveSuggestionField('area')} onBlur={handleBlur} onKeyDown={handleKeyDown} required placeholder="Street name, Area, Locality" autoComplete="off" /><div className="autocomplete-list">{activeSuggestionField === 'area' && areaSuggestions.map((s, i) => <button key={i} type="button" onMouseDown={() => handleSelectSuggestion(s)} className="autocomplete-item">{s.area}, {s.city}, {s.state}</button>)}</div></div></div></div>
            <div className="form-row three-columns">
              <div className="form-group"><label htmlFor="city">City</label><div className="autocomplete-wrapper"><input type="text" name="city" id="city" value={formData.city} onChange={handleChange} onFocus={() => setActiveSuggestionField('city')} onBlur={handleBlur} onKeyDown={handleKeyDown} required placeholder="e.g., Mumbai" autoComplete="off"/><div className="autocomplete-list">{activeSuggestionField === 'city' && citySuggestions.map((c, i) => <button key={i} type="button" onMouseDown={() => handleSelectCity(c)} className="autocomplete-item">{c.city}, {c.state}</button>)}</div></div></div>
              <div className="form-group"><label htmlFor="state">State</label><div className="autocomplete-wrapper"><input type="text" name="state" id="state" value={formData.state} onChange={handleChange} onFocus={() => setActiveSuggestionField('state')} onBlur={handleBlur} onKeyDown={handleKeyDown} required placeholder="e.g., Maharashtra" autoComplete="off"/><div className="autocomplete-list">{activeSuggestionField === 'state' && stateSuggestions.map((s, i) => <button key={i} type="button" onMouseDown={() => handleSelectState(s)} className="autocomplete-item">{s}</button>)}</div></div></div>
              <div className="form-group"><label htmlFor="pincode">Pincode</label><div className="autocomplete-wrapper"><input type="text" name="pincode" id="pincode" value={formData.pincode} onChange={handleChange} onFocus={() => setActiveSuggestionField('pincode')} onBlur={handleBlur} onKeyDown={handleKeyDown} required autoComplete="off" maxLength={6} placeholder="e.g. 400001" /><div className="autocomplete-list">{activeSuggestionField === 'pincode' && pincodeSuggestions.map((s, i) => <button key={i} type="button" onMouseDown={() => handleSelectSuggestion(s)} className="autocomplete-item"><strong>{s.pincode}</strong> - {s.area}, {s.city}</button>)}</div></div></div>
            </div>
          </div>
          <div className="form-group checkbox-group"><input type="checkbox" name="isDefault" id="isDefault" checked={formData.isDefault} onChange={handleChange} /><label htmlFor="isDefault">Set as default address</label></div>
          <div className="modal-actions">
            <button type="submit" className="save-btn">Save Address</button>
            <button type="button" onClick={onClose} className="cancel-btn">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- LANGUAGE MODAL ---

export const LanguageModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const { language, setLanguage, t } = useLanguage();

    const languages = [
        { code: 'en', name: 'English' },
        { code: 'ta', name: 'தமிழ் (Tamil)' },
        { code: 'kn', name: 'ಕನ್ನಡ (Kannada)' },
        { code: 'hi', name: 'हिन्दी (Hindi)' },
    ];

    const handleSelectLanguage = (langCode: string) => {
        setLanguage(langCode);
        onClose();
    };

    return (
        <div className="share-modal-overlay" onClick={onClose}>
            <div className="share-modal-content" onClick={(e) => e.stopPropagation()}>
                <h3 className="text-lg font-bold text-slate-800 mb-4">{t('language_modal.title')}</h3>
                <div className="flex flex-col gap-2">
                    {languages.map(lang => (
                        <button
                            key={lang.code}
                            onClick={() => handleSelectLanguage(lang.code)}
                            className={`w-full flex justify-between items-center p-3 rounded-md text-left transition-colors ${language === lang.code ? 'bg-accenture-green/30' : 'hover:bg-slate-100'}`}
                        >
                            <span className="font-medium">{lang.name}</span>
                            {language === lang.code && <CheckCircleIcon className="w-5 h-5 text-accenture-green-dark" />}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};