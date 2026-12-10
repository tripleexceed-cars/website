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
  bgImage?: string;
}

export default function PageHero({ eyebrow, title, subtitle, crumb, children, padding = 'normal', bgImage }: PageHeroProps) {
  const paddingClasses = padding === 'compact' ? 'pt-20 pb-8 md:pt-24 md:pb-10' : 'pt-32 pb-14 md:pt-36 md:pb-16';
  const hasBgImage = !!bgImage;
  const baseClass = 'border-b border-line';
  const sectionClass = hasBgImage
    ? `${baseClass} bg-black/55 ${paddingClasses}`
    : `bg-gold-tint ${baseClass} ${paddingClasses}`;
  const sectionStyle = hasBgImage
    ? {
        backgroundImage: `url(${bgImage})`,
        filter: 'blur(8px)',
      }
    : undefined;
  return (
    <section className={sectionClass} style={sectionStyle}>
      <div className="max-w-7xl mx-auto px-6 md:px-8 text-center">
        {crumb && (
          <nav className="flex items-center justify-center gap-1.5 text-xs text-brand-silver mb-5">
            <Link to="/" className="hover:text-brand-gold transition-colors">Home</Link>
            <ChevronRight size={12} />
            <span className="text-brand-white font-medium">{crumb}</span>
          </nav>
        )}
        {eyebrow && <span className="eyebrow justify-center">{eyebrow}</span>}
        <h1 className="mt-3 font-display text-4xl md:text-5xl font-semibold text-brand-white text-balance">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 text-brand-silver max-w-2xl mx-auto leading-relaxed">{subtitle}</p>
        )}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}
