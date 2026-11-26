import { Product, Ingredient, Review, Order, SiteSettings, FaqItem, PromoCode } from '../types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'before-wash-hair-oil',
    name: 'Before-Wash Hair Oil',
    nameAmharic: 'ከመታጠብ በፊት የፀጉር ዘይት',
    subtitle: 'Nourish. Protect. Grow.',
    category: 'oil',
    ritualStage: 'Step 1: Pre-Wash',
    tagline: 'The ritual begins before the water.',
    shortDescription:
      'Pure botanical pre-wash hair and scalp oil infused with Fenugreek, Black Seed Powder, Clove, Hibiscus, Cinnamon, Bay Leaf, and Star Anise.',
    fullDescription:
      'Designed to prepare and nourish scalp and strands before cleansing. Formulated in Ethiopia with warming aromatic spices and cold-pressed botanical oils, the precision nozzle parts cleanly along the roots to deeply condition hair before washing.',
    primaryImage: '/images/before-wash-oil-botanical.jpg',
    galleryImages: [
      '/images/before-wash-oil-botanical.jpg',
      '/images/product-before-wash-oil-stone.jpg',
      '/images/qalos-hand-holding-oil.jpg',
      '/images/qalos-model-curls-bottle.jpg',
      '/images/before-wash-oil-label.jpg',
    ],
    sizes: [
      { name: 'Standard Bottle', volume: '250 mL · 8.45 fl oz', priceETB: 1450, priceUSD: 28 },
      { name: 'Ritual Size Bottle', volume: '350 mL · 11.8 fl oz', priceETB: 1850, priceUSD: 36 },
    ],
    priceETB: 1450,
    priceUSD: 28,
    stock: 45,
    inStock: true,
    featured: true,
    rating: 4.9,
    reviewCount: 38,
    badge: 'Pre-Wash Ritual',
    ingredients: [
      'Fenugreek',
      'Black Seed Powder',
      'Clove',
      'Hibiscus',
      'Cinnamon',
      'Bay Leaf',
      'Star Anise',
      '[Miracle Oil]*',
    ],
    directionsEN:
      'Section dry hair. Apply with the nozzle along the parting, then massage into scalp and lengths. Leave 30–60 minutes, or overnight for very dry hair. Shampoo as usual. Use 1–2 times a week.',
    directionsAM:
      'ፀጉርዎን ከፋፍለው በጡጦው ጫፍ ጭንቅላትዎ ላይ ይቅቡ፤ ከዚያም በማሸት ያዳርሱ። ከ 30–60 ደቂቃ በኋላ በሻምፑ ይታጠቡ። በሳምንት 1–2 ጊዜ።',
    hairTypeGuide: [
      { type: 'Coils 4A–4C', dosage: '8–10 ml' },
      { type: 'Curls 3A–3C', dosage: '5–7 ml' },
      { type: 'Waves & fine', dosage: '3–4 ml' },
    ],
    caution:
      'For external use only. Patch test 24 hours before first use. Avoid contact with eyes. Stop use if irritation occurs. Keep out of reach of children. Store in a cool, dry place away from direct sunlight.',
    packagingDetails:
      'Made in Ethiopia · Precision twist-top applicator bottle engineered for direct scalp parting and mess-free pre-wash rituals.',
  },
  {
    id: 'herbal-hair-mask',
    name: 'Herbal Hair Mask',
    nameAmharic: 'የዕፅዋት የፀጉር ማስክ',
    subtitle: 'Deep Care. Lasting Shine.',
    category: 'mask',
    ritualStage: 'Step 2: Weekly Mask',
    tagline: 'Once a week, nothing rushed.',
    shortDescription:
      'Finely milled botanical herbal powder formulated for an intentional weekly deep-care wash routine.',
    fullDescription:
      'In Ethiopian tradition, meaningful botanical care takes time. Kept in its pure dry herbal powder form inside a resealable windowed pouch, this mask mixes fresh with warm water or herbal tea to envelope each strand in deep botanical nourishment and natural shine.',
    primaryImage: '/images/product-herbal-mask-pouch.jpg',
    galleryImages: [
      '/images/product-herbal-mask-pouch.jpg',
      '/images/qalos-lineup-pedestals.jpg',
      '/images/herbal-hair-mask-label.jpg',
    ],
    sizes: [{ name: 'Resealable Pouch', volume: '200 g · Dry Herbal Powder', priceETB: 1250, priceUSD: 24 }],
    priceETB: 1250,
    priceUSD: 24,
    stock: 28,
    inStock: true,
    featured: true,
    rating: 4.8,
    reviewCount: 29,
    badge: 'Weekly Deep Care',
    ingredients: [
      'Fenugreek',
      'Hibiscus',
      'Black Seed Powder',
      'Clove',
      'Cinnamon',
      'Bay Leaf',
    ],
    directionsEN:
      'Mix 2–3 tablespoons of herbal powder with warm water or herbal tea until smooth. Apply evenly to damp hair from roots to ends. Leave for 30–45 minutes before rinsing thoroughly. Once a week, nothing rushed.',
    directionsAM:
      '2–3 የሾርባ ማንኪያ የዕፅዋት ዱቄት ከሞቀ ውሃ ጋር በመቀላቀል ለስላሳ ውህድ ይፍጠሩ። እርጥብ ፀጉር ላይ ከስሩ እስከ ጫፉ ይቀቡ። ከ 30–45 ደቂቃ በኋላ በደንብ ይታጠቡ።',
    hairTypeGuide: [
      { type: 'High Porosity / Dry Hair', dosage: 'Mix with warm water + 1 tbsp Before-Wash Oil' },
      { type: 'Normal to Fine Hair', dosage: 'Mix with warm chamomile tea or filtered water' },
    ],
    caution:
      'For external use only. Patch test 24 hours before first use. Avoid contact with eyes. Stop use if irritation occurs. Keep out of reach of children. Store sealed in a cool, dry place away from moisture and direct sunlight.',
    packagingDetails:
      'Made in Ethiopia · Resealable matte cream pouch with transparent botanical inspection window displaying raw milled herbs.',
  },
  {
    id: 'after-wash-hair-oil',
    name: 'After-Wash Hair Oil',
    nameAmharic: 'ከታጠበ በኋላ የፀጉር ዘይት',
    subtitle: 'Finishing & Sealing Step',
    category: 'oil',
    ritualStage: 'Step 3: Post-Wash',
    tagline: 'Weightless Finish. Do not rinse.',
    shortDescription:
      'Lightweight post-wash hair oil crafted with Coconut Oil, Lavender Oil, and Cinnamon to smooth lengths and ends.',
    fullDescription:
      'Designed as your finishing leave-in botanical step. Formulated with lightweight Coconut Oil, calming Lavender Oil, and aromatic Cinnamon, just a few drops smoothed over damp or dry lengths leave hair soft, manageable, and naturally luminous without rinsing.',
    primaryImage: '/images/product-after-wash-oil.jpg',
    galleryImages: [
      '/images/product-after-wash-oil.jpg',
      '/images/qalos-lineup-pedestals.jpg',
      '/images/after-wash-oil-label.jpg',
    ],
    sizes: [{ name: 'Amber Dropper Bottle', volume: '75 mL · 2.53 fl oz', priceETB: 1150, priceUSD: 22 }],
    priceETB: 1150,
    priceUSD: 22,
    stock: 52,
    inStock: true,
    featured: true,
    rating: 4.9,
    reviewCount: 42,
    badge: 'Leave-In Sealer',
    ingredients: ['Coconut Oil', 'Lavender Oil', 'Cinnamon'],
    directionsEN:
      'Warm 2–4 drops in your palms. Smooth over damp or dry lengths and ends. Do not rinse.',
    directionsAM:
      'በንጹህ እርጥብ ፀጉር ላይ 2–4 ጠብታ በመዳፍዎ አሙቀው ይቅቡ። አይለቀለቅም።',
    hairTypeGuide: [
      { type: 'Fine or Straight Hair', dosage: '1–2 drops on ends only' },
      { type: 'Curls 3A–3C', dosage: '2–4 drops smoothed over damp lengths' },
      { type: 'Coils 4A–4C', dosage: '4–6 drops to seal moisture into lengths and ends' },
    ],
    caution:
      'For external use only. Patch test 24 hours before first use. Avoid contact with eyes. Stop use if irritation occurs. Keep out of reach of children. Store in a cool, dry place away from direct sunlight.',
    packagingDetails:
      'Made in Ethiopia · UV-protective amber glass dropper bottle with precision glass pipette for controlled dosing.',
  },
  {
    id: 'complete-ritual-set',
    name: 'Complete Botanical Ritual Set',
    nameAmharic: 'ሙሉ የዕፅዋት እንክብካቤ ጥቅል',
    subtitle: 'All Three Botanical Formulations',
    category: 'set',
    ritualStage: 'The Complete Regimen',
    tagline: 'Pure botanical care from start to finish.',
    shortDescription:
      'Includes the full 3-step QALOS system: Before-Wash Hair Oil (250 mL), Herbal Hair Mask Pouch, and After-Wash Hair Oil (75 mL).',
    fullDescription:
      'Experience the full three-stage QALOS Botanical Care ritual—combining pre-wash botanical oiling, weekly herbal powder restoration, and post-wash moisture sealing with Coconut Oil, Lavender, and warm Cinnamon.',
    primaryImage: '/images/qalos-lineup-pedestals.jpg',
    galleryImages: [
      '/images/qalos-lineup-pedestals.jpg',
      '/images/qalos-lineup-icons.jpg',
      '/images/before-wash-oil-botanical.jpg',
      '/images/qalos-model-curls-bottle.jpg',
    ],
    sizes: [{ name: 'Full 3-Piece Collection', volume: 'Before-Wash + Mask + After-Wash', priceETB: 3450, priceUSD: 66 }],
    priceETB: 3450,
    priceUSD: 66,
    stock: 20,
    inStock: true,
    featured: true,
    rating: 5.0,
    reviewCount: 19,
    badge: 'Complete 3-Step System',
    ingredients: [
      'Fenugreek, Black Seed Powder, Clove, Hibiscus, Cinnamon, Bay Leaf, Star Anise, Coconut Oil, Lavender Oil',
    ],
    directionsEN:
      'Follow the 3-step routine: Step 1 Before-Wash Hair Oil before shampooing -> Step 2 Weekly Herbal Hair Mask -> Step 3 After-Wash Hair Oil (2–4 drops, do not rinse).',
    directionsAM:
      'የ 3 ደረጃ እንክብካቤ፡ ደረጃ 1 ከመታጠብ በፊት ዘይት -> ደረጃ 2 ሳምንታዊ የዕፅዋት ማስክ -> ደረጃ 3 ከታጠበ በኋላ የሚቀባ ዘይት (2–4 ጠብታ፣ አይለቀለቅም)።',
    caution:
      'For external use only. Patch test 24 hours before first use. Store in a cool, dry place away from direct sunlight.',
    packagingDetails:
      'Includes standard sizes of Before-Wash Hair Oil (250 mL), Herbal Hair Mask pouch, and After-Wash Hair Oil amber glass dropper bottle (75 mL).',
  },
];

export const INITIAL_INGREDIENTS: Ingredient[] = [
  {
    id: 'coconut-oil',
    commonName: 'Coconut Oil',
    amharicName: 'የኮኮናት ዘይት',
    botanicalName: 'Cocos nucifera',
    category: 'Oil',
    image: '/images/ing-coconut.jpg',
    keyNutrients: ['Lauric Acid', 'Medium-Chain Fatty Acids', 'Vitamin E'],
    hairBenefits: [
      'Provides lightweight post-wash smoothness along hair lengths and ends',
      'Helps seal in everyday hydration without heavy residue',
      'Supports soft, manageable texture across dry or coarse strands',
    ],
    traditionalEthiopianWisdom:
      'Prized as a natural plant oil that keeps hair feeling supple in high-altitude dry climates.',
    howWeUseIt: 'Primary botanical base in our After-Wash Hair Oil (75 mL).',
  },
  {
    id: 'lavender-oil',
    commonName: 'Lavender Oil',
    amharicName: 'የላቬንደር ዘይት',
    botanicalName: 'Lavandula angustifolia',
    category: 'Oil',
    image: '/images/ing-lavender.jpg',
    keyNutrients: ['Linalool', 'Linalyl Acetate', 'Aromatic Esters'],
    hairBenefits: [
      'Delivers a soothing, serene botanical scent without synthetic fragrance',
      'Leaves freshly washed lengths soft and refreshed',
      'Balances everyday conditioning rituals',
    ],
    traditionalEthiopianWisdom:
      'Cherished in restorative herbal routines for its calming botanical essence.',
    howWeUseIt: 'Blended gently into our After-Wash Hair Oil finishing formula.',
  },
  {
    id: 'black-seed',
    commonName: 'Black Seed Powder',
    amharicName: 'ጥቁር አዝሙድ (Tikur Azmud)',
    botanicalName: 'Nigella sativa',
    category: 'Botanical Seed',
    image: '/images/about-botanical-bowl.jpg',
    keyNutrients: ['Thymoquinone', 'Omega Fatty Acids', 'Plant Antioxidants'],
    hairBenefits: [
      'Deeply conditions dry scalps during pre-wash oil rituals',
      'Nourishes the root area with concentrated Ethiopian seed lipids',
      'Helps support resilient, well-cared-for hair strands',
    ],
    traditionalEthiopianWisdom:
      'Known across Ethiopia as "Tikur Azmud," black cumin seed is a generational staple in traditional herbal oil infusions.',
    howWeUseIt: 'Infused directly in our Before-Wash Hair Oil and Herbal Hair Mask.',
  },
  {
    id: 'fenugreek',
    commonName: 'Fenugreek',
    amharicName: 'አብሽ (Abish)',
    botanicalName: 'Trigonella foenum-graecum',
    category: 'Botanical Seed',
    image: '/images/ing-fenugreek.jpg',
    keyNutrients: ['Plant Lecithin', 'Natural Mucilage', 'Amino Compounds'],
    hairBenefits: [
      'Gives rich slip for easier detangling and gentle combing',
      'Coats strands with natural softness and silky texture',
      'Maintains hydration between wash days',
    ],
    traditionalEthiopianWisdom:
      '"Abish" is celebrated throughout Ethiopian households for leaving textured hair soft, supple, and smooth.',
    howWeUseIt: 'Key botanical active in both our Before-Wash Hair Oil and Herbal Hair Mask.',
  },
  {
    id: 'hibiscus',
    commonName: 'Hibiscus',
    amharicName: 'ሂቢስከስ (Karkadeh)',
    botanicalName: 'Hibiscus sabdariffa',
    category: 'Herbal Powder',
    image: '/images/ing-hibiscus.jpg',
    keyNutrients: ['Botanical Flower Acids', 'Flavonoids', 'Plant Pigments'],
    hairBenefits: [
      'Restores glossy radiance and vibrant sheen to dull lengths',
      'Supports soft, smooth cuticles during wash-day care',
      'Provides natural botanical luminosity',
    ],
    traditionalEthiopianWisdom:
      'Ruby hibiscus petals have long adorned East African herbal infusions and celebratory teas.',
    howWeUseIt: 'Steeped in our Before-Wash Hair Oil and milled into our Herbal Hair Mask.',
  },
  {
    id: 'clove',
    commonName: 'Clove',
    amharicName: 'ቅርንፉድ (Qirunfud)',
    botanicalName: 'Syzygium aromaticum',
    category: 'Aromatic Spice',
    image: '/images/ing-clove.jpg',
    keyNutrients: ['Eugenol', 'Aromatic Polyphenols', 'Trace Minerals'],
    hairBenefits: [
      'Adds invigorating aromatic warmth during scalp massage',
      'Helps leave the scalp feeling fresh and purified before washing',
      'Complements warm herbal infusions naturally',
    ],
    traditionalEthiopianWisdom:
      'Essential to traditional Ethiopian aromatic preparations for its clean, warming botanical character.',
    howWeUseIt: 'Slow-infused into our Before-Wash Hair Oil.',
  },
  {
    id: 'cinnamon',
    commonName: 'Cinnamon',
    amharicName: 'ቀረፋ (Qerefa)',
    botanicalName: 'Cinnamomum verum',
    category: 'Aromatic Spice',
    image: '/images/ing-cinnamon.jpg',
    keyNutrients: ['Polyphenols', 'Natural Essential Bark Oils'],
    hairBenefits: [
      'Warms and refreshes scalp rituals during massage',
      'Imparts a warm, comforting spiced botanical aroma',
      'Used in micro-amounts to round out both pre-wash and post-wash blends',
    ],
    traditionalEthiopianWisdom:
      'Called "Qerefa," fragrant cinnamon bark brings warmth and richness to traditional oils.',
    howWeUseIt: 'Featured in both our Before-Wash Hair Oil and After-Wash Hair Oil.',
  },
  {
    id: 'bay-leaf',
    commonName: 'Bay Leaf',
    amharicName: 'የጠጅ ቆጠል (Bay Leaf)',
    botanicalName: 'Laurus nobilis',
    category: 'Botanical Seed',
    image: '/images/ing-bay-star-anise.jpg',
    keyNutrients: ['Essential Leaf Oils', 'Natural Tannins', 'Antioxidants'],
    hairBenefits: [
      'Refreshes the scalp environment prior to cleansing',
      'Leaves hair lengths looking naturally glossy and balanced',
      'Enhances herbal oil complexity',
    ],
    traditionalEthiopianWisdom:
      'Steeped in aromatic steam baths and warm botanical hair rinses across Ethiopian homes.',
    howWeUseIt: 'Macerated into our Before-Wash Hair Oil.',
  },
  {
    id: 'star-anise',
    commonName: 'Star Anise',
    amharicName: 'አኒስ (Star Anise)',
    botanicalName: 'Illicium verum',
    category: 'Aromatic Spice',
    image: '/images/ing-bay-star-anise.jpg',
    keyNutrients: ['Shikimic Acid', 'Natural Anethole', 'Antioxidants'],
    hairBenefits: [
      'Rich in plant antioxidants that condition hair strands',
      'Adds gentle herbal fragrance without artificial perfume',
      'Helps round out our pre-wash botanical infusion',
    ],
    traditionalEthiopianWisdom:
      'Respected in spice apothecaries for its protective aromatic essential oils.',
    howWeUseIt: 'Slowly infused in our Before-Wash Hair Oil formula.',
  },
];

export const INITIAL_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'How does local delivery work in Addis Ababa?',
    answer:
      'We offer express courier delivery across all sub-cities in Addis Ababa. Orders over 3,000 ETB qualify for complimentary delivery. Same-day or next-day delivery is standard once confirmed.',
  },
  {
    id: 'faq-2',
    question: 'What payment methods are supported for Ethiopian customers?',
    answer:
      'You can place orders using Telebirr, CBE Birr / Commercial Bank of Ethiopia transfers (with verified merchant credentials configured by QALOS), Cash on Delivery in Addis Ababa, or order directly via WhatsApp.',
  },
  {
    id: 'faq-3',
    question: 'Can I order directly via WhatsApp?',
    answer:
      'Yes. Click any WhatsApp order button on the shop, cart, or contact page to message +251 959 631 562 with your pre-filled product details.',
  },
  {
    id: 'faq-4',
    question: 'How often should I use Before-Wash Hair Oil and Herbal Hair Mask?',
    answer:
      'For Before-Wash Hair Oil: use 1–2 times a week, applying along partings and leaving 30–60 minutes (or overnight for very dry hair) before shampooing. For Herbal Hair Mask: once a week, nothing rushed.',
  },
  {
    id: 'faq-5',
    question: 'Do I rinse out the After-Wash Hair Oil?',
    answer:
      'No. Warm 2–4 drops in your palms and smooth gently over damp or dry lengths and ends. Do not rinse.',
  },
];

export const INITIAL_SITE_SETTINGS: SiteSettings = {
  brandName: 'QALOS',
  brandSubtitle: 'BOTANICAL CARE',
  brandAmharic: 'ቃ ሎ ስ',
  customLogoUrl: '',
  buyNowCtaText: 'BUY NOW',
  copyrightText: '© 2025 QALOS Botanical Care. All rights reserved.',

  heroEyebrow: "NATURE'S CARE. FOR YOUR HAIR.",
  heroTitle: 'QALOS',
  heroSubtitle: 'Botanical Care',
  heroDescription:
    'Pure botanical formulas to nourish, strengthen and bring out the natural beauty of your hair.',
  heroCtaText: 'EXPLORE PRODUCTS',
  heroRightScript: 'Healthy Hair. Naturally.',
  heroBackgroundImage: '/images/hero-botanical-bg.jpg',
  heroShowcaseImage: '/images/before-wash-oil-botanical.jpg',
  heroSecondaryImage: '/images/product-herbal-mask-pouch.jpg',
  heroShowcaseProductId: 'before-wash-hair-oil',

  showcaseProductIds: ['before-wash-hair-oil', 'herbal-hair-mask'],
  benefits: [
    { id: 'ben-1', title: '100% Natural\nIngredients', icon: 'leaf' },
    { id: 'ben-2', title: 'Deep\nNourishment', icon: 'droplet' },
    { id: 'ben-3', title: 'Stronger &\nHealthier Hair', icon: 'hair' },
    { id: 'ben-4', title: 'Botanical\nFormula', icon: 'flower' },
  ],

  homeAboutLabel: 'ABOUT QALOS',
  homeAboutHeading: 'INSPIRED BY NATURE,\nMADE FOR YOU.',
  homeAboutDescription:
    'QALOS is a botanical hair-care brand focused on natural ingredients, thoughtful formulations, and bringing botanical care into everyday hair routines.',
  homeAboutCtaText: 'LEARN MORE',
  homeAboutImage: '/images/about-botanical-bowl.jpg',
  homeAboutPortraitImage: '/images/qalos-model-curls-bottle.jpg',

  newsletterHeading: 'Stay Connected',
  newsletterDescription: 'Get exclusive offers and hair-care tips.',
  newsletterPlaceholder: 'Enter your email address',
  newsletterButtonText: 'SUBSCRIBE',
  instagramUrl: 'https://instagram.com/qalosnaturals',
  tiktokUrl: 'https://tiktok.com/@qalosnaturals',
  youtubeUrl: 'https://youtube.com/@qalosnaturals',

  shopBadge: 'Pure Botanical Formulations',
  shopHeading: 'The Botanical Collection',
  shopAmharic: 'የኢትዮጵያ ንጹህ የዕፅዋት የፀጉር ምርቶች',
  shopDescription:
    'Formulated in Ethiopia with pure cold-pressed oils, aromatic botanicals, and raw milled herbal powders.',

  aboutPageTitle: 'Ritual-Driven Botanical Hair Care Rooted in Ethiopia',
  aboutPageSubtitle:
    'Bridging ancestral herbal wisdom with clean modern formulations and timeless apothecary craftsmanship.',
  aboutChapter1Heading: 'The Genesis of QALOS',
  aboutChapter1Text:
    'QALOS was born in Ethiopia out of deep reverence for botanical hair care traditions. By pairing raw unprocessed herbs like Black Seed (Tikur Azmud), Fenugreek (Abish), Hibiscus, Clove, and Coconut Oil with clean modern formulations, QALOS restores hair wellness as a mindful daily and weekly ritual.',
  aboutChapter1Image: '/images/before-wash-oil-botanical.jpg',
  aboutChapter2Heading: 'The Architecture of Slow Hair Care',
  aboutChapter2Text:
    'Rather than promoting hurried cosmetic fixes, QALOS treats hair care as an intentional ritual captured by our core bottle principles: "The ritual begins before the water." and "Once a week, nothing rushed."',
  aboutChapter3Heading: 'Ethiopian Identity & Pure Vessels',
  aboutChapter3Text:
    'By pairing English titles cleanly with Amharic Ge\'ez script directly on our front packaging, QALOS celebrates Ethiopian craftsmanship in functional vessels: amber UV dropper glass, precision nozzle bottles, and windowed herbal powder pouches.',
  aboutChapter3Image: '/images/qalos-lineup-pedestals.jpg',

  phone: '+251 959 631 562',
  whatsappNumber: '251959631562',
  email: 'info@qalosnaturals.com',
  website: 'www.qalosnaturals.com',
  location: 'Addis Ababa, Ethiopia',
  hours: 'Monday – Saturday: 9:00 AM – 7:00 PM (EAT)',
  freeShippingThresholdETB: 3000,
  addisDeliveryFeeETB: 150,
  regionalDeliveryFeeETB: 250,
  internationalDeliveryFeeETB: 3200,
  telebirrMerchantName: 'QALOS Botanical Care',
  telebirrPhone: '+251 959 631 562',
  cbeAccountName: 'QALOS Botanical Care',
  cbeAccountNumber: 'Provided upon order confirmation',
  bankAccounts: [
    {
      id: 'bank-cbe',
      bankName: 'Commercial Bank of Ethiopia (CBE)',
      shortName: 'CBE',
      ussdCode: '*889#',
      accountNumber: 'Provided upon order confirmation',
      accountName: 'QALOS Botanical Care',
      active: true,
    },
    {
      id: 'bank-awash',
      bankName: 'Awash Bank',
      shortName: 'Awash',
      ussdCode: '*901#',
      accountNumber: 'Provided upon order confirmation',
      accountName: 'QALOS Botanical Care',
      active: true,
    },
    {
      id: 'bank-boa',
      bankName: 'Bank of Abyssinia (BOA)',
      shortName: 'Abyssinia',
      ussdCode: '*815#',
      accountNumber: 'Provided upon order confirmation',
      accountName: 'QALOS Botanical Care',
      active: true,
    },
    {
      id: 'bank-dashen',
      bankName: 'Dashen Bank',
      shortName: 'Dashen',
      ussdCode: '*996#',
      accountNumber: 'Provided upon order confirmation',
      accountName: 'QALOS Botanical Care',
      active: true,
    },
  ],
  adminPasscode: 'qalos2026',
  telegramBotToken: '',
  telegramChatId: '',
  orderWebhookUrl: '',
  supabaseUrl: '',
  supabaseAnonKey: '',
};

export const INITIAL_PROMO_CODES: PromoCode[] = [
  {
    id: 'promo-1',
    code: 'BOTANICAL10',
    percent: 10,
    active: true,
    description: '10% welcome discount on pure botanical rituals',
  },
  {
    id: 'promo-2',
    code: 'HERITAGE15',
    percent: 15,
    active: true,
    description: '15% Ethiopian botanical heritage promotion',
  },
  {
    id: 'promo-3',
    code: 'QALOSFIRST',
    percent: 12,
    active: true,
    description: '12% first-order customer discount',
  },
];

export const INITIAL_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    author: 'Bethlehem T.',
    location: 'Addis Ababa, Ethiopia',
    rating: 5,
    date: 'November 14, 2026',
    hairType: 'Coils 4A–4C',
    productName: 'Before-Wash Hair Oil',
    comment:
      'The precision nozzle makes partings so easy! The warmth of black seed and clove makes pre-wash care feel soothing and intentional.',
    verifiedPurchase: true,
  },
  {
    id: 'rev-2',
    author: 'Sara M.',
    location: 'Washington, DC, USA',
    rating: 5,
    date: 'November 8, 2026',
    hairType: 'Curls 3A–3C',
    productName: 'Herbal Hair Mask',
    comment:
      'I love that the herbal mask comes as pure fresh powder inside a clean windowed pouch. My weekly hair wash feels so grounding.',
    verifiedPurchase: true,
  },
  {
    id: 'rev-3',
    author: 'Helen K.',
    location: 'Addis Ababa, Ethiopia',
    rating: 5,
    date: 'October 25, 2026',
    hairType: 'Coils 4A–4C',
    productName: 'After-Wash Hair Oil',
    comment:
      'Just 3 drops rubbed in my palms seals in softness without feeling heavy. The subtle lavender and cinnamon scent is lovely.',
    verifiedPurchase: true,
  },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'QAL-2026-8941',
    createdAt: '2026-11-24T16:20:00Z',
    customerName: 'Rahel Wolde',
    customerEmail: 'rahel.w@example.com',
    customerPhone: '+251 911 234 567',
    city: 'Addis Ababa',
    subcityOrAddress: 'Bole Sub-City, Atlas area, House 412',
    deliveryMethod: 'addis-express',
    deliveryFeeETB: 0,
    paymentMethod: 'telebirr',
    paymentReference: 'TLB-983210459',
    items: [
      {
        productId: 'complete-ritual-set',
        productName: 'Complete Botanical Ritual Set',
        sizeName: 'Before-Wash + Mask + After-Wash',
        quantity: 1,
        unitPriceETB: 3450,
        unitPriceUSD: 66,
      },
    ],
    subtotalETB: 3450,
    discountETB: 0,
    totalETB: 3450,
    status: 'Processing',
    notes: 'Please call before arrival.',
  },
  {
    id: 'QAL-2026-8940',
    createdAt: '2026-11-23T11:45:00Z',
    customerName: 'Dawit Mengistu',
    customerEmail: 'dawit.m@example.com',
    customerPhone: '+251 922 876 543',
    city: 'Addis Ababa',
    subcityOrAddress: 'Sarbet, Old Airport area',
    deliveryMethod: 'addis-express',
    deliveryFeeETB: 150,
    paymentMethod: 'cash-on-delivery',
    items: [
      {
        productId: 'before-wash-hair-oil',
        productName: 'Before-Wash Hair Oil',
        sizeName: '250 mL · 8.45 fl oz',
        quantity: 1,
        unitPriceETB: 1450,
        unitPriceUSD: 28,
      },
    ],
    subtotalETB: 1450,
    discountETB: 0,
    totalETB: 1600,
    status: 'Confirmed',
    notes: 'Ring the front gate bell.',
  },
];

export const BRAND_INFO = {
  name: INITIAL_SITE_SETTINGS.brandName,
  tagline: 'Botanical Care',
  amharicName: INITIAL_SITE_SETTINGS.brandAmharic,
  subtitle: INITIAL_SITE_SETTINGS.heroDescription,
  phone: INITIAL_SITE_SETTINGS.phone,
  email: INITIAL_SITE_SETTINGS.email,
  website: INITIAL_SITE_SETTINGS.website,
  location: INITIAL_SITE_SETTINGS.location,
  hours: INITIAL_SITE_SETTINGS.hours,
  socials: {
    instagram: INITIAL_SITE_SETTINGS.instagramUrl,
    tiktok: INITIAL_SITE_SETTINGS.tiktokUrl,
    youtube: INITIAL_SITE_SETTINGS.youtubeUrl,
  },
  mottos: [
    'The ritual begins before the water.',
    'Once a week, nothing rushed.',
    'Healthy Hair. Naturally.',
  ],
};
