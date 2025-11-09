import React, { useState } from 'react';
import { ShareIcon, CloseIcon } from './Icons';

interface ShareButtonProps {
    productName: string;
    productId: string;
}

const ShareModal: React.FC<{ productName: string; productUrl: string; onClose: () => void }> = ({ productName, productUrl, onClose }) => {
    const [copyButtonText, setCopyButtonText] = useState('Copy Link');

    const socialLinks = {
        twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(productUrl)}&text=${encodeURIComponent(`Check out this product: ${productName}`)}`,
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(productUrl)}`,
        email: `mailto:?subject=${encodeURIComponent(`Check out: ${productName}`)}&body=${encodeURIComponent(`I found this product and thought you might like it:\n\n${productUrl}`)}`,
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(productUrl).then(() => {
            setCopyButtonText('Copied!');
            setTimeout(() => setCopyButtonText('Copy Link'), 2000);
        });
    };

    return (
        <div className="share-modal-overlay" onClick={onClose}>
            <div className="share-modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-slate-800">Share Product</h3>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-100">
                        <CloseIcon className="w-5 h-5 text-slate-600" />
                    </button>
                </div>
                <p className="text-sm text-slate-500 mb-4 truncate">Sharing: {productName}</p>
                <div className="flex flex-col gap-3">
                    <button onClick={handleCopy} className="w-full text-center px-4 py-2 text-sm font-semibold text-slate-800 bg-accenture-green rounded-md hover:bg-accenture-green-dark transition-colors">
                        {copyButtonText}
                    </button>
                    <a href={socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="w-full text-center px-4 py-2 text-sm font-semibold text-white bg-black rounded-md hover:bg-slate-800 transition-colors">Share on X</a>
                    <a href={socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="w-full text-center px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors">Share on Facebook</a>
                    <a href={socialLinks.email} className="w-full text-center px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-200 rounded-md hover:bg-slate-300 transition-colors">Share via Email</a>
                </div>
            </div>
        </div>
    );
};

export const ShareButton: React.FC<ShareButtonProps> = ({ productName, productId }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const productUrl = `${window.location.origin}/product/${productId}`; // Example URL

    const handleShare = async () => {
        const shareData = {
            title: productName,
            text: `Check out this product: ${productName}`,
            url: productUrl,
        };

        if (navigator.share) {
            try {
                await navigator.share(shareData);
            } catch (error) {
                console.error('Error sharing:', error);
            }
        } else {
            // Fallback to modal for desktop/unsupported browsers
            setIsModalOpen(true);
        }
    };

    return (
        <>
            <button
                onClick={handleShare}
                className="flex items-center justify-center gap-2 px-3 py-2 text-sm font-semibold text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200 transition-colors border-2 border-slate-200"
                aria-label="Share this product"
            >
                <ShareIcon className="w-4 h-4" />
                <span>Share</span>
            </button>
            {isModalOpen && (
                <ShareModal
                    productName={productName}
                    productUrl={productUrl}
                    onClose={() => setIsModalOpen(false)}
                />
            )}
        </>
    );
};
