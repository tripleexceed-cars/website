import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface PageHeroProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  crumb?: string;
  children?: ReactNode;
  padding?: 'normal' | 'compact';
}

export default function PageHero({ eyebrow, title, subtitle, crumb, children, padding = 'normal' }: PageHeroProps) {
  const paddingClasses = padding === 'compact' ? 'pt-20 pb-8 md:pt-24 md:pb-10' : 'pt-32 pb-14 md:pt-36 md:pb-16';
  return (
    <section className={`bg-primary-tint border-b border-line ${paddingClasses}`}>
      <div className="max-w-7xl mx-auto px-6 md:px-8 text-center">
        {crumb && (
          <nav className="flex items-center justify-center gap-1.5 text-xs text-brand-subtle mb-5">
            <Link to="/" className="hover:text-brand-primary transition-colors">Home</Link>
            <ChevronRight size={12} />
            <span className="text-brand-ink font-medium">{crumb}</span>
          </nav>
        )}
        {eyebrow && <span className="eyebrow justify-center">{eyebrow}</span>}
        <h1 className="mt-3 font-display text-4xl md:text-5xl font-semibold text-brand-ink text-balance">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 text-brand-subtle max-w-2xl mx-auto leading-relaxed">{subtitle}</p>
        )}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}
