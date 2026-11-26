import React, { useRef, useState } from 'react';
import { Upload, Image as ImageIcon, X, Check } from 'lucide-react';

export const BRAND_IMAGE_LIBRARY = [
  { label: 'Lineup on Pedestals', url: '/images/qalos-lineup-pedestals.jpg' },
  { label: 'Lineup Hero & Icons', url: '/images/qalos-lineup-icons.jpg' },
  { label: 'Before-Wash Oil (Hibiscus & Seeds)', url: '/images/before-wash-oil-botanical.jpg' },
  { label: 'Before-Wash Oil (Stone Pedestal)', url: '/images/product-before-wash-oil-stone.jpg' },
  { label: 'Hand Holding Before-Wash Oil', url: '/images/qalos-hand-holding-oil.jpg' },
  { label: 'Model With Curls & Hair Oil', url: '/images/qalos-model-curls-bottle.jpg' },
  { label: 'Herbal Hair Mask Pouch', url: '/images/product-herbal-mask-pouch.jpg' },
  { label: 'After-Wash Hair Oil Bottle', url: '/images/product-after-wash-oil.jpg' },
  { label: 'Hero Botanical Forest & Hibiscus', url: '/images/hero-botanical-bg.jpg' },
  { label: 'Wooden Bowl (Black Seed & Hibiscus)', url: '/images/about-botanical-bowl.jpg' },
  { label: 'Virgin Coconut Oil Botanical', url: '/images/ing-coconut.jpg' },
  { label: 'Lavender Essential Oil & Sprigs', url: '/images/ing-lavender.jpg' },
  { label: 'Crimson Hibiscus & Calyces', url: '/images/ing-hibiscus.jpg' },
  { label: 'Fenugreek Apothecary Bowl', url: '/images/ing-fenugreek.jpg' },
  { label: 'Before-Wash Oil Label', url: '/images/before-wash-oil-label.jpg' },
  { label: 'After-Wash Oil Label', url: '/images/after-wash-oil-label.jpg' },
  { label: 'Herbal Mask Label', url: '/images/herbal-hair-mask-label.jpg' },
];

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (newUrl: string) => void;
  helperText?: string;
  allowClear?: boolean;
}

/**
 * Compresses an uploaded image file via HTML5 canvas so Data URLs fit comfortably
 * within browser localStorage while maintaining crisp high-DPI clarity.
 */
function compressImageFile(file: File, maxDim = 1100, quality = 0.84): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const outputMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(outputMime, quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  label,
  value,
  onChange,
  helperText,
  allowClear = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const dataUrl = await compressImageFile(file);
      onChange(dataUrl);
    } catch (err) {
      console.error('Image upload compression failed:', err);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-[11px] uppercase tracking-wider text-cream/75 font-medium">
          {label}
        </label>
        {allowClear && value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="text-[10px] text-red-400 hover:underline flex items-center gap-0.5"
          >
            <X className="w-3 h-3" /> Clear
          </button>
        )}
      </div>

      <div className="flex items-start gap-3 p-3 bg-forest-dark/90 border border-forest-light/40">
        {/* Live Preview */}
        <div className="w-16 h-16 flex-shrink-0 bg-[#0b1b11] border border-gold/30 overflow-hidden flex items-center justify-center">
          {value ? (
            <img src={value} alt={label} className="w-full h-full object-cover" />
          ) : (
            <ImageIcon className="w-6 h-6 text-cream/30" />
          )}
        </div>

        {/* Upload / Library / URL Controls */}
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 bg-gold text-forest-dark hover:bg-gold-light text-[10px] tracking-wider uppercase font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <Upload className="w-3 h-3" />
              <span>{uploading ? 'Processing...' : 'Upload Photo'}</span>
            </button>

            <button
              type="button"
              onClick={() => setLibraryOpen(!libraryOpen)}
              className="px-3 py-1.5 bg-forest border border-gold/40 text-gold hover:bg-gold/10 text-[10px] tracking-wider uppercase font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <ImageIcon className="w-3 h-3" />
              <span>{libraryOpen ? 'Hide Library' : 'Brand Library'}</span>
            </button>
          </div>

          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Paste image URL or upload a file above..."
            className="w-full bg-[#0b1b11] border border-forest-light/40 px-2.5 py-1.5 text-[11px] text-cream/90 focus:outline-none focus:border-gold truncate"
          />
          {helperText && <p className="text-[10px] text-cream/50">{helperText}</p>}
        </div>
      </div>

      {/* Built-in Brand Library Selector */}
      {libraryOpen && (
        <div className="p-3 bg-[#0b1b11] border border-gold/40 space-y-2">
          <div className="flex items-center justify-between text-[10px] text-gold uppercase tracking-wider font-semibold">
            <span>Select From QALOS Brand Gallery</span>
            <button type="button" onClick={() => setLibraryOpen(false)} className="text-cream/60 hover:text-white">
              Close
            </button>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-56 overflow-y-auto pr-1">
            {BRAND_IMAGE_LIBRARY.map((item) => {
              const selected = value === item.url;
              return (
                <button
                  key={item.url}
                  type="button"
                  onClick={() => {
                    onChange(item.url);
                    setLibraryOpen(false);
                  }}
                  className={`relative text-left border p-1 transition-all group ${
                    selected ? 'border-gold bg-gold/15' : 'border-forest-light/30 hover:border-gold/60'
                  }`}
                >
                  <div className="aspect-square bg-forest-dark overflow-hidden mb-1 relative">
                    <img src={item.url} alt={item.label} className="w-full h-full object-cover" />
                    {selected && (
                      <span className="absolute top-1 right-1 bg-gold text-forest-dark rounded-full p-0.5">
                        <Check className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </div>
                  <span className="block text-[9px] text-cream/80 leading-tight line-clamp-2">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
