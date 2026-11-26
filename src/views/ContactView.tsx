import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Phone, Mail, Globe, MapPin, MessageCircle, Send, CheckCircle2, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { InstagramIcon } from '../components/common/SocialIcons';

export const ContactView: React.FC = () => {
  const { faqs, siteSettings, submitContactMessage } = useStore();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'Order & Delivery Inquiry',
    message: '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name && form.email && form.message) {
      submitContactMessage({
        name: form.name,
        email: form.email,
        phone: form.phone,
        subject: form.subject,
        message: form.message,
      });
      setSubmitted(true);
      setForm({ name: '', email: '', phone: '', subject: 'Order & Delivery Inquiry', message: '' });
    }
  };

  return (
    <div className="bg-forest-dark min-h-screen text-cream pb-24">
      {/* Header Banner */}
      <div className="bg-gradient-to-b from-[#0b1b11] to-forest-dark py-16 sm:py-20 px-4 sm:px-6 lg:px-8 border-b border-forest-light/20 text-center relative overflow-hidden">
        <div className="max-w-3xl mx-auto space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-forest border border-gold/40 text-gold text-[10px] tracking-[0.25em] uppercase font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Concierge & Inquiries</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif text-cream">
            Contact QALOS Botanical Care
          </h1>
          <p className="text-sm font-amharic text-sage/80">
            የደንበኞች አገልግሎት እና ግንኙነት
          </p>
          <p className="text-sm text-cream/75 font-light max-w-xl mx-auto leading-relaxed pt-2">
            Our Addis Ababa concierge team is at your service for product consultations, wholesale inquiries, and delivery assistance.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-16">
        
        {/* Main 2-Column Contact Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Left Column: Contact Form (7 cols) */}
          <div className="lg:col-span-7 bg-forest p-6 sm:p-10 border border-gold/30 shadow-2xl">
            <h2 className="text-2xl sm:text-3xl font-serif text-cream mb-2">
              Send a Message
            </h2>
            <p className="text-xs text-cream/70 font-light mb-8">
              Fill in your details below and our botanical care team will reply within 24 hours.
            </p>

            {submitted ? (
              <div className="p-8 bg-forest-dark/90 border border-gold/50 text-center space-y-4 animate-fadeIn">
                <CheckCircle2 className="w-12 h-12 text-gold mx-auto" />
                <h3 className="text-xl font-serif text-cream">Message Received</h3>
                <p className="text-xs text-cream/80 max-w-md mx-auto leading-relaxed font-light">
                  Thank you for reaching out to QALOS Botanical Care. We have recorded your message and will respond via email or phone promptly.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-6 py-2.5 bg-gold text-forest-dark text-xs uppercase tracking-widest font-bold"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cream/80 mb-1.5 font-medium">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g. Sara Tekle"
                      className="w-full bg-forest-dark border border-forest-light/40 px-3.5 py-2.5 text-xs text-cream focus:outline-none focus:border-gold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cream/80 mb-1.5 font-medium">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="sara@example.com"
                      className="w-full bg-forest-dark border border-forest-light/40 px-3.5 py-2.5 text-xs text-cream focus:outline-none focus:border-gold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cream/80 mb-1.5 font-medium">
                      Phone / WhatsApp Number
                    </label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+251 9... / +1..."
                      className="w-full bg-forest-dark border border-forest-light/40 px-3.5 py-2.5 text-xs text-cream focus:outline-none focus:border-gold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cream/80 mb-1.5 font-medium">
                      Inquiry Subject
                    </label>
                    <select
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      className="w-full bg-forest-dark border border-forest-light/40 px-3.5 py-2.5 text-xs text-cream focus:outline-none focus:border-gold"
                    >
                      <option value="Order & Delivery Inquiry">Order & Delivery Inquiry</option>
                      <option value="Hair Routine Consultation">Hair Routine Consultation</option>
                      <option value="Payment Assistance (Telebirr/CBE)">Payment Assistance (Telebirr/CBE)</option>
                      <option value="Wholesale & Salon Distribution">Wholesale & Salon Distribution</option>
                      <option value="Diaspora Shipping">Diaspora Shipping</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-cream/80 mb-1.5 font-medium">
                    Your Message *
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell us about your hair type, delivery questions, or order notes..."
                    className="w-full bg-forest-dark border border-forest-light/40 p-3.5 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-gold text-forest-dark text-xs tracking-[0.2em] uppercase font-bold hover:bg-gold-light transition-all flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Message to QALOS</span>
                </button>
              </form>
            )}
          </div>

          {/* Right Column: Verified Brand Details & Direct WhatsApp (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Direct WhatsApp Callout Card */}
            <div className="p-6 bg-emerald-950/80 border border-emerald-600/50 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-700 flex items-center justify-center text-white">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-serif text-white">
                    Instant WhatsApp Concierge
                  </h3>
                  <p className="text-xs text-emerald-300">
                    Direct phone & WhatsApp chat: {siteSettings.phone}
                  </p>
                </div>
              </div>
              <p className="text-xs text-emerald-100/80 font-light leading-relaxed">
                Prefer to order or ask questions without filling out a form? Click below to open an immediate chat with our team in Addis Ababa.
              </p>
              <a
                href={`https://wa.me/${siteSettings.whatsappNumber.replace(/[^0-9]/g, '')}?text=Hello%20QALOS%2C%20I%20have%20an%20inquiry%20regarding%20your%20botanical%20hair%20care%20products.`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs tracking-wider uppercase font-bold text-center block transition-all"
              >
                Open WhatsApp Concierge
              </a>
            </div>

            {/* Official Contact Details Box */}
            <div className="p-6 bg-forest-surface/70 border border-forest-light/30 space-y-5">
              <h3 className="text-sm uppercase tracking-[0.2em] font-semibold text-gold">
                Verified Brand Information
              </h3>

              <div className="space-y-4 text-xs font-light text-cream/80">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-cream/50">Telephone</span>
                    <a href={`tel:${siteSettings.phone.replace(/\s+/g, '')}`} className="text-cream hover:text-gold font-medium">
                      {siteSettings.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-cream/50">Official Email</span>
                    <a href={`mailto:${siteSettings.email}`} className="text-cream hover:text-gold font-medium">
                      {siteSettings.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Globe className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-cream/50">Official Website</span>
                    <a
                      href={siteSettings.website.startsWith('http') ? siteSettings.website : `https://${siteSettings.website}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-cream hover:text-gold font-medium"
                    >
                      {siteSettings.website}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <InstagramIcon className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-cream/50">Instagram</span>
                    <a
                      href={siteSettings.instagramUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-cream hover:text-gold font-medium"
                    >
                      @qalosnaturals
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-cream/50">Location</span>
                    <span className="text-cream">{siteSettings.location}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-forest-light/20 text-xs text-cream/60">
                <span className="block font-semibold text-gold text-[10px] uppercase tracking-wider mb-1">
                  Concierge Operating Hours:
                </span>
                <p>{siteSettings.hours}</p>
              </div>
            </div>
          </div>

        </div>

        {/* FAQ Accordion Section */}
        <div id="faq-section" className="pt-10 border-t border-forest-light/30 scroll-mt-24">
          <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
            <span className="text-[10px] font-bold text-gold tracking-widest uppercase block">
              Frequently Asked Questions
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif text-cream">
              Common Questions & Answers
            </h2>
          </div>

          <div className="max-w-3xl mx-auto space-y-3">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  key={faq.id}
                  className="bg-forest-surface/50 border border-forest-light/30 transition-all"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="w-full p-4 sm:p-5 text-left flex items-center justify-between text-xs sm:text-sm font-medium text-cream hover:text-gold transition-colors"
                  >
                    <span>{faq.question}</span>
                    {isOpen ? <ChevronUp className="w-4 h-4 text-gold" /> : <ChevronDown className="w-4 h-4 text-cream/50" />}
                  </button>
                  {isOpen && (
                    <div className="p-4 sm:p-5 pt-0 text-xs text-cream/75 font-light leading-relaxed border-t border-forest-light/20 animate-fadeIn">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
};
