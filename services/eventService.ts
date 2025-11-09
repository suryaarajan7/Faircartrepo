import { SaleEvent } from '../types';

const now = new Date();
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

const mockEventsAndOffers: Omit<SaleEvent, 'status'>[] = [
  // Bank Offers (Live)
  {
    id: 'bank-1',
    seller: 'HDFC Bank',
    eventName: 'Diwali Cashback Offer',
    logoUrl: 'https://cdn.worldvectorlogo.com/logos/hdfc-bank-logo.svg',
    bannerUrl: 'https://via.placeholder.com/300x150/004c8f/ffffff?text=HDFC+Diwali+Offer',
    eventUrl: '#',
    tagline: 'Up to 15% Cashback on Electronics',
    startDate: addDays(today, -5).toISOString(),
    endDate: addDays(today, 10).toISOString(),
    offerType: 'bank',
    highlights: ['15% cashback on credit cards', '10% on debit cards', 'Valid on Amazon & Flipkart'],
  },
  {
    id: 'bank-2',
    seller: 'ICICI Bank',
    eventName: 'Festive Bonanza',
    logoUrl: 'https://cdn.worldvectorlogo.com/logos/icici-bank-ltd-logo.svg',
    bannerUrl: 'https://via.placeholder.com/300x150/ff6600/ffffff?text=ICICI+Festive+Bonanza',
    eventUrl: '#',
    tagline: 'Flat ₹2000 off on Mobiles',
    startDate: addDays(today, -2).toISOString(),
    endDate: addDays(today, 5).toISOString(),
    offerType: 'bank',
    highlights: ['Flat discount on phones > ₹25000', 'No cost EMI available', 'Valid on Myntra & JioMart'],
  },
  // Sale Events (Live, Upcoming, Ended)
  {
    id: 'event-1',
    seller: 'Amazon',
    eventName: 'Great Indian Festival',
    logoUrl: 'https://cdn.worldvectorlogo.com/logos/amazon-icon.svg',
    bannerUrl: 'https://m.media-amazon.com/images/G/31/img21/Wireless/Jupiter/Launches/T2/D23793669_IN_WLD_Jupiter_Phase2_Desktop_tall_hero_1500x600_1._CB639832897_.jpg',
    eventUrl: '#',
    tagline: 'India\'s Biggest Celebration!',
    startDate: addDays(today, -3).toISOString(),
    endDate: addDays(today, 4).toISOString(),
    offerType: 'event',
    highlights: ['Up to 80% off on Fashion', 'New mobile launches', 'Crazy deals every hour'],
    featuredProducts: [
        { name: 'OnePlus Nord CE 4', image: 'https://m.media-amazon.com/images/I/61o6gS-lFpL._AC_UY218_.jpg', price: 24999, discount: 10, sellerLink: '#' },
        { name: 'Sony WH-1000XM5 Headphones', image: 'https://m.media-amazon.com/images/I/61vJt6MglJL._AC_UY218_.jpg', price: 29990, discount: 15, sellerLink: '#' },
    ]
  },
  {
    id: 'event-2',
    seller: 'Flipkart',
    eventName: 'Big Billion Days',
    logoUrl: 'https://cdn.worldvectorlogo.com/logos/flipkart-logo-1.svg',
    bannerUrl: 'https://rukminim1.flixcart.com/fk-p-flap/1600/270/image/399b9a633132420a.jpg?q=20',
    eventUrl: '#',
    tagline: 'Ab India Hoga Budget Se Mukt!',
    startDate: addDays(today, 5).toISOString(),
    endDate: addDays(today, 12).toISOString(),
    offerType: 'event',
    highlights: ['Rush hours with extra discounts', 'Assured cashback on all purchases', 'Top deals on electronics'],
    featuredProducts: [
      { name: 'Samsung Galaxy F55', image: 'https://rukminim2.flixcart.com/image/312/312/xif0q/mobile/c/s/x/-original-imagx9tabqm69gaa.jpeg', price: 26999, discount: 12, sellerLink: '#' },
      { name: 'LG 1.5 Ton AC', image: 'https://rukminim2.flixcart.com/image/312/312/xif0q/air-conditioner-new/j/v/f/-original-imagx9z5fqyftzys.jpeg', price: 37490, discount: 25, sellerLink: '#' },
    ]
  },
  {
    id: 'event-3',
    seller: 'Myntra',
    eventName: 'End of Reason Sale',
    logoUrl: 'https://cdn.worldvectorlogo.com/logos/myntra-logo.svg',
    bannerUrl: 'https://assets.myntassets.com/f_webp,w_980,c_limit,fl_progressive,dpr_2.0/assets/images/2022/6/2/9f21f727-5509-4733-821f-31a4732115181654191494519-EORS-16-DESKTOP-MAIN-BANNER-4-1920x504.jpg',
    eventUrl: '#',
    tagline: '50-90% Off Everything!',
    startDate: addDays(today, 15).toISOString(),
    endDate: addDays(today, 22).toISOString(),
    offerType: 'event',
    highlights: ['Top brands on huge discount', 'New user offers available', 'Limited time OMG deals'],
  },
  {
    id: 'event-4',
    seller: 'Meesho',
    eventName: 'Mega Blockbuster Sale',
    logoUrl: 'https://cdn.worldvectorlogo.com/logos/meesho.svg',
    bannerUrl: 'https://images.livemint.com/img/2021/10/05/600x338/Meesho_1633438187889_1633438198696.JPG',
    eventUrl: '#',
    tagline: 'Lowest Prices of the Year',
    startDate: addDays(today, -10).toISOString(),
    endDate: addDays(today, -5).toISOString(),
    offerType: 'event',
    highlights: ['Everything under ₹499 store', 'Free delivery, no minimum order', 'Easy returns'],
  },
];

export const getSaleEventsAndOffers = (): Promise<SaleEvent[]> => {
  return new Promise((resolve) => {
    const processedEvents = mockEventsAndOffers.map(event => {
      const startDate = new Date(event.startDate);
      const endDate = new Date(event.endDate);
      let status: 'live' | 'upcoming' | 'ended';

      if (today < startDate) {
        status = 'upcoming';
      } else if (today >= startDate && today <= endDate) {
        status = 'live';
      } else {
        status = 'ended';
      }

      return { ...event, status };
    });
    // Sort by status (live > upcoming > ended), then by start date
    processedEvents.sort((a, b) => {
        const statusOrder = { 'live': 1, 'upcoming': 2, 'ended': 3 };
        if (statusOrder[a.status] !== statusOrder[b.status]) {
            return statusOrder[a.status] - statusOrder[b.status];
        }
        return new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
    });

    setTimeout(() => resolve(processedEvents), 300); // Simulate network delay
  });
};
