import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE_URL = 'https://tripleexceed.com';

// One title and description per public page, so search results and link
// previews describe the page a visitor opens.
const META: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Triple Exceed | Cars, sourced well and delivered to Ghana',
    description:
      'Quality vehicles sourced from the USA and China, inspected, shipped and cleared to your door in Ghana.',
  },
  '/marketplace': {
    title: 'The fleet | Triple Exceed',
    description:
      'Browse inspected cars ready to ship to Ghana. Filter by brand, source, condition and price.',
  },
  '/services': {
    title: 'Services | Triple Exceed',
    description:
      'Sourcing, inspection, shipping, clearing and delivery. Choose one step or let us handle the whole journey.',
  },
  '/how-it-works': {
    title: 'How it works | Triple Exceed',
    description:
      'From your first message to the keys in your hand: the clear steps we follow on every order.',
  },
  '/about': {
    title: 'About us | Triple Exceed',
    description:
      'We are a Ghana based vehicle sourcing and import company. Meet the team and how we work.',
  },
  '/faq': {
    title: 'Frequently asked questions | Triple Exceed',
    description:
      'Answers about shipping times, duty, payment, inspection and what happens after the car lands.',
  },
  '/contact': {
    title: 'Contact us | Triple Exceed',
    description:
      'Call, email or visit us in Tema Community 25. Tell us the car you want and we will reply the same day.',
  },
  '/track': {
    title: 'Track your shipment | Triple Exceed',
    description:
      'Enter your tracking ID to see where your car is right now, from the port of origin to delivery.',
  },
  '/privacy': {
    title: 'Privacy policy | Triple Exceed',
    description: 'How we collect, use and protect the information you share with us.',
  },
  '/terms': {
    title: 'Terms of service | Triple Exceed',
    description: 'The terms that apply when you buy a car or use a service from Triple Exceed.',
  },
  '/cookies': {
    title: 'Cookie policy | Triple Exceed',
    description: 'How this website uses cookies and how you can control them.',
  },
};

export default function RouteMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    // Detail pages and the dashboard set their own titles.
    if (pathname.startsWith('/vehicle/') || pathname.startsWith('/dashboard')) return;

    const key = pathname.replace(/\/+$/, '') || '/';
    const meta = META[key];
    if (!meta) return;

    document.title = meta.title;

    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute('content', meta.description);

    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', `${SITE_URL}${key === '/' ? '' : key}`);
  }, [pathname]);

  return null;
}
