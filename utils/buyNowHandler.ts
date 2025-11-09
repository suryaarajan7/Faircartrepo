
import { trackBuyNowClick } from '../services/analyticsService';

interface BuyNowPayload {
    url: string;
    platform: string;
    analyticsPayload: {
        productId: string;
        sellerId: string;
        site: string;
        userId: string;
        timestamp: Date;
    };
}

export const handleBuyNowRedirect = ({ url, platform, analyticsPayload }: BuyNowPayload): void => {
    // 1. Track the click with analytics
    trackBuyNowClick(analyticsPayload);

    // 2. Attempt to open in app (simulation)
    // In a real app, you would use platform-specific deep links.
    // e.g., `amazon://...`, `flipkart://...`
    // For this demo, we will simulate a failure to show the fallback modal.
    console.log(`Attempting to open ${platform} app for url: ${url}`);
    
    const autoRedirectFailed = true;

    if (autoRedirectFailed) {
        // 3. If redirect fails, show a fallback modal
        showCopyLinkModal(url);
    } else {
        // This would be the browser fallback if app redirect fails
        window.open(url, '_blank', 'noopener,noreferrer');
    }
};

const showCopyLinkModal = (url: string) => {
    // Remove any existing modal first
    const existingModal = document.getElementById('buy-now-modal');
    if (existingModal) {
        existingModal.remove();
    }

    // Create modal elements
    const modalContainer = document.createElement('div');
    modalContainer.id = 'buy-now-modal';
    modalContainer.className = "fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4";
    modalContainer.style.animation = 'fadeIn 200ms ease-in-out';

    const modalContent = document.createElement('div');
    modalContent.className = "bg-white rounded-lg shadow-xl w-full max-w-sm p-6 text-center";

    modalContent.innerHTML = `
        <h3 class="text-lg font-bold text-slate-800">Redirect Failed</h3>
        <p class="text-sm text-slate-600 mt-2 mb-4">
            We couldn't automatically open the retailer's app. You can copy the link and open it manually.
        </p>
    `;

    const buttonContainer = document.createElement('div');
    buttonContainer.className = "flex flex-col gap-2";
    
    const copyButton = document.createElement('button');
    copyButton.className = "w-full px-4 py-2 font-semibold text-slate-800 bg-accenture-green rounded-md hover:bg-accenture-green-dark transition-colors";
    copyButton.innerText = 'Copy Link';
    
    const closeButton = document.createElement('button');
    closeButton.className = "w-full px-4 py-2 font-semibold text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200 transition-colors";
    closeButton.innerText = 'Close';

    buttonContainer.appendChild(copyButton);
    buttonContainer.appendChild(closeButton);
    modalContent.appendChild(buttonContainer);
    modalContainer.appendChild(modalContent);
    document.body.appendChild(modalContainer);

    // Add event listeners
    copyButton.onclick = () => {
        navigator.clipboard.writeText(url).then(() => {
            copyButton.innerText = 'Copied!';
            setTimeout(() => {
                modalContainer.remove();
            }, 1500);
        });
    };

    closeButton.onclick = () => {
        modalContainer.remove();
    };
    
    modalContainer.onclick = (e) => {
        if (e.target === modalContainer) {
             modalContainer.remove();
        }
    }
};
