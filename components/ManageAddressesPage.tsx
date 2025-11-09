import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Address } from '../types';
import { useToast } from '../context/ToastContext';
import { ArrowLeftIcon, PlusIcon, PencilIcon, TrashIcon, MapPinIcon } from './Icons';
import { AddressModal } from './modals/AddressModal';

interface ManageAddressesPageProps {
  onBack: () => void;
}

export const ManageAddressesPage: React.FC<ManageAddressesPageProps> = ({ onBack }) => {
    const { user, addAddress, updateAddress, deleteAddress, setDefaultAddress } = useAuth();
    const { showToast } = useToast();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingAddress, setEditingAddress] = useState<Address | null>(null);

    const handleAddNew = () => {
        setEditingAddress(null);
        setIsModalOpen(true);
    };

    const handleEdit = (address: Address) => {
        setEditingAddress(address);
        setIsModalOpen(true);
    };

    const handleSave = (addressData: Omit<Address, 'id'>) => {
        try {
            if (editingAddress) {
                updateAddress({ ...addressData, id: editingAddress.id });
                showToast('Address updated successfully!');
            } else {
                addAddress(addressData);
                showToast('Address added successfully!');
            }
            setIsModalOpen(false);
        } catch (error) {
            showToast('Failed to save address.');
        }
    };
    
    const handleDelete = (addressId: string) => {
        if(window.confirm('Are you sure you want to delete this address?')) {
            deleteAddress(addressId);
            showToast('Address deleted.');
        }
    }

    return (
        <div className="w-full max-w-2xl mx-auto animate-fade-in">
            {isModalOpen && (
                <AddressModal
                    addressToEdit={editingAddress}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleSave}
                />
            )}
            <button
                onClick={onBack}
                className="inline-flex items-center gap-1.5 mb-6 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-accenture-green rounded-md px-2 py-1 -ml-2"
            >
                <ArrowLeftIcon className="w-4 h-4" />
                Back to Profile
            </button>
            <div className="bg-white p-6 sm:p-8 rounded-lg shadow-md border border-slate-200">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-800">Manage Addresses</h1>
                        <p className="text-slate-500">Add, edit, or remove your shipping addresses.</p>
                    </div>
                    <button onClick={handleAddNew} className="add-btn hidden sm:block">
                        + Add New
                    </button>
                </div>

                <div className="addresses-list">
                    {user?.addresses?.map(addr => (
                        <div key={addr.id} className={`address-card ${addr.isDefault ? 'border-accenture-green' : ''}`}>
                             <div className="card-header">
                                <MapPinIcon className="w-5 h-5 text-slate-500" />
                                <span className="label font-bold text-slate-800">{addr.label}</span>
                                {addr.isDefault && <span className="badge">Default</span>}
                            </div>
                            <div className="card-content">
                                <p className="font-semibold">{addr.fullName}</p>
                                <p className="address">{addr.streetAddress}</p>
                                <p className="city-state">{addr.city}, {addr.state} {addr.pincode}</p>
                                <p className="phone">Phone: {addr.phone}</p>
                            </div>
                            <div className="card-actions">
                                <button onClick={() => handleEdit(addr)} className="flex-1 px-3 py-1.5 text-xs font-semibold rounded-md border-2 border-slate-300 hover:bg-slate-100">Edit</button>
                                <button onClick={() => handleDelete(addr.id)} className="flex-1 px-3 py-1.5 text-xs font-semibold rounded-md border-2 border-slate-300 hover:bg-slate-100">Delete</button>
                                {!addr.isDefault && (
                                     <button onClick={() => setDefaultAddress(addr.id)} className="flex-1 px-3 py-1.5 text-xs font-semibold rounded-md border-2 border-accenture-green text-accenture-text hover:bg-accenture-green/20">Set Default</button>
                                )}
                            </div>
                        </div>
                    ))}

                    {(!user?.addresses || user.addresses.length === 0) && (
                        <p className="text-slate-500 text-center py-8 border-2 border-dashed rounded-lg">You have no saved addresses.</p>
                    )}
                </div>

                <button onClick={handleAddNew} className="mt-6 w-full sm:hidden flex items-center justify-center gap-2 p-3 text-sm font-semibold text-accenture-text bg-accenture-green/20 rounded-lg border-2 border-dashed border-accenture-green hover:bg-accenture-green/40 transition-colors">
                    <PlusIcon className="w-5 h-5" /> Add New Address
                </button>
            </div>
        </div>
    );
};