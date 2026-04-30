/*
|-----------------------------------------
| setting up Page for the App
| @author: Toufiquer Rahman<toufiquer.0@gmail.com>
| @copyright: Amar Cart, April, 2026
|-----------------------------------------
*/

'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ShoppingCart,
  Heart,
  Star,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Shield,
  Truck,
  RotateCcw,
  Headphones,
  Zap,
  Award,
  TrendingUp,
  Tag,
  Package,
  Watch,
  Shirt,
  Cpu,
  Sparkles,
  Loader2,
  AlertCircle,
} from 'lucide-react';

import { useGetProductsQuery } from '@/redux/features/products/productsSlice';
import { useAppStore, Product } from '@/app/cart/store';

// ─── static display data ─────────────────────────────────────────────────────

const FALLBACK_PRODUCTS: Product[] = [
  {
    _id: 'fb-1',
    name: 'Pro Wireless Watch',
    description: 'Premium smartwatch with health tracking and 7-day battery life.',
    price: 4800,
    discountPrice: 3200,
    mediaIds: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80'],
    category: 'Watches',
  },
  {
    _id: 'fb-2',
    name: 'Urban Style Jacket',
    description: 'Water-resistant urban jacket with modern slim-fit silhouette.',
    price: 3500,
    discountPrice: 2100,
    mediaIds: ['https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400&q=80'],
    category: 'Clothing',
  },
  {
    _id: 'fb-3',
    name: 'Pro Noise Headphones',
    description: 'Active noise cancellation with 30-hour playtime.',
    price: 6200,
    discountPrice: 4900,
    mediaIds: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80'],
    category: 'Electronics',
  },
  {
    _id: 'fb-4',
    name: 'Digital Art Course',
    description: 'Comprehensive digital art course for all skill levels.',
    price: 1800,
    discountPrice: null,
    mediaIds: ['https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=400&q=80'],
    category: 'Digital',
  },
  {
    _id: 'fb-5',
    name: 'Smart Fitness Band',
    description: 'Track your health and fitness goals with precision.',
    price: 2900,
    discountPrice: 1800,
    mediaIds: ['https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=400&q=80'],
    category: 'Electronics',
  },
  {
    _id: 'fb-6',
    name: 'Premium Sneakers',
    description: 'Stylish and comfortable sneakers for every occasion.',
    price: 5500,
    discountPrice: 3800,
    mediaIds: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80'],
    category: 'Clothing',
  },
  {
    _id: 'fb-7',
    name: 'Mechanical Keyboard',
    description: 'Tactile RGB mechanical keyboard with hot-swap switches.',
    price: 7200,
    discountPrice: 5400,
    mediaIds: ['https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&q=80'],
    category: 'Electronics',
  },
  {
    _id: 'fb-8',
    name: 'Luxury Perfume Set',
    description: 'Premium fragrance collection with long-lasting scent.',
    price: 4200,
    discountPrice: null,
    mediaIds: ['https://images.unsplash.com/photo-1541643600914-78b084683702?w=400&q=80'],
    category: 'Lifestyle',
  },
];

const BADGE_MAP: Record<string, string> = {
  'fb-1': 'Best Seller',
  'fb-2': 'New',
  'fb-3': 'Hot',
  'fb-5': 'Sale',
  'fb-6': 'Trending',
  'fb-7': 'Top Pick',
};

const RATING_MAP: Record<string, { rating: number; reviews: number }> = {
  'fb-1': { rating: 4.8, reviews: 312 },
  'fb-2': { rating: 4.6, reviews: 189 },
  'fb-3': { rating: 4.9, reviews: 456 },
  'fb-4': { rating: 4.7, reviews: 234 },
  'fb-5': { rating: 4.5, reviews: 178 },
  'fb-6': { rating: 4.8, reviews: 367 },
  'fb-7': { rating: 4.7, reviews: 289 },
  'fb-8': { rating: 4.6, reviews: 143 },
};

const categories = [
  { name: 'Electronics', icon: Cpu, color: 'text-blue-500', bg: 'bg-blue-50', iconBg: 'bg-blue-100', count: 320 },
  { name: 'Watches', icon: Watch, color: 'text-violet-500', bg: 'bg-violet-50', iconBg: 'bg-violet-100', count: 145 },
  { name: 'Clothing', icon: Shirt, color: 'text-pink-500', bg: 'bg-pink-50', iconBg: 'bg-pink-100', count: 280 },
  { name: 'Digital', icon: Zap, color: 'text-amber-500', bg: 'bg-amber-50', iconBg: 'bg-amber-100', count: 95 },
  { name: 'Lifestyle', icon: Sparkles, color: 'text-emerald-500', bg: 'bg-emerald-50', iconBg: 'bg-emerald-100', count: 210 },
  { name: 'Accessories', icon: Package, color: 'text-red-500', bg: 'bg-red-50', iconBg: 'bg-red-100', count: 160 },
];

const testimonials = [
  {
    name: 'Rafiq Ahmed',
    city: 'Dhaka',
    rating: 5,
    text: 'Absolutely love Amar Cart! Got my smartwatch delivered in 2 days. Quality is top-notch and the prices are unbeatable.',
    avatar: 'RA',
  },
  {
    name: 'Nusrat Jahan',
    city: 'Chittagong',
    rating: 5,
    text: 'Best online shopping experience in Bangladesh. The return policy is hassle-free and customer support is amazing.',
    avatar: 'NJ',
  },
  {
    name: 'Karim Hossain',
    city: 'Sylhet',
    rating: 5,
    text: 'Ordered digital course and physical items together. Both delivered perfectly. Will definitely shop again!',
    avatar: 'KH',
  },
  {
    name: 'Fatema Begum',
    city: 'Rajshahi',
    rating: 4,
    text: 'Huge collection of products. Found everything I needed. Fast delivery and great packaging. Highly recommended!',
    avatar: 'FB',
  },
];

const heroSlides = [
  {
    title: 'Summer Collection',
    subtitle: '2025 is Here',
    desc: 'Discover 1000+ premium products across fashion, tech, and lifestyle.',
    cta: 'Shop Now',
    badge: 'New Arrivals',
    gradient: 'from-[#0D1B2A] via-[#1D3557] to-[#E63946]',
    accentColor: 'text-[#F4A261]',
  },
  {
    title: 'Tech Deals',
    subtitle: 'Up to 60% Off',
    desc: 'Latest electronics, gadgets, and smart devices at incredible prices.',
    cta: 'Explore Deals',
    badge: 'Limited Time',
    gradient: 'from-[#1a0533] via-[#3B0764] to-[#7C3AED]',
    accentColor: 'text-amber-400',
  },
  {
    title: 'Style Up',
    subtitle: 'Fashion Forward',
    desc: 'Trending clothing, shoes, and accessories for every occasion.',
    cta: 'View Collection',
    badge: 'Trending Now',
    gradient: 'from-[#0c2340] via-[#164e63] to-[#0891B2]',
    accentColor: 'text-emerald-400',
  },
];

// ─── hooks ────────────────────────────────────────────────────────────────────

function useInView(ref: React.RefObject<HTMLDivElement | null>, threshold = 0.1) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setInView(true);
      },
      { threshold },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, threshold]);
  return inView;
}

// ─── ui helpers ───────────────────────────────────────────────────────────────

function AnimatedSection({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? 'translateY(0)' : 'translateY(40px)',
        transition: `opacity 0.7s ease ${delay}s, transform 0.7s ease ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star key={i} size={12} className={i <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'fill-none text-gray-300'} />
      ))}
    </div>
  );
}

function getBadgeClass(badge: string): string {
  if (badge === 'Sale' || badge === 'Hot') return 'bg-[#E63946]';
  if (badge === 'New') return 'bg-emerald-500';
  if (badge === 'Trending') return 'bg-violet-500';
  return 'bg-[#1D3557]';
}

function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm h-full flex flex-col animate-pulse">
      <div className="aspect-square bg-slate-200" />
      <div className="p-4 flex-1 flex flex-col gap-3">
        <div className="h-3 bg-slate-200 rounded w-1/3" />
        <div className="h-4 bg-slate-200 rounded w-3/4" />
        <div className="h-3 bg-slate-200 rounded w-1/2" />
        <div className="flex items-center justify-between mt-auto">
          <div className="h-6 bg-slate-200 rounded w-1/3" />
          <div className="w-11 h-11 bg-slate-200 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

// ─── product card ─────────────────────────────────────────────────────────────

interface ProductCardProps {
  product: Product;
  index: number;
  badge?: string;
  rating?: number;
  reviews?: number;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  isInWishlist: boolean;
}

function ProductCard({ product, index, badge, rating = 4.5, reviews = 0, onAddToCart, onToggleWishlist, isInWishlist }: ProductCardProps) {
  const [added, setAdded] = useState(false);
  const effectivePrice = product.discountPrice ?? product.price;
  const discount = product.discountPrice ? Math.round(((product.price - product.discountPrice) / product.price) * 100) : null;
  const imgSrc = product.mediaIds?.[0] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80';

  function handleAdd() {
    onAddToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <AnimatedSection delay={index * 0.07} className="h-full">
      <div className="group bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-[0_20px_40px_rgba(230,57,70,0.15)] hover:-translate-y-1.5 transition-all duration-300 cursor-pointer h-full flex flex-col">
        {/* Image */}
        <div className="relative aspect-square overflow-hidden bg-slate-50">
          <Image
            src={imgSrc}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {badge && (
            <span className={`absolute top-3 left-3 ${getBadgeClass(badge)} text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide`}>
              {badge}
            </span>
          )}
          {discount !== null && (
            <span className={`absolute ${badge ? 'top-10' : 'top-3'} left-3 bg-amber-100 text-amber-800 text-[10px] font-bold px-2.5 py-1 rounded-full`}>
              -{discount}%
            </span>
          )}
          <button
            onClick={() => onToggleWishlist(product)}
            className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full w-9 h-9 flex items-center justify-center shadow-md hover:scale-110 transition-transform duration-200 border-none"
          >
            <Heart size={16} className={isInWishlist ? 'fill-[#E63946] text-[#E63946]' : 'fill-none text-slate-500'} />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 flex-1 flex flex-col">
          <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide mb-1.5">{product.category ?? 'Product'}</span>
          <h3 className="text-[15px] font-bold text-[#0D1B2A] mb-2 leading-snug line-clamp-2">{product.name}</h3>
          <div className="flex items-center gap-1.5 mb-3">
            <StarRating rating={rating} />
            {reviews > 0 && <span className="text-[11px] text-slate-400">({reviews})</span>}
          </div>
          <div className="flex items-center justify-between mt-auto">
            <div>
              {product.discountPrice ? (
                <>
                  <span className="text-[11px] text-slate-400 line-through block">৳{product.price.toLocaleString()}</span>
                  <span className="text-xl font-extrabold text-[#E63946]">৳{effectivePrice.toLocaleString()}</span>
                </>
              ) : (
                <span className="text-xl font-extrabold text-[#1D3557]">৳{product.price.toLocaleString()}</span>
              )}
            </div>
            <button
              onClick={handleAdd}
              className={`${added ? 'bg-emerald-500 shadow-emerald-200' : 'bg-[#E63946] shadow-red-200'} text-white rounded-xl w-11 h-11 flex items-center justify-center shadow-lg hover:scale-105 transition-all duration-200`}
            >
              <ShoppingCart size={18} />
            </button>
          </div>
        </div>
      </div>
    </AnimatedSection>
  );
}

// ─── main page ────────────────────────────────────────────────────────────────

export default function AmarCartHome() {
  const [slide, setSlide] = useState(0);
  const [activeCategory, setActiveCategory] = useState('All');

  // ── Redux: fetch products from API ──
  const { data: productsData, isLoading, isError } = useGetProductsQuery({ page: 1, limit: 20 });

  // ── Zustand: cart & wishlist actions ──
  const { addToCart, toggleWishlist, wishlist, cart } = useAppStore();

  // Resolve product list: prefer API data, fall back to static
  const apiProducts: Product[] = productsData?.data ?? productsData?.products ?? [];
  const products: Product[] = apiProducts.length > 0 ? apiProducts : FALLBACK_PRODUCTS;

  const cartCount = cart.reduce((sum, item) => sum + item.cartQuantity, 0);

  useEffect(() => {
    const t = setInterval(() => setSlide(s => (s + 1) % heroSlides.length), 5000);
    return () => clearInterval(t);
  }, []);

  const filteredProducts = activeCategory === 'All' ? products : products.filter(p => p.category === activeCategory);

  function getBadge(product: Product): string | undefined {
    return BADGE_MAP[product._id];
  }

  function getRatingInfo(product: Product) {
    return RATING_MAP[product._id] ?? { rating: 4.5, reviews: 0 };
  }

  function isInWishlist(product: Product) {
    return wishlist.some(w => w._id === product._id);
  }

  return (
    <div className="font-sans bg-slate-50 min-h-screen overflow-x-hidden">
      {/* TOP BAR */}
      <div className="bg-[#1D3557] text-white text-xs px-4 sm:px-6 py-2 flex flex-col sm:flex-row justify-between items-center gap-1">
        <div className="flex items-center gap-1.5">
          <Truck size={13} />
          <span>Free delivery on orders over ৳2000 | Cash on Delivery available</span>
        </div>
        <div className="flex gap-4 opacity-75 text-[11px]">
          <span>📞 01700-000000</span>
          <span>Track Order</span>
        </div>
      </div>

      {/* NAVBAR */}
      <nav className="bg-white border-b border-slate-100 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#E63946] to-[#C1121F] flex items-center justify-center shadow-md">
              <ShoppingCart size={18} color="#fff" />
            </div>
            <span className="text-xl font-black text-[#0D1B2A] font-serif">
              Amar<span className="text-[#E63946]">Cart</span>
            </span>
          </div>
          <Link
            href="/cart"
            className="relative flex items-center gap-2 bg-[#E63946] hover:bg-[#CC2936] text-white font-bold text-sm px-5 py-2.5 rounded-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(230,57,70,0.35)]"
          >
            <ShoppingCart size={17} />
            Cart
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-[#1D3557] text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </Link>
        </div>
      </nav>

      {/* HERO SLIDER */}
      <section className="relative overflow-hidden h-[420px] sm:h-[520px] lg:h-[620px]">
        {heroSlides.map((s, i) => (
          <div
            key={i}
            className={`absolute inset-0 bg-gradient-to-br ${s.gradient} flex items-center transition-opacity duration-700 ${i === slide ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_50%,rgba(255,255,255,0.03)_0%,transparent_60%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.05)_0%,transparent_50%)]" />
            <div className="max-w-7xl mx-auto px-6 sm:px-10 w-full z-10">
              <div
                className="transition-all duration-700 ease-out"
                style={{
                  opacity: i === slide ? 1 : 0,
                  transform: i === slide ? 'translateY(0)' : 'translateY(30px)',
                  transitionDelay: '0.2s',
                }}
              >
                <span
                  className={`inline-block bg-white/15 backdrop-blur-md ${s.accentColor} text-xs font-bold tracking-[2px] uppercase px-4 py-1.5 rounded-full mb-5 border border-white/20`}
                >
                  ✦ {s.badge}
                </span>
                <h1 className="font-serif text-4xl sm:text-6xl lg:text-[76px] font-extrabold text-white leading-[1.1] mb-2">{s.title}</h1>
                <h2 className={`font-serif text-3xl sm:text-5xl lg:text-[56px] font-bold ${s.accentColor} leading-[1.1] mb-5`}>{s.subtitle}</h2>
                <p className="text-white/70 text-sm sm:text-base lg:text-[17px] max-w-lg leading-relaxed mb-9">{s.desc}</p>
                <div className="flex flex-wrap gap-4">
                  <Link
                    href="/cart"
                    className="bg-[#E63946] hover:bg-[#CC2936] text-white font-bold px-8 py-3.5 rounded-full flex items-center gap-2 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(230,57,70,0.4)] text-sm sm:text-base"
                  >
                    {s.cta} <ArrowRight size={18} />
                  </Link>
                  <button className="bg-transparent hover:bg-white/10 text-white border-2 border-white/60 hover:border-white font-bold px-8 py-3.5 rounded-full flex items-center gap-2 transition-all duration-200 text-sm sm:text-base">
                    View All Products
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {heroSlides.map((_, i) => (
            <button
              key={i}
              onClick={() => setSlide(i)}
              className={`h-2 rounded-full border-none transition-all duration-300 ${i === slide ? 'w-7 bg-white' : 'w-2 bg-white/40'}`}
            />
          ))}
        </div>
        <button
          onClick={() => setSlide(s => (s - 1 + heroSlides.length) % heroSlides.length)}
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/15 backdrop-blur-md border border-white/20 rounded-full w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center text-white z-10 hover:bg-white/25 transition-colors"
        >
          <ChevronLeft size={22} />
        </button>
        <button
          onClick={() => setSlide(s => (s + 1) % heroSlides.length)}
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/15 backdrop-blur-md border border-white/20 rounded-full w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center text-white z-10 hover:bg-white/25 transition-colors"
        >
          <ChevronRight size={22} />
        </button>
      </section>

      {/* MARQUEE BANNER */}
      <div className="bg-[#E63946] overflow-hidden py-3">
        <div className="flex animate-marquee whitespace-nowrap">
          {[...Array(6)].map((_, i) => (
            <span key={i} className="text-white text-[13px] font-semibold px-10 flex items-center gap-3">
              <span>🔥 Flash Sale — Up to 70% Off</span>
              <span className="opacity-50">•</span>
              <span>⚡ Free Delivery on ৳2000+</span>
              <span className="opacity-50">•</span>
              <span>🎁 New Products Daily</span>
              <span className="opacity-50">•</span>
              <span>💳 Easy EMI Available</span>
              <span className="opacity-50">•</span>
            </span>
          ))}
        </div>
      </div>

      {/* STATS */}
      <AnimatedSection>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5">
            {[
              { value: '1000+', label: 'Products', icon: Package, colorClass: 'text-[#E63946]', bgClass: 'bg-red-50' },
              { value: '50K+', label: 'Happy Customers', icon: Star, colorClass: 'text-violet-500', bgClass: 'bg-violet-50' },
              { value: '100+', label: 'Brands', icon: Award, colorClass: 'text-amber-500', bgClass: 'bg-amber-50' },
              { value: '99%', label: 'Satisfaction Rate', icon: Shield, colorClass: 'text-emerald-500', bgClass: 'bg-emerald-50' },
            ].map(stat => (
              <div
                key={stat.label}
                className="bg-white rounded-2xl p-5 sm:p-7 text-center border border-slate-100 shadow-sm hover:-translate-y-1 transition-transform duration-300"
              >
                <div className={`w-12 h-12 rounded-2xl ${stat.bgClass} flex items-center justify-center mx-auto mb-4`}>
                  <stat.icon size={22} className={stat.colorClass} />
                </div>
                <div className="text-2xl sm:text-3xl font-black text-[#0D1B2A] leading-none">{stat.value}</div>
                <div className="text-xs sm:text-sm text-slate-400 mt-1.5 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </AnimatedSection>

      {/* SHOP BY CATEGORY */}
      <section className="bg-white py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <AnimatedSection>
            <div className="text-center mb-10 sm:mb-12">
              <span className="text-[#E63946] text-[13px] font-bold tracking-[2px] uppercase">Browse By</span>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0D1B2A] mt-2 leading-snug">Shop by Category</h2>
              <p className="text-slate-400 text-[15px] mt-3 max-w-md mx-auto">Find exactly what you need from our wide range of categories</p>
            </div>
          </AnimatedSection>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {categories.map((cat, i) => (
              <AnimatedSection key={cat.name} delay={i * 0.08}>
                <button
                  onClick={() => setActiveCategory(cat.name)}
                  className={`w-full ${cat.bg} rounded-2xl p-5 sm:p-7 text-center cursor-pointer border-2 hover:-translate-y-1.5 hover:scale-[1.02] hover:shadow-lg transition-all duration-300 ${activeCategory === cat.name ? 'border-current shadow-lg -translate-y-1' : 'border-transparent'}`}
                >
                  <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl ${cat.iconBg} flex items-center justify-center mx-auto mb-4`}>
                    <cat.icon size={24} className={cat.color} />
                  </div>
                  <div className="text-[13px] sm:text-[14px] font-bold text-[#0D1B2A]">{cat.name}</div>
                  <div className="text-[11px] sm:text-xs text-slate-400 mt-1">{cat.count} items</div>
                </button>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* TOP SELLING PRODUCTS */}
      <section className="py-14 sm:py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <AnimatedSection>
            <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
              <div>
                <span className="text-[#E63946] text-[13px] font-bold tracking-[2px] uppercase">🔥 Most Popular</span>
                <h2 className="font-serif text-3xl sm:text-4xl font-extrabold text-[#0D1B2A] mt-1.5">Top Selling Products</h2>
              </div>
              <Link
                href="/cart"
                className="border-2 border-[#E63946] text-[#E63946] hover:bg-[#E63946] hover:text-white font-bold text-sm px-6 py-2.5 rounded-full flex items-center gap-1.5 transition-all duration-200"
              >
                View Cart <ArrowRight size={16} />
              </Link>
            </div>
          </AnimatedSection>

          {/* Loading state */}
          {isLoading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {[...Array(4)].map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          )}

          {/* Error state */}
          {isError && !isLoading && (
            <div className="flex flex-col items-center justify-center py-12 gap-3 text-slate-400">
              <AlertCircle size={32} className="text-red-400" />
              <p className="text-sm font-medium">Couldn&apos;t load products. Showing featured items.</p>
            </div>
          )}

          {/* Products grid */}
          {!isLoading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {products.slice(0, 4).map((p, i) => {
                const { rating, reviews } = getRatingInfo(p);
                return (
                  <ProductCard
                    key={p._id}
                    product={p}
                    index={i}
                    badge={getBadge(p)}
                    rating={rating}
                    reviews={reviews}
                    onAddToCart={addToCart}
                    onToggleWishlist={toggleWishlist}
                    isInWishlist={isInWishlist(p)}
                  />
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* PROMOTIONAL BANNER */}
      <section className="px-4 sm:px-6 pb-14 sm:pb-16 max-w-7xl mx-auto">
        <AnimatedSection>
          <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-[#1D3557] via-[#2C4A7A] to-[#E63946] p-10 sm:p-14 relative flex items-center justify-between flex-wrap gap-8">
            <div className="absolute -top-10 right-24 w-48 h-48 rounded-full bg-white/5 pointer-events-none" />
            <div className="absolute -bottom-16 -right-5 w-64 h-64 rounded-full bg-white/5 pointer-events-none" />
            <div className="z-10">
              <span className="bg-[#F4A261] text-amber-900 text-xs font-bold px-4 py-1.5 rounded-full tracking-wide uppercase">⚡ Limited Offer</span>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mt-4 leading-snug">
                Get 40% Off
                <br />
                Your First Order
              </h2>
              <p className="text-white/70 text-[15px] mt-3 max-w-md leading-relaxed">
                New to Amar Cart? Use code <strong className="text-[#F4A261]">WELCOME40</strong> at checkout and enjoy massive savings.
              </p>
              <div className="flex flex-wrap gap-4 mt-7">
                <Link
                  href="/cart"
                  className="bg-[#E63946] hover:bg-[#CC2936] text-white font-bold px-8 py-3.5 rounded-full flex items-center gap-2 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(230,57,70,0.4)]"
                >
                  Claim Offer <ArrowRight size={18} />
                </Link>
              </div>
            </div>
            <div className="flex gap-3 sm:gap-4 z-10 flex-wrap">
              {[
                { label: '04', unit: 'Days' },
                { label: '12', unit: 'Hours' },
                { label: '35', unit: 'Mins' },
                { label: '20', unit: 'Secs' },
              ].map(t => (
                <div key={t.unit} className="bg-white/15 backdrop-blur-md rounded-2xl px-5 sm:px-6 py-4 text-center border border-white/15 min-w-[68px]">
                  <div className="text-3xl sm:text-4xl font-black text-white leading-none">{t.label}</div>
                  <div className="text-[10px] text-white/60 mt-1.5 font-medium tracking-widest uppercase">{t.unit}</div>
                </div>
              ))}
            </div>
          </div>
        </AnimatedSection>
      </section>

      {/* TOP DISCOUNT PRODUCTS */}
      <section className="bg-white py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <AnimatedSection>
            <div className="flex items-start lg:items-end justify-between mb-10 flex-wrap gap-4">
              <div>
                <span className="text-red-500 text-[13px] font-bold tracking-[2px] uppercase">🏷️ Best Deals</span>
                <h2 className="font-serif text-3xl sm:text-4xl font-extrabold text-[#0D1B2A] mt-1.5">Top Discount Products</h2>
              </div>
              <div className="flex gap-2 flex-wrap">
                {['All', ...categories.map(c => c.name)].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-2 rounded-full border-[1.5px] text-[13px] font-semibold transition-all duration-200 whitespace-nowrap ${
                      activeCategory === cat
                        ? 'bg-[#E63946] border-[#E63946] text-white'
                        : 'bg-white border-slate-200 text-slate-500 hover:bg-[#E63946] hover:border-[#E63946] hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </AnimatedSection>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {[...Array(4)].map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {(filteredProducts.length ? filteredProducts : products)
                .filter(p => p.discountPrice != null)
                .slice(0, 4)
                .map((p, i) => {
                  const { rating, reviews } = getRatingInfo(p);
                  return (
                    <ProductCard
                      key={p._id}
                      product={p}
                      index={i}
                      badge={getBadge(p)}
                      rating={rating}
                      reviews={reviews}
                      onAddToCart={addToCart}
                      onToggleWishlist={toggleWishlist}
                      isInWishlist={isInWishlist(p)}
                    />
                  );
                })}
            </div>
          )}
        </div>
      </section>

      {/* ALL PRODUCTS */}
      <section className="py-14 sm:py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <AnimatedSection>
            <div className="text-center mb-10 sm:mb-12">
              <span className="text-[#E63946] text-[13px] font-bold tracking-[2px] uppercase">Explore</span>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0D1B2A] mt-2">All Products</h2>
              {isLoading && (
                <div className="flex items-center justify-center gap-2 mt-4 text-slate-400">
                  <Loader2 size={16} className="animate-spin" />
                  <span className="text-sm">Loading products…</span>
                </div>
              )}
            </div>
          </AnimatedSection>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {[...Array(8)].map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {products.map((p, i) => {
                const { rating, reviews } = getRatingInfo(p);
                return (
                  <ProductCard
                    key={p._id}
                    product={p}
                    index={i % 4}
                    badge={getBadge(p)}
                    rating={rating}
                    reviews={reviews}
                    onAddToCart={addToCart}
                    onToggleWishlist={toggleWishlist}
                    isInWishlist={isInWishlist(p)}
                  />
                );
              })}
            </div>
          )}

          <AnimatedSection>
            <div className="text-center mt-12">
              <button className="bg-[#E63946] hover:bg-[#CC2936] text-white font-bold text-base px-12 py-4 rounded-full flex items-center gap-2 mx-auto transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(230,57,70,0.35)]">
                Load More Products <ArrowRight size={20} />
              </button>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="bg-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <AnimatedSection>
            <div className="text-center mb-12 sm:mb-14">
              <span className="text-[#E63946] text-[13px] font-bold tracking-[2px] uppercase">Our Promise</span>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0D1B2A] mt-2">Why Choose Amar Cart?</h2>
              <p className="text-slate-400 text-[15px] mt-3 max-w-md mx-auto leading-relaxed">
                We&apos;re committed to delivering excellence in every single order
              </p>
            </div>
          </AnimatedSection>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {[
              {
                icon: Truck,
                colorClass: 'text-blue-500',
                bgClass: 'bg-blue-50',
                title: 'Fast Delivery',
                desc: 'Same-day and next-day delivery available in Dhaka. Nationwide coverage within 3-5 business days.',
              },
              {
                icon: Shield,
                colorClass: 'text-emerald-500',
                bgClass: 'bg-emerald-50',
                title: '100% Authentic',
                desc: 'Every product is verified and quality-checked. Buy with confidence, guaranteed genuine products.',
              },
              {
                icon: RotateCcw,
                colorClass: 'text-amber-500',
                bgClass: 'bg-amber-50',
                title: 'Easy Returns',
                desc: '7-day hassle-free return policy. No questions asked, full refund guaranteed.',
              },
              {
                icon: Headphones,
                colorClass: 'text-violet-500',
                bgClass: 'bg-violet-50',
                title: '24/7 Support',
                desc: 'Our dedicated support team is always ready to help you anytime, day or night.',
              },
              {
                icon: Tag,
                colorClass: 'text-pink-500',
                bgClass: 'bg-pink-50',
                title: 'Best Prices',
                desc: 'Price-match guarantee. We ensure you always get the best deal on every product.',
              },
              {
                icon: TrendingUp,
                colorClass: 'text-[#E63946]',
                bgClass: 'bg-red-50',
                title: 'Secure Payments',
                desc: 'Multiple payment options including bKash, Nagad, cards, and cash on delivery.',
              },
            ].map((s, i) => (
              <AnimatedSection key={s.title} delay={i * 0.07}>
                <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-100 text-center hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] transition-all duration-300">
                  <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-[18px] ${s.bgClass} flex items-center justify-center mx-auto mb-5`}>
                    <s.icon size={26} className={s.colorClass} />
                  </div>
                  <h3 className="text-[17px] font-bold text-[#0D1B2A] mb-2.5">{s.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{s.desc}</p>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED / TRENDING */}
      <section className="py-14 sm:py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <AnimatedSection>
            <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
              <div>
                <span className="text-violet-500 text-[13px] font-bold tracking-[2px] uppercase">📈 Trending</span>
                <h2 className="font-serif text-3xl sm:text-4xl font-extrabold text-[#0D1B2A] mt-1.5">Featured & Trending</h2>
              </div>
              <button className="border-2 border-violet-500 text-violet-500 hover:bg-violet-500 hover:text-white font-bold text-sm px-6 py-2.5 rounded-full flex items-center gap-1.5 transition-all duration-200">
                View All <ArrowRight size={16} />
              </button>
            </div>
          </AnimatedSection>
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {[...Array(4)].map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {[...products]
                .reverse()
                .slice(0, 4)
                .map((p, i) => {
                  const { rating, reviews } = getRatingInfo(p);
                  return (
                    <ProductCard
                      key={p._id + 'f'}
                      product={p}
                      index={i}
                      badge={getBadge(p)}
                      rating={rating}
                      reviews={reviews}
                      onAddToCart={addToCart}
                      onToggleWishlist={toggleWishlist}
                      isInWishlist={isInWishlist(p)}
                    />
                  );
                })}
            </div>
          )}
        </div>
      </section>

      {/* TRUSTED CITIES */}
      <section className="bg-[#0D1B2A] py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <AnimatedSection>
            <div className="text-center mb-10 sm:mb-12">
              <h2 className="font-serif text-3xl sm:text-4xl font-extrabold text-white leading-snug">
                Trusted by Thousands
                <br />
                <span className="text-[#E63946]">Across Bangladesh</span>
              </h2>
              <p className="text-white/50 text-[15px] mt-3 max-w-md mx-auto">Join a growing community of smart shoppers</p>
            </div>
          </AnimatedSection>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-white/10 rounded-2xl overflow-hidden">
            {['Dhaka', 'Chittagong', 'Sylhet', 'Rajshahi', 'Khulna', 'Barishal'].map((city, i) => (
              <AnimatedSection key={city} delay={i * 0.06}>
                <div className="bg-[#0D1B2A] p-6 sm:p-8 text-center">
                  <div className="text-2xl sm:text-3xl font-black text-[#E63946] leading-none">{(i + 1) * 3}K+</div>
                  <div className="text-[13px] text-white/50 mt-1.5">Customers in</div>
                  <div className="text-[15px] sm:text-base font-bold text-white mt-1">{city}</div>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="bg-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <AnimatedSection>
            <div className="text-center mb-12 sm:mb-14">
              <span className="text-[#E63946] text-[13px] font-bold tracking-[2px] uppercase">❤️ Testimonials</span>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0D1B2A] mt-2">What Customers Say</h2>
            </div>
          </AnimatedSection>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {testimonials.map((t, i) => (
              <AnimatedSection key={t.name} delay={i * 0.09}>
                <div className="bg-slate-50 rounded-3xl p-6 sm:p-8 border-[1.5px] border-slate-100 hover:-translate-y-1.5 hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] hover:border-[#E63946]/40 transition-all duration-300 relative">
                  <span className="absolute top-4 right-6 text-5xl text-[#E63946]/15 font-serif leading-none select-none">&apos;</span>
                  <div className="flex gap-1 mb-4">
                    {[1, 2, 3, 4, 5].map(s => (
                      <Star key={s} size={14} className={s <= t.rating ? 'fill-amber-400 text-amber-400' : 'fill-none text-amber-400'} />
                    ))}
                  </div>
                  <p className="text-sm text-slate-500 leading-relaxed mb-6">&apos;{t.text}&apos;</p>
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#E63946] to-[#1D3557] flex items-center justify-center text-white font-extrabold text-[13px] shrink-0">
                      {t.avatar}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[#0D1B2A]">{t.name}</div>
                      <div className="text-xs text-slate-400">{t.city}</div>
                    </div>
                  </div>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 bg-gradient-to-br from-[#1D3557] to-[#0D1B2A]">
        <AnimatedSection>
          <div className="max-w-lg mx-auto text-center">
            <span className="text-4xl sm:text-5xl block mb-5">🛍️</span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-white leading-snug mb-4">
              Stay Updated with
              <br />
              <span className="text-[#F4A261]">Exclusive Deals</span>
            </h2>
            <p className="text-white/60 text-[15px] mb-9 leading-relaxed">
              Subscribe to our newsletter and be the first to know about flash sales, new arrivals, and special offers.
            </p>
            <div className="flex gap-3 flex-wrap sm:flex-nowrap">
              <input
                placeholder="Enter your email address"
                className="flex-1 min-w-0 px-5 py-3.5 rounded-full border-none text-sm text-slate-700 bg-white/95 outline-none"
              />
              <button className="bg-[#E63946] hover:bg-[#CC2936] text-white font-bold px-6 py-3.5 rounded-full flex items-center gap-2 shrink-0 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(230,57,70,0.4)] whitespace-nowrap">
                Subscribe <ArrowRight size={18} />
              </button>
            </div>
            <p className="text-white/35 text-xs mt-4">No spam, unsubscribe anytime. Privacy guaranteed.</p>
          </div>
        </AnimatedSection>
      </section>
    </div>
  );
}
