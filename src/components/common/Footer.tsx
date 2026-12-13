import { useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Phone, Mail, MapPin, MessageCircle, ArrowUpRight, X, Send,
} from 'lucide-react';
import { SITE_NAME, NAVIGATION } from '../../constants';
import { supabaseService } from '../../lib/supabaseService';

export default function Footer() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState('');
  const [formData, setFormData] = useState({ name: '', email: '', details: '' });
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [subscribeNote, setSubscribeNote] = useState('');
  const [subscribeError, setSubscribeError] = useState('');
  const [savingSubscribe, setSavingSubscribe] = useState(false);

  const openServiceModal = (service: string) => {
    setSelectedService(service);
    setIsModalOpen(true);
  };

  const handleWhatsAppInquiry = async (e: FormEvent) => {
    e.preventDefault();
    const message = `*Website Inquiry*%0A%0A*Name:* ${formData.name}%0A*Email:* ${formData.email}%0A*Service:* ${selectedService}%0A*Details:* ${formData.details}`;

    // Keep a copy in the database so the message is never lost.
    try {
      await supabaseService.createInquiry({
        name: formData.name,
        email: formData.email,
        phone: '',
        inquiryType: selectedService || 'General Inquiry',
        message: formData.details,
      });
    } catch (_) {}

    window.open(`https://wa.me/233243145384?text=${message}`, '_blank');
    setIsModalOpen(false);
  };

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!value) return;

    setSavingSubscribe(true);
    setSubscribeError('');
    setSubscribeNote('');
    try {
      const result = await supabaseService.subscribeNewsletter(value, 'footer');
      setSubscribed(true);
      setSubscribeNote(
        result.alreadyThere
          ? 'You are already on the list. Thank you.'
          : 'You are on the list. Thank you.'
      );
      setEmail('');
    } catch (err: any) {
      setSubscribed(false);
      setSubscribeError(err?.message || 'Could not save your email. Please try again.');
    } finally {
      setSavingSubscribe(false);
    }
  };

  return (
    <footer className="bg-brand-dark text-white">
      <div className="max-w-7xl mx-auto px-6 pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5 group">
              <img
                src="/images/logo-racing.png"
                alt="Triple Exceed"
                className="h-8 w-auto object-contain brightness-0 invert transition-transform duration-300 group-hover:scale-105"
              />
              <span className="font-display text-xl font-bold tracking-tight leading-none text-white">
                Triple <span className="text-brand-primary-soft">Exceed</span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-brand-dark-muted max-w-xs">
              Quality vehicles sourced from trusted markets and delivered across Ghana with
              genuine care, end to end.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-bold mb-4">Quick links</h4>
            <ul className="space-y-3">
              {NAVIGATION.map((item) => (
                <li key={item.name}>
                  <Link
                    to={item.href}
                    className="text-sm text-brand-dark-muted hover:text-white transition-colors"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-bold mb-4">Contact</h4>
            <ul className="space-y-4 text-sm text-brand-dark-muted">
              <li className="flex items-start gap-3">
                <MapPin size={17} className="text-brand-primary-soft mt-0.5 flex-shrink-0" />
                <span>Tema Community 25,<br />Accra, Ghana</span>
              </li>
              <li className="flex items-start gap-3">
                <Phone size={17} className="text-brand-primary-soft mt-0.5 flex-shrink-0" />
                <div className="flex flex-col gap-1">
                  <a href="tel:0243145384" className="hover:text-white transition-colors">0243145384</a>
                </div>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={17} className="text-brand-primary-soft flex-shrink-0" />
                <span>tripleexceed@gmail.com</span>
              </li>
            </ul>
          </div>

          {/* Newsletter + CTA */}
          <div>
            <h4 className="font-bold mb-4">Stay in touch</h4>
            <p className="text-sm text-brand-dark-muted mb-4">
              New arrivals and honest advice, no spam.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email"
                className="min-w-0 flex-1 rounded-lg bg-brand-dark-soft border border-brand-dark-line px-3 py-2.5 text-sm text-white placeholder:text-brand-dark-muted focus:outline-none focus:border-blue-400"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                disabled={savingSubscribe}
                className="p-2.5 rounded-lg bg-brand-primary text-white hover:bg-brand-primary-strong transition-colors disabled:opacity-60"
              >
                <Send size={16} />
              </button>
            </form>
            {subscribed && (
              <p className="mt-2 text-xs text-brand-primary-soft">{subscribeNote || 'You are on the list. Thank you.'}</p>
            )}
            {subscribeError && (
              <p className="mt-2 text-xs text-red-300">{subscribeError}</p>
            )}
            <button
              onClick={() => openServiceModal('General Inquiry')}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-brand-dark-line px-4 py-2.5 text-sm font-semibold text-white hover:border-blue-400 transition-colors group"
            >
              Request a consultation
              <ArrowUpRight size={15} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </button>
            <a
              href="https://wa.me/233243145384"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 text-[12px] font-semibold text-green-400 hover:text-green-300 transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              Live support on WhatsApp
            </a>
          </div>
        </div>

        <div className="pt-8 border-t border-brand-dark-line flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-brand-dark-muted">
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            <Link to="/privacy" className="hover:text-white transition-colors">Privacy</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Terms</Link>
            <Link to="/cookies" className="hover:text-white transition-colors">Cookies</Link>
          </div>
          <div className="flex flex-col items-center gap-1 md:items-end">
            <p className="text-center md:text-right">
              © 2026 {SITE_NAME}. All rights reserved.
            </p>
            <a
              href="https://zerivontech.com"
              target="_blank"
              rel="noopener noreferrer"
              className="group text-[11px] text-brand-dark-muted transition-colors hover:text-gray-300"
            >
              Developed by <span className="font-semibold text-gray-300 transition-colors group-hover:text-white">Zerivon Tech</span>
            </a>
          </div>
        </div>
      </div>

      {/* Consultation Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-brand-dark" onClick={() => setIsModalOpen(false)} />
          <div className="relative w-full max-w-lg rounded-2xl border border-line bg-brand-surface p-8 md:p-10 animate-fade-in">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-lg text-brand-subtle hover:text-brand-ink hover:bg-surface-dark transition-colors"
              aria-label="Close"
            >
              <X size={20} />
            </button>
            <div className="space-y-2 mb-7">
              <span className="eyebrow">Consultation</span>
              <h3 className="font-display text-2xl font-bold text-brand-ink">{selectedService}</h3>
            </div>
            <form className="space-y-4" onSubmit={handleWhatsAppInquiry}>
              <div className="space-y-1.5">
                <label className="text-[11px] uppercase tracking-wider text-brand-subtle font-semibold">Full name</label>
                <input
                  type="text" required placeholder="Your name"
                  className="input-soft"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] uppercase tracking-wider text-brand-subtle font-semibold">Email</label>
                <input
                  type="email" required placeholder="you@example.com"
                  className="input-soft"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] uppercase tracking-wider text-brand-subtle font-semibold">How can we help?</label>
                <textarea
                  rows={4} placeholder="Tell us what you are looking for"
                  className="input-soft resize-none"
                  value={formData.details}
                  onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                />
              </div>
              <button type="submit" className="btn-premium-filled w-full">
                <MessageCircle size={17} />
                Send via WhatsApp
              </button>
            </form>
          </div>
        </div>
      )}
    </footer>
  );
}
