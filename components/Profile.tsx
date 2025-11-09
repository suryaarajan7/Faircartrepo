import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, View } from '../types';
import { useToast } from '../context/ToastContext';
import { ArrowLeftIcon, UserIcon, PencilIcon, MapPinIcon, BellIcon, CogIcon, PhoneIcon, ClockIcon } from './Icons';

interface ProfileProps {
  onBack: () => void;
  setCurrentView: (view: View) => void;
}

const MenuItem: React.FC<{icon: React.ReactNode, label: string, onClick: () => void}> = ({ icon, label, onClick }) => (
    <button onClick={onClick} className="w-full flex items-center justify-between text-left p-4 hover:bg-slate-50 rounded-lg transition-colors">
        <div className="flex items-center gap-4">
            {icon}
            <span className="font-medium text-slate-700">{label}</span>
        </div>
        <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
    </button>
);

export const Profile: React.FC<ProfileProps> = ({ onBack, setCurrentView }) => {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isEditMode, setIsEditMode] = useState(false);
  const [editData, setEditData] = useState({ fullName: '', phoneNumber: '' });

  useEffect(() => {
    if (user) {
      setImagePreview(user.profilePhotoUrl || null);
      setEditData({ fullName: user.fullName || '', phoneNumber: user.phoneNumber || '' });
    }
  }, [user]);

  const handleEditClick = () => {
    if(user) {
      setEditData({ fullName: user.fullName, phoneNumber: user.phoneNumber || '' });
      setIsEditMode(true);
    }
  };

  const handleSaveProfile = () => {
    // Validate phone number
    if (editData.phoneNumber && !/^\+?\d{10,14}$/.test(editData.phoneNumber.replace(/\s/g, ''))) {
      showToast('Invalid phone number format.');
      return;
    }
    try {
      updateProfile(editData);
      setIsEditMode(false);
      showToast('Profile updated successfully!');
    } catch (error) {
      showToast('Failed to update profile.');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setImagePreview(result);
        updateProfile({ profilePhotoUrl: result });
        showToast('Profile photo updated!');
      };
      reader.readAsDataURL(file);
    }
  };
  
  if (!user) return <div className="text-center p-8">Loading user profile...</div>;

  return (
     <div className="w-full max-w-2xl mx-auto animate-fade-in">
        <button onClick={onBack} className="inline-flex items-center gap-1.5 mb-6 text-sm font-medium text-slate-500 hover:text-slate-800">
            <ArrowLeftIcon className="w-4 h-4" /> Back
        </button>
        <div className="bg-white p-6 sm:p-8 rounded-lg shadow-md border border-slate-200">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 mb-8 text-center sm:text-left">
                <div className="relative">
                    {imagePreview ? (
                        <img src={imagePreview} alt="Profile" className="w-28 h-28 rounded-full object-cover ring-4 ring-slate-200" />
                    ) : (
                        <div className="w-28 h-28 rounded-full bg-slate-200 flex items-center justify-center ring-4 ring-slate-200">
                           <UserIcon className="w-16 h-16 text-slate-400" />
                        </div>
                    )}
                    <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} accept="image/*" />
                    <button onClick={() => fileInputRef.current?.click()} className="absolute bottom-0 right-0 bg-accenture-green p-2 rounded-full text-accenture-text hover:bg-accenture-green-dark">
                        <PencilIcon className="w-4 h-4" />
                    </button>
                </div>

                {!isEditMode ? (
                  <div className="flex-grow">
                    <div className="flex items-center gap-3 justify-center sm:justify-start">
                      <h1 className="text-3xl font-bold text-slate-800">{user.fullName}</h1>
                      <button onClick={handleEditClick} title="Edit Profile" className="p-1 text-slate-500 hover:text-slate-800">
                        <PencilIcon className="w-5 h-5"/>
                      </button>
                    </div>
                    <p className="text-slate-500">{user.email}</p>
                    {user.phoneNumber && <p className="text-slate-500 flex items-center justify-center sm:justify-start gap-2 mt-1"><PhoneIcon className="w-4 h-4" /> {user.phoneNumber}</p>}
                  </div>
                ) : (
                  <div className="flex-grow space-y-4">
                    <div>
                      <label htmlFor="fullName" className="text-sm font-medium text-slate-600">Full Name</label>
                      <input id="fullName" type="text" value={editData.fullName} onChange={(e) => setEditData({ ...editData, fullName: e.target.value })} className="mt-1 w-full border-2 border-slate-300 rounded-md px-3 py-2 focus:border-accenture-green focus:ring-accenture-green"/>
                    </div>
                    <div>
                      <label htmlFor="phoneNumber" className="text-sm font-medium text-slate-600">Phone Number</label>
                      <input id="phoneNumber" type="tel" value={editData.phoneNumber} onChange={(e) => setEditData({ ...editData, phoneNumber: e.target.value })} placeholder="+91 98765 43210" className="mt-1 w-full border-2 border-slate-300 rounded-md px-3 py-2 focus:border-accenture-green focus:ring-accenture-green"/>
                    </div>
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => setIsEditMode(false)} className="px-4 py-2 text-sm font-semibold rounded-md bg-slate-100 hover:bg-slate-200">Cancel</button>
                      <button onClick={handleSaveProfile} className="px-4 py-2 text-sm font-semibold rounded-md bg-accenture-green text-accenture-text hover:bg-accenture-green-dark">Save</button>
                    </div>
                  </div>
                )}
            </div>
            
            <div className="space-y-1">
                <MenuItem 
                    icon={<MapPinIcon className="w-6 h-6 text-slate-500" />}
                    label="Manage Addresses"
                    onClick={() => setCurrentView('MANAGE_ADDRESSES')}
                />
                <MenuItem 
                    icon={<BellIcon className="w-6 h-6 text-slate-500" />}
                    label="Notifications"
                    onClick={() => showToast('Notification settings coming soon!')}
                />
                <MenuItem 
                    icon={<CogIcon className="w-6 h-6 text-slate-500" />}
                    label="Preferences"
                    onClick={() => setCurrentView('PREFERENCES')}
                />
            </div>
        </div>
    </div>
  );
};