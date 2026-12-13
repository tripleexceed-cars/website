import { useNavigate } from 'react-router-dom';

const BRANDS = [
  { name: 'Toyota', slug: 'toyota' },
  { name: 'Honda', slug: 'honda' },
  { name: 'BMW', slug: 'bmw' },
  { name: 'Audi', slug: 'audi' },
  { name: 'Tesla', slug: 'tesla' },
  { name: 'Hyundai', slug: 'hyundai' },
  { name: 'Nissan', slug: 'nissan' },
  { name: 'Kia', slug: 'kia' },
  { name: 'Ford', slug: 'ford' },
  { name: 'Volkswagen', slug: 'volkswagen' },
  { name: 'Porsche', slug: 'porsche' },
  { name: 'Mazda', slug: 'mazda' },
];

export default function BrandStrip() {
  const navigate = useNavigate();

  return (
    <section className="py-12 md:py-16 border-b border-line">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-brand-ink">Shop by brand</h2>
            <p className="text-brand-subtle text-sm mt-1">Popular makes we source and ship every week.</p>
          </div>
          <button
            onClick={() => navigate('/marketplace')}
            className="text-sm font-semibold text-brand-primary hover:text-brand-primary-strong transition-colors"
          >
            View all cars
          </button>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {BRANDS.map((brand) => (
            <button
              key={brand.slug}
              onClick={() => navigate(`/marketplace?q=${brand.name}`)}
              className="group flex flex-col items-center justify-center gap-2 rounded-xl border border-line bg-brand-surface px-3 py-5 hover:border-brand-primary transition-colors"
            >
              <img
                src={`https://cdn.simpleicons.org/${brand.slug}`}
                alt={brand.name}
                loading="lazy"
                className="h-8 w-8 object-contain grayscale group-hover:grayscale-0 transition-[filter] duration-300"
              />
              <span className="text-[11px] font-medium text-brand-subtle group-hover:text-brand-ink transition-colors">
                {brand.name}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
