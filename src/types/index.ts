export interface ProductSize {
  name: string;
  volume: string;
  priceETB: number;
  priceUSD: number;
}

export interface Product {
  id: string;
  name: string;
  nameAmharic: string;
  subtitle: string;
  category: 'oil' | 'mask' | 'set';
  ritualStage: 'Step 1: Pre-Wash' | 'Step 2: Weekly Mask' | 'Step 3: Post-Wash' | 'The Complete Regimen';
  tagline: string;
  shortDescription: string;
  fullDescription: string;
  primaryImage: string;
  galleryImages: string[];
  sizes: ProductSize[];
  selectedSizeIndex?: number;
  priceETB: number;
  priceUSD: number;
  stock: number;
  inStock: boolean;
  featured: boolean;
  rating: number;
  reviewCount: number;
  ingredients: string[];
  directionsEN: string;
  directionsAM: string;
  hairTypeGuide?: {
    type: string;
    dosage: string;
  }[];
  caution: string;
  packagingDetails: string;
  badge?: string;
}

export interface CartItem {
  product: Product;
  selectedSize: ProductSize;
  quantity: number;
}

export interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  city: string;
  subcityOrAddress: string;
  deliveryMethod: 'addis-express' | 'regional-ethiopia' | 'dhl-international';
  deliveryFeeETB: number;
  paymentMethod: 'telebirr' | 'cbe-birr' | 'chapa' | 'cash-on-delivery' | 'whatsapp';
  bankName?: string;
  paymentReference?: string;
  items: {
    productId: string;
    productName: string;
    sizeName: string;
    quantity: number;
    unitPriceETB: number;
    unitPriceUSD: number;
  }[];
  subtotalETB: number;
  discountETB: number;
  totalETB: number;
  status: 'Pending' | 'Confirmed' | 'Processing' | 'Out for Delivery' | 'Delivered' | 'Cancelled';
  paymentVerified?: boolean;
  source?: 'web' | 'whatsapp' | 'manual';
  notes?: string;
}

export interface PromoCode {
  id: string;
  code: string;
  percent: number;
  active: boolean;
  description: string;
}

export interface Ingredient {
  id: string;
  commonName: string;
  amharicName: string;
  botanicalName: string;
  category: 'Oil' | 'Herbal Powder' | 'Botanical Seed' | 'Aromatic Spice';
  hairBenefits: string[];
  traditionalEthiopianWisdom: string;
  howWeUseIt: string;
  image: string;
  keyNutrients: string[];
}

export interface Review {
  id: string;
  author: string;
  location: string;
  rating: number;
  date: string;
  hairType: string;
  productName: string;
  comment: string;
  verifiedPurchase: boolean;
}

export interface BenefitItem {
  id: string;
  title: string;
  icon: 'leaf' | 'droplet' | 'hair' | 'flower';
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface ContactSubmission {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'New' | 'Reviewed';
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  subscribedAt: string;
}

export interface SiteSettings {
  // Brand & Header
  brandName: string;
  brandSubtitle: string;
  brandAmharic: string;
  customLogoUrl: string;
  buyNowCtaText: string;
  copyrightText: string;

  // Homepage Hero Section
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroDescription: string;
  heroCtaText: string;
  heroRightScript: string;
  heroBackgroundImage: string;
  heroShowcaseImage: string;
  heroSecondaryImage: string;
  heroShowcaseProductId: string;

  // Homepage Cream Product Showcase & Benefits
  showcaseProductIds: [string, string];
  benefits: BenefitItem[];

  // Homepage About Section
  homeAboutLabel: string;
  homeAboutHeading: string;
  homeAboutDescription: string;
  homeAboutCtaText: string;
  homeAboutImage: string;
  homeAboutPortraitImage: string;

  // Newsletter & Socials
  newsletterHeading: string;
  newsletterDescription: string;
  newsletterPlaceholder: string;
  newsletterButtonText: string;
  instagramUrl: string;
  tiktokUrl: string;
  youtubeUrl: string;

  // Shop Page
  shopBadge: string;
  shopHeading: string;
  shopAmharic: string;
  shopDescription: string;

  // About Page
  aboutPageTitle: string;
  aboutPageSubtitle: string;
  aboutChapter1Heading: string;
  aboutChapter1Text: string;
  aboutChapter1Image: string;
  aboutChapter2Heading: string;
  aboutChapter2Text: string;
  aboutChapter3Heading: string;
  aboutChapter3Text: string;
  aboutChapter3Image: string;

  // Store Contact, Commerce & Admin Access
  phone: string;
  whatsappNumber: string;
  email: string;
  website: string;
  location: string;
  hours: string;
  freeShippingThresholdETB: number;
  addisDeliveryFeeETB: number;
  regionalDeliveryFeeETB: number;
  internationalDeliveryFeeETB: number;
  telebirrMerchantName: string;
  telebirrPhone: string;
  cbeAccountName: string;
  cbeAccountNumber: string;
  bankAccounts?: BankAccountOption[];
  adminPasscode: string;
  telegramBotToken?: string;
  telegramChatId?: string;
  orderWebhookUrl?: string;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
}

export interface BankAccountOption {
  id: string;
  bankName: string;
  shortName: string;
  ussdCode: string;
  accountNumber: string;
  accountName: string;
  active: boolean;
}
