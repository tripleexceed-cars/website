import { useEffect, useState, FormEvent } from 'react';
import { Star, X, MessageSquarePlus, Send } from 'lucide-react';
import { supabaseService } from '../../lib/supabaseService';

interface Testimonial {
  id: string;
  name: string;
  location?: string;
  rating?: number;
  quote: string;
  createdAt?: string;
}

const initials = (name?: string) => {
  const parts = (name || '?').trim().split(/\s+/).filter(Boolean).slice(0, 2);
  return parts.map(p => p[0]).join('').toUpperCase() || '?';
};

export default function Testimonials() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({ name: '', location: '', quote: '' });
  const [rating, setRating] = useState(5);
  const [hovered, setHovered] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const data = await supabaseService.getTestimonials();
        setItems(data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const closeModal = () => setIsOpen(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.quote.trim()) return;
    setSubmitting(true);
    try {
      const created = await supabaseService.createTestimonial({
        name: form.name.trim(),
        location: form.location.trim(),
        rating,
        quote: form.quote.trim()
      });
      setItems(prev => [created, ...prev]);
      setForm({ name: '', location: '', quote: '' });
      setRating(5);
      setHovered(0);
      setIsOpen(false);
      setNotice('Thank you — your feedback is now live.');
      window.setTimeout(() => setNotice(''), 5000);
    } catch (err) {
      alert('Could not submit your feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderCard = (testimonial: Testimonial, key: string) => (
    <article
      key={key}
      className="flex w-[300px] shrink-0 flex-col rounded-xl border border-line bg-brand-surface p-6 sm:w-[360px]"
    >
      <div className="flex gap-1">
        {Array.from({ length: 5 }).map((_, index) => (
          <Star
            key={index}
            size={15}
            className={index < (testimonial.rating || 5) ? 'fill-brand-primary text-brand-primary' : 'text-line-strong'}
          />
        ))}
      </div>
      <p className="mt-4 flex-1 text-sm leading-relaxed text-brand-subtle">"{testimonial.quote}"</p>
      <div className="mt-5 flex items-center gap-3 border-t border-line pt-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-tint text-xs font-bold text-brand-primary">
          {initials(testimonial.name)}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-brand-ink">{testimonial.name}</p>
          <p className="truncate text-xs text-brand-subtle">{testimonial.location || 'Ghana'}</p>
        </div>
      </div>
    </article>
  );

  return (
    <section className="overflow-hidden py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-6 md:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-4xl font-bold text-brand-ink md:text-5xl">What our clients say</h2>
            <p className="text-lg text-brand-subtle">
              Real feedback from buyers who trusted us with their next car.
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 md:items-end">
            <button onClick={() => setIsOpen(true)} className="btn-premium-filled">
              <MessageSquarePlus size={16} />
              Leave feedback
            </button>
            {notice && <p className="text-xs font-medium text-emerald-600">{notice}</p>}
          </div>
        </div>
      </div>

      <div className="mt-10">
        {loading ? (
          <div className="mx-auto flex max-w-7xl gap-6 overflow-hidden px-6 md:px-8">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="h-52 w-[300px] shrink-0 animate-pulse rounded-xl border border-line bg-brand-surface sm:w-[360px]" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="mx-auto max-w-7xl px-6 md:px-8">
            <div className="card-soft p-10 text-center">
              <p className="font-semibold text-brand-ink">No feedback yet</p>
              <p className="mt-1 text-sm text-brand-subtle">Be the first to share your experience with Triple Exceed.</p>
              <button onClick={() => setIsOpen(true)} className="btn-premium mt-5">
                <MessageSquarePlus size={16} />
                Write the first review
              </button>
            </div>
          </div>
        ) : (
          <div className="group relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-brand-bg to-transparent md:w-20" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-brand-bg to-transparent md:w-20" />
            <div
              className="flex w-max animate-marquee group-hover:[animation-play-state:paused]"
              style={{ animationDuration: `${Math.max(36, items.length * 7)}s` }}
            >
              {[0, 1].map(copy => (
                <div key={copy} className="flex shrink-0 gap-6 pr-6" aria-hidden={copy === 1}>
                  {items.map(testimonial => renderCard(testimonial, `${testimonial.id}-${copy}`))}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-brand-dark/60 backdrop-blur-sm" onClick={closeModal} />
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-line bg-brand-surface p-6 shadow-xl sm:p-8">
            <button
              onClick={closeModal}
              className="absolute right-4 top-4 rounded-lg p-2 text-brand-subtle transition-colors hover:bg-surface-dark hover:text-brand-ink"
              aria-label="Close feedback form"
            >
              <X size={18} />
            </button>

            <div className="mb-6 space-y-1.5 pr-8">
              <span className="eyebrow">Feedback</span>
              <h3 className="text-2xl font-bold text-brand-ink">Share your experience</h3>
              <p className="text-sm text-brand-subtle">
                Your review will appear on this page for other visitors to read.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-brand-ink">Your name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Kwame A."
                  className="input-soft"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-brand-ink">City / location <span className="font-normal text-brand-subtle">(optional)</span></label>
                <input
                  type="text"
                  value={form.location}
                  onChange={e => setForm({ ...form, location: e.target.value })}
                  placeholder="e.g. Accra"
                  className="input-soft"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-brand-ink">Your rating</label>
                <div className="flex items-center gap-1" onMouseLeave={() => setHovered(0)}>
                  {[1, 2, 3, 4, 5].map(value => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      onMouseEnter={() => setHovered(value)}
                      className="p-0.5"
                      aria-label={`${value} star${value > 1 ? 's' : ''}`}
                      aria-pressed={rating === value}
                    >
                      <Star
                        size={26}
                        className={(hovered || rating) >= value ? 'fill-brand-primary text-brand-primary' : 'text-line-strong'}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-brand-ink">Your feedback</label>
                <textarea
                  required
                  rows={4}
                  value={form.quote}
                  onChange={e => setForm({ ...form, quote: e.target.value })}
                  placeholder="Tell us about your experience with sourcing, shipping, and handover."
                  className="input-soft resize-none"
                />
              </div>

              <button type="submit" disabled={submitting} className="btn-premium-filled w-full">
                <Send size={16} />
                {submitting ? 'Submitting…' : 'Submit feedback'}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
