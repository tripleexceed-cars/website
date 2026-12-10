import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, CheckCircle, Send } from 'lucide-react';
import { supabaseService } from '../lib/supabaseService';
import PageHero from '../components/common/PageHero';

export default function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+233');
  const [phone, setPhone] = useState('');
  const [inquiryType, setInquiryType] = useState('General sourcing');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !phone || !message) {
      alert('Please fill in all the fields so we can get back to you.');
      return;
    }
    setLoading(true);
    try {
      const fullPhone = `${countryCode} ${phone}`;
      await supabaseService.createInquiry({ name, email, phone: fullPhone, inquiryType, message });
      setSubmitted(true);
    } catch (err) {
      alert('Something went wrong sending your message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const contactItems = [
    { icon: <Mail size={20} />, label: 'Email us', value: 'tripleexceed@gmail.com' },
    { icon: <Phone size={20} />, label: 'Call us', value: '+233 243 145 384\n+233 546 422 998\n+233 547 586 943' },
    { icon: <MapPin size={20} />, label: 'Visit us', value: 'Tema Community 25, Accra, Ghana' },
  ];

  return (
    <div className="pb-24 bg-brand-black min-h-screen">
      <PageHero
        eyebrow="Get in touch"
        crumb="Contact"
        title="Let’s find your next car."
        subtitle="Tell us what you’re looking for and we’ll get back to you quickly, usually the same day."
        bgImage="https://images.unsplash.com/photo-1552519507-da3b1414fced?auto=format&fit=crop&w=1600"
      />

      <div className="max-w-6xl mx-auto px-6 md:px-8 pt-14 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
        <div className="space-y-10">
          <div className="space-y-4">
            <h2 className="text-2xl md:text-3xl font-bold text-brand-white">Talk to a real person</h2>
            <p className="text-brand-silver leading-relaxed max-w-md">
              Call, email or visit us. We are happy to answer questions before you commit.
            </p>
          </div>

          <div className="space-y-4">
            {contactItems.map((item) => (
              <div key={item.label} className="flex items-start gap-4 rounded-2xl border border-line bg-brand-matte p-5">
                <div className="w-11 h-11 rounded-xl bg-gold-tint flex items-center justify-center text-brand-gold flex-shrink-0">
                  {item.icon}
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-brand-silver font-semibold">{item.label}</p>
                  <p className="text-brand-white whitespace-pre-line mt-1 text-sm leading-relaxed">{item.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {submitted ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-brand-gold bg-brand-matte p-12 text-center flex flex-col items-center justify-center gap-5"
          >
            <div className="w-16 h-16 rounded-2xl bg-green-tint border border-green-500 flex items-center justify-center text-green-700">
              <CheckCircle size={32} />
            </div>
            <h3 className="font-display text-2xl font-semibold text-brand-white">Message sent</h3>
            <p className="text-sm text-brand-silver max-w-sm leading-relaxed">
              Thanks for reaching out. One of our team will call or email you shortly to talk through the details.
            </p>
            <button
              onClick={() => { setSubmitted(false); setName(''); setEmail(''); setPhone(''); setMessage(''); }}
              className="btn-premium mt-2"
            >
              Send another message
            </button>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="rounded-2xl border border-line bg-brand-matte p-7 md:p-8 space-y-5">
            <div className="space-y-1.5">
              <label className="text-[11px] uppercase tracking-wider text-brand-silver font-semibold">Full name</label>
              <input type="text" required value={name} onChange={e => setName(e.target.value)} className="input-soft" placeholder="Your name" />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] uppercase tracking-wider text-brand-silver font-semibold">Email</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="input-soft" placeholder="you@example.com" />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] uppercase tracking-wider text-brand-silver font-semibold">Phone</label>
              <div className="flex gap-2.5">
                <select
                  value={countryCode}
                  onChange={e => setCountryCode(e.target.value)}
                  className="input-soft !w-32 !px-3"
                >
                  <option value="+233">+233 (GH)</option>
                  <option value="+1">+1 (US/CA)</option>
                  <option value="+44">+44 (UK)</option>
                  <option value="+49">+49 (DE)</option>
                  <option value="+971">+971 (UAE)</option>
                  <option value="+234">+234 (NG)</option>
                  <option value="+27">+27 (ZA)</option>
                </select>
                <input type="tel" required value={phone} onChange={e => setPhone(e.target.value)} className="input-soft flex-1" placeholder="24 458 1923" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] uppercase tracking-wider text-brand-silver font-semibold">What’s this about?</label>
              <select
                value={inquiryType}
                onChange={e => setInquiryType(e.target.value)}
                className="input-soft"
              >
                <option value="General sourcing">General sourcing</option>
                <option value="Logistics inquiry">Logistics inquiry</option>
                <option value="VIP fleet consultation">VIP fleet consultation</option>
                <option value="Armored & bespoke builds">Armored & bespoke builds</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] uppercase tracking-wider text-brand-silver font-semibold">Message</label>
              <textarea
                rows={4} required value={message} onChange={e => setMessage(e.target.value)}
                className="input-soft resize-none"
                placeholder="Tell us the make, model and year you have in mind…"
              />
            </div>

            <button type="submit" disabled={loading} className="btn-premium-filled w-full">
              <Send size={16} />
              {loading ? 'Sending…' : 'Send message'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
