import { useState, useEffect, FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Search, ArrowRight, ShoppingBag, User } from 'lucide-react';
import { NAVIGATION } from '../../constants';
import { useFavorites } from '../../contexts/FavoritesContext';
import { useAuth } from '../../contexts/AuthContext';
import FavoritesDrawer from './FavoritesDrawer';

export default function Navbar() {
  const { favorites } = useFavorites();
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isHome = location.pathname === '/';
  const transparent = isHome && !scrolled && !isOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setScrolled(window.scrollY > 16);
  }, [location.pathname]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/marketplace?q=${encodeURIComponent(searchQuery)}`);
      setIsSearchOpen(false);
      setSearchQuery('');
    }
  };

  const iconClass = transparent
    ? 'text-white/80 hover:text-white'
    : 'text-brand-silver hover:text-brand-white hover:bg-surface-dark';

  return (
    <nav
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        transparent ? 'bg-transparent' : 'bg-brand-matte shadow-md'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 md:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <img
            src="/images/logo-racing.png"
            alt="Triple Exceed"
            className={`h-7 sm:h-8 w-auto object-contain transition-transform duration-300 group-hover:scale-105 ${
              transparent ? 'brightness-0 invert' : 'brightness-0'
            }`}
          />
          <span
            className={`font-display text-lg sm:text-xl font-bold tracking-tight leading-none ${
              transparent ? 'text-white' : 'text-brand-white'
            }`}
          >
            Triple <span className={transparent ? 'text-white' : 'text-brand-gold'}>Exceed</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-6 xl:gap-8">
          {NAVIGATION.map((item) => {
            const active = location.pathname === item.href;
            return (
              <div key={item.name} className="relative">
                <Link
                  to={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`font-medium transition-colors ${
                    active
                      ? transparent
                        ? 'text-white'
                        : 'text-brand-white'
                      : transparent
                        ? 'text-white/80 hover:text-white'
                        : 'text-brand-silver hover:text-brand-white'
                  }`}
                >
                  {item.name}
                </Link>
                {active && (
                  <motion.span
                    layoutId="nav-underline"
                    className={`absolute -bottom-1.5 left-0 right-0 h-0.5 rounded-full ${
                      transparent ? 'bg-white' : 'bg-brand-gold'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="hidden lg:flex items-center gap-1.5">
          <button
            onClick={() => setIsSearchOpen(true)}
            className={`p-2.5 rounded-lg transition-colors ${iconClass}`}
            aria-label="Search"
          >
            <Search size={18} />
          </button>
          <button
            onClick={() => setIsFavoritesOpen(true)}
            className={`relative p-2.5 rounded-lg transition-colors ${iconClass}`}
            aria-label="Saved vehicles"
          >
            <ShoppingBag size={18} />
            {favorites.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-brand-gold text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {favorites.length}
              </span>
            )}
          </button>
          {user ? (
            user.role === 'client' && (
              <Link
                to="/dashboard"
                className={`hidden rounded-lg px-3 py-2 text-sm font-semibold transition-colors xl:inline-flex ${
                  transparent ? 'text-white hover:bg-white/10' : 'text-brand-white hover:bg-surface-dark'
                }`}
              >
                My account
              </Link>
            )
          ) : (
            <>
              <Link
                to="/client/login"
                className={`hidden rounded-lg px-3 py-2 text-sm font-semibold transition-colors xl:inline-flex ${
                  transparent ? 'text-white hover:bg-white/10' : 'text-brand-white hover:bg-surface-dark'
                }`}
              >
                Sign in
              </Link>
              <Link to="/client/signup" className="btn-premium ml-1.5 hidden !px-4 !py-2.5 xl:inline-flex">
                Create account
              </Link>
            </>
          )}
          {(!user || user.role === 'client') && (
            <Link
              to={user ? '/dashboard' : '/client/login'}
              className={`rounded-lg p-2.5 transition-colors xl:hidden ${iconClass}`}
              aria-label={user ? 'My account' : 'Sign in'}
              title={user ? 'My account' : 'Sign in'}
            >
              <User size={18} />
            </Link>
          )}
          <Link to="/marketplace" className="btn-premium-filled ml-1.5 !px-5 !py-2.5">
            Browse Fleet
          </Link>
        </div>

        {/* Mobile Actions */}
        <div className="flex lg:hidden items-center gap-1">
          <button
            onClick={() => setIsSearchOpen(true)}
            className={`p-2.5 rounded-lg transition-colors ${iconClass}`}
            aria-label="Search"
          >
            <Search size={20} />
          </button>
          <button
            onClick={() => setIsFavoritesOpen(true)}
            className={`relative p-2.5 rounded-lg transition-colors ${iconClass}`}
            aria-label="Saved vehicles"
          >
            <ShoppingBag size={20} />
            {favorites.length > 0 && (
              <span className="absolute top-0.5 right-0.5 bg-brand-gold text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {favorites.length}
              </span>
            )}
          </button>
          <button
            className={`p-2.5 rounded-lg transition-colors ${iconClass}`}
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Menu"
          >
            {isOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="lg:hidden absolute top-full inset-x-0 max-h-[calc(100vh-4rem)] overflow-y-auto bg-brand-matte border-t border-line shadow-md px-4 py-3 flex flex-col gap-1"
          >
            {NAVIGATION.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className="px-3 py-3 rounded-lg text-[15px] font-medium text-brand-silver hover:text-brand-white hover:bg-surface-dark transition-colors"
                onClick={() => setIsOpen(false)}
              >
                {item.name}
              </Link>
            ))}
            {user?.role === 'client' && (
              <Link
                to="/dashboard"
                className="btn-premium mt-2"
                onClick={() => setIsOpen(false)}
              >
                My account
              </Link>
            )}
            {!user && (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link
                  to="/client/login"
                  className="rounded-lg border border-line px-3 py-3 text-center text-sm font-semibold text-brand-white transition-colors hover:border-brand-gold"
                  onClick={() => setIsOpen(false)}
                >
                  Sign in
                </Link>
                <Link
                  to="/client/signup"
                  className="rounded-lg border border-line px-3 py-3 text-center text-sm font-semibold text-brand-white transition-colors hover:border-brand-gold"
                  onClick={() => setIsOpen(false)}
                >
                  Create account
                </Link>
              </div>
            )}
            <Link
              to="/marketplace"
              className="btn-premium-filled mt-1"
              onClick={() => setIsOpen(false)}
            >
              Browse Fleet
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search Overlay */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-brand-matte flex flex-col items-center justify-center p-6"
          >
            <button
              onClick={() => setIsSearchOpen(false)}
              className="absolute top-6 right-6 p-3 rounded-lg text-brand-silver hover:text-brand-white hover:bg-surface-dark transition-colors"
              aria-label="Close search"
            >
              <X size={26} />
            </button>

            <div className="w-full max-w-3xl space-y-10">
              <div className="space-y-3 text-center">
                <span className="eyebrow justify-center">Find your next car</span>
                <h2 className="font-display text-4xl md:text-5xl font-bold text-brand-white">
                  Search the fleet
                </h2>
              </div>

              <form onSubmit={handleSearch} className="relative">
                <input
                  autoFocus
                  type="text"
                  placeholder="Try a brand, model or spec..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl bg-surface-dark border border-line py-5 pl-6 pr-16 text-lg md:text-xl text-brand-white focus:outline-none focus:border-brand-gold transition-colors placeholder:text-brand-silver"
                />
                <button
                  type="submit"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-3 rounded-lg bg-brand-gold text-white hover:bg-brand-gold-light transition-colors"
                  aria-label="Search"
                >
                  <ArrowRight size={20} />
                </button>
              </form>

              <div className="flex flex-wrap justify-center gap-2.5">
                {['Tesla', 'BYD', 'Porsche', 'Toyota', 'Mercedes', 'Range Rover'].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => {
                      navigate(`/marketplace?q=${tag}`);
                      setIsSearchOpen(false);
                    }}
                    className="chip hover:border-brand-gold hover:text-brand-gold transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <FavoritesDrawer isOpen={isFavoritesOpen} onClose={() => setIsFavoritesOpen(false)} />
    </nav>
  );
}
