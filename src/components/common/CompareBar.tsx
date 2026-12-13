import { Link, useLocation } from 'react-router-dom';
import { ArrowLeftRight, X } from 'lucide-react';
import { useCompare } from '../../contexts/CompareContext';

export default function CompareBar() {
  const { items, remove, clear } = useCompare();
  const location = useLocation();

  // The bar would sit on top of the compare page, the dashboard, and the
  // phone action bar on a car page.
  const hidden =
    items.length === 0 ||
    location.pathname.startsWith('/compare') ||
    location.pathname.startsWith('/dashboard') ||
    location.pathname.startsWith('/vehicle/');

  if (hidden) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[60] border-t border-line bg-brand-surface/95 px-4 py-3 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="hidden shrink-0 items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-subtle sm:flex">
            <ArrowLeftRight size={14} className="text-brand-primary" />
            Compare
          </span>
          <div className="flex min-w-0 items-center gap-2">
            {items.map(item => (
              <div
                key={item.id}
                className="group relative flex items-center gap-2 rounded-lg border border-line bg-surface-dark py-1 pl-1 pr-2"
              >
                {item.image ? (
                  <img src={item.image} alt="" className="h-8 w-11 rounded object-cover" loading="lazy" />
                ) : (
                  <div className="h-8 w-11 rounded bg-line" />
                )}
                <span className="max-w-[140px] truncate text-xs font-medium text-brand-ink">{item.name}</span>
                <button
                  onClick={() => remove(item.id)}
                  className="rounded p-0.5 text-brand-subtle transition-colors hover:text-brand-danger"
                  aria-label={`Remove ${item.name} from the comparison`}
                >
                  <X size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={clear}
            className="text-xs font-medium text-brand-subtle transition-colors hover:text-brand-ink"
          >
            Clear
          </button>
          <Link
            to={`/compare?ids=${items.map(item => item.id).join(',')}`}
            className="btn-premium-filled !px-4 !py-2 !text-xs"
          >
            Compare {items.length}
            <ArrowLeftRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
