import React, { useState } from 'react';
import { useAuth, useLanguage } from '../context/AuthContext';
import { MapPinIcon, CloseIcon, CheckCircleIcon } from './Icons';
import { Address } from '../types';

const AddressModal: React.FC<{
    addresses: Address[];
    currentDefault: Address | undefined;
    onClose: () => void;
    onAddressChange: (addressId: string) => void;
}> = ({ addresses, currentDefault, onClose, onAddressChange }) => {

    const handleSelect = (addressId: string) => {
        onAddressChange(addressId);
        onClose();
    };

    return (
        <div className="address-modal-overlay" onClick={onClose}>
            <div className="address-modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-slate-800">Change Delivery Address</h3>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-100">
                        <CloseIcon className="w-5 h-5 text-slate-600" />
                    </button>
                </div>
                <div className="space-y-2">
                    {addresses.map(addr => (
                        <button
                            key={addr.id}
                            onClick={() => handleSelect(addr.id)}
                            className="w-full text-left flex justify-between items-center px-4 py-3 text-sm font-medium text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200 transition-colors"
                        >
                            <div>
                                <p className="font-bold">{addr.label}</p>
                                <p className="text-xs text-slate-500">{`${addr.streetAddress}, ${addr.city}, ${addr.pincode}`}</p>
                            </div>
                            {currentDefault?.id === addr.id && <CheckCircleIcon className="w-5 h-5 text-accenture-green" />}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export const AddressSelector: React.FC = () => {
    const { user, setDefaultAddress } = useAuth();
    const { t } = useLanguage();
    const [isModalOpen, setIsModalOpen] = useState(false);

    if (!user || !user.addresses || user.addresses.length === 0) return null;

    const defaultAddress = user.addresses.find(a => a.isDefault);
    const displayAddress = defaultAddress ? `${defaultAddress.streetAddress}, ${defaultAddress.pincode}` : 'No default address set';

    return (
        <>
            <div
                onClick={() => setIsModalOpen(true)}
                className="w-full bg-white p-3 rounded-lg shadow-sm border border-slate-200 cursor-pointer hover:bg-slate-50 transition-colors"
            >
                <div className="flex items-center justify-center text-sm text-slate-600">
                    <MapPinIcon className="w-5 h-5 mr-2 text-accenture-text" />
                    <span>{t('address_selector.delivering_to')}: <span className="font-bold text-slate-800">{displayAddress}</span></span>
                    <span className="mx-2 text-slate-300">|</span>
                    <span className="underline font-medium">{t('address_selector.change')}</span>
                </div>
            </div>
            {isModalOpen && (
                <AddressModal
                    addresses={user.addresses}
                    currentDefault={defaultAddress}
                    onClose={() => setIsModalOpen(false)}
                    onAddressChange={setDefaultAddress}
                />
            )}
        </>
    );
};