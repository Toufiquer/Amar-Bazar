'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import {
  ShoppingCart,
  Star,
  ShieldCheck,
  Zap,
  Headphones,
  ChevronRight,
  Mail,
  AlertTriangle,
  RefreshCw,
  Watch,
  Laptop,
  Shirt,
  Package,
  ArrowRight,
} from 'lucide-react';
import { useGetProductsQuery } from '@/redux/features/products/productsSlice';
import Image from 'next/image';
import Link from 'next/link';

interface Product {
  _id: string;
  storeId?: string;
  name?: string;
  slug?: string;
  description?: string;
  price?: number;
  discountPrice?: number;
  sku?: string;
  stock?: number;
  category?: string[];
  tags?: string[];
  mediaIds?: string[];
  variants?: string[];
  status?: 'active' | 'draft' | 'archived';
  author_email?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface ProductsResponse {
  data: {
    products: Product[];
    total: number;
    page: number;
    limit: number;
  };
  message: string;
  status: number;
}

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const categories = [
  { id: 1, name: 'Digital Goods', icon: Laptop, color: 'bg-blue-500/10 text-blue-500' },
  { id: 2, name: 'Premium Watches', icon: Watch, color: 'bg-amber-500/10 text-amber-500' },
  { id: 3, name: 'Clothing', icon: Shirt, color: 'bg-pink-500/10 text-pink-500' },
  { id: 4, name: 'Physical Products', icon: Package, color: 'bg-emerald-500/10 text-emerald-500' },
];

const mockTopPicks = [
  { id: '101', name: 'Smart Home Hub v2', price: 149.99, image: 'https://images.unsplash.com/photo-1558089687-f282ffcbc126?auto=format&fit=crop&w=600&q=80' },
  {
    id: '102',
    name: 'Noise Cancelling Headphones',
    price: 299.0,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: '103',
    name: 'Minimalist Chronograph',
    price: 199.5,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: '104',
    name: 'Ergonomic Office Chair',
    price: 450.0,
    image: 'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?auto=format&fit=crop&w=600&q=80',
  },
];

const features = [
  { id: 1, title: 'Secure Payments', description: '100% encrypted transactions', icon: ShieldCheck },
  { id: 2, title: 'Fast Delivery', description: 'Same day dispatch available', icon: Zap },
  { id: 3, title: '24/7 Support', description: 'Always here to help you', icon: Headphones },
  { id: 4, title: 'Quality Guarantee', description: '30-day money-back policy', icon: Star },
];

const testimonials = [
  {
    id: 1,
    name: 'Sarah Jenkins',
    role: 'Verified Buyer',
    review: 'Amar Cart has completely transformed how I shop for digital and physical goods. The quality and speed are unmatched.',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
  },
  {
    id: 2,
    name: 'Michael Chen',
    role: 'Tech Enthusiast',
    review: 'The variety of products is incredible. I found exactly what I needed for my setup, and the customer support was stellar.',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
  },
  {
    id: 3,
    name: 'Emily Rodriguez',
    role: 'Fashion Blogger',
    review: 'Absolutely love the clothing selections. Everything arrived perfectly packaged and exactly as described.',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80',
  },
];

export default function AmarCartHomePage() {
  const [email, setEmail] = useState('');

  const { data, isLoading, isError, refetch } = useGetProductsQuery({ page: 1, limit: 4 }) as {
    data: ProductsResponse | undefined;
    isLoading: boolean;
    isError: boolean;
    refetch: () => void;
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    setEmail('');
  };

  return (
    <div className="min-h-screen pt-[65px] bg-slate-50 overflow-hidden font-sans text-slate-900">
      <section className="relative w-full min-h-[90vh] flex items-center justify-center bg-slate-950 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/30 blur-[120px] rounded-full mix-blend-screen" />
          <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-emerald-600/20 blur-[120px] rounded-full mix-blend-screen" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="flex flex-col items-center">
            <motion.span
              variants={fadeInUp}
              className="px-4 py-1.5 rounded-full bg-white/10 text-emerald-400 text-sm font-semibold tracking-wider mb-6 backdrop-blur-md border border-white/10"
            >
              WELCOME TO AMAR CART
            </motion.span>
            <motion.h1 variants={fadeInUp} className="text-5xl md:text-7xl lg:text-8xl font-extrabold text-white tracking-tight mb-8 max-w-5xl">
              Elevate Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">Shopping</span> Experience
            </motion.h1>
            <motion.p variants={fadeInUp} className="text-lg md:text-xl text-slate-300 mb-10 max-w-2xl font-light">
              Discover over 1,000 premium digital assets, high-end watches, trendsetting apparel, and top-tier physical products in one trusted marketplace.
            </motion.p>
            <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row gap-4">
              <button className="px-8 py-4 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-lg transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:shadow-[0_0_30px_rgba(16,185,129,0.6)]">
                Shop Collection <ArrowRight size={20} />
              </button>
              <button className="px-8 py-4 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold text-lg backdrop-blur-md border border-white/10 transition-all duration-300">
                Explore Services
              </button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-100px' }} variants={fadeInUp} className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Explore by Category</h2>
            <p className="text-slate-500 max-w-2xl mx-auto">
              Find exactly what you need through our carefully curated collections designed for modern lifestyles.
            </p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            variants={staggerContainer}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {categories.map(category => (
              <motion.div
                key={category.id}
                variants={fadeInUp}
                whileHover={{ y: -8, scale: 1.02 }}
                className="group cursor-pointer p-8 rounded-3xl bg-slate-50 border border-slate-100 hover:border-slate-200 hover:shadow-xl transition-all duration-300 flex flex-col items-center text-center"
              >
                <div
                  className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 ${category.color} group-hover:scale-110 transition-transform duration-300`}
                >
                  <category.icon size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">{category.name}</h3>
                <span className="text-slate-400 group-hover:text-emerald-500 flex items-center gap-1 text-sm font-medium transition-colors">
                  View Collection <ChevronRight size={16} />
                </span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeInUp}>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Trending Now</h2>
              <p className="text-slate-500 max-w-xl">The most sought-after products this week. Do not miss out on these exclusive items.</p>
            </motion.div>
            <motion.button
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-emerald-600 font-semibold flex items-center gap-2 hover:text-emerald-700"
            >
              View All Products <ArrowRight size={20} />
            </motion.button>
          </div>

          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
              >
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="animate-pulse bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100">
                    <div className="w-full h-64 bg-slate-200" />
                    <div className="p-6">
                      <div className="w-2/3 h-5 bg-slate-200 rounded mb-4" />
                      <div className="w-1/2 h-4 bg-slate-200 rounded mb-6" />
                      <div className="flex justify-between items-center">
                        <div className="w-1/3 h-6 bg-slate-200 rounded" />
                        <div className="w-10 h-10 bg-slate-200 rounded-full" />
                      </div>
                    </div>
                  </div>
                ))}
              </motion.div>
            ) : isError ? (
              <motion.div
                key="error"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full p-8 rounded-3xl bg-red-50 border border-red-100 flex flex-col items-center justify-center text-center shadow-sm"
              >
                <div className="w-16 h-16 rounded-full bg-red-100 text-red-500 flex items-center justify-center mb-4">
                  <AlertTriangle size={32} />
                </div>
                <h3 className="text-xl font-bold text-red-900 mb-2">Failed to load trending items</h3>
                <p className="text-red-700 mb-6 max-w-md">We encountered an unexpected error while fetching the latest products. Please try again.</p>
                <button
                  onClick={() => refetch()}
                  className="px-6 py-3 rounded-full bg-red-600 hover:bg-red-700 text-white font-medium flex items-center gap-2 transition-colors"
                >
                  <RefreshCw size={18} /> Retry Connection
                </button>
              </motion.div>
            ) : data?.data?.products && data.data.products.length > 0 ? (
              <motion.div
                key="content"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={staggerContainer}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
              >
                {data.data.products.map(product => (
                  <motion.div
                    key={product._id}
                    variants={fadeInUp}
                    whileHover={{ y: -10 }}
                    className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl border border-slate-100 transition-all duration-300 group flex flex-col"
                  >
                    <Link href={`/products/${product._id}`} className="relative w-full h-64 bg-slate-100 overflow-hidden cursor-pointer">
                      {product.mediaIds && product.mediaIds.length > 0 ? (
                        <Image
                          src={product.mediaIds[0]}
                          alt={product.name || 'Product Image'}
                          width={400}
                          height={400}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                          <Package size={64} strokeWidth={1} />
                        </div>
                      )}
                      {product.discountPrice && (
                        <div className="absolute top-4 left-4 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">SALE</div>
                      )}
                    </Link>
                    <div className="p-6 flex flex-col flex-grow">
                      <div className="flex-grow">
                        <span className="text-xs font-semibold text-emerald-500 tracking-wider uppercase mb-2 block">{product.category?.[0] || 'Product'}</span>
                        <h3 className="text-lg font-bold text-slate-900 mb-2 line-clamp-2">{product.name}</h3>
                      </div>
                      <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
                        <div className="flex flex-col">
                          {product.discountPrice ? (
                            <>
                              <span className="text-sm text-slate-400 line-through">${product.price?.toFixed(2)}</span>
                              <span className="text-xl font-bold text-slate-900">${product.discountPrice.toFixed(2)}</span>
                            </>
                          ) : (
                            <span className="text-xl font-bold text-slate-900">${product.price?.toFixed(2)}</span>
                          )}
                        </div>
                        <button className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center hover:bg-emerald-500 transition-colors">
                          <ShoppingCart size={18} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="w-full p-12 rounded-3xl bg-white border border-slate-100 flex flex-col items-center text-center shadow-sm"
              >
                <Package size={48} className="text-slate-300 mb-4" />
                <h3 className="text-xl font-bold text-slate-900 mb-2">No products available</h3>
                <p className="text-slate-500">Check back later for exciting new items.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="relative w-full rounded-[2.5rem] overflow-hidden bg-slate-950 flex flex-col md:flex-row items-center shadow-2xl"
          >
            <div className="absolute inset-0 z-0">
              <div className="absolute w-[600px] h-[600px] bg-emerald-500/20 rounded-full blur-[100px] top-[-200px] left-[-100px]" />
              <div className="absolute w-[400px] h-[400px] bg-cyan-500/20 rounded-full blur-[80px] bottom-[-100px] right-[-100px]" />
            </div>

            <div className="relative z-10 w-full md:w-1/2 p-12 md:p-20 flex flex-col justify-center">
              <span className="text-cyan-400 font-bold tracking-widest text-sm uppercase mb-4 block">Limited Time Offer</span>
              <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6 leading-tight">
                Get <span className="text-emerald-400">50% Off</span> On All Premium Digital Assets
              </h2>
              <p className="text-slate-300 text-lg mb-8 max-w-md">
                Upgrade your workflow with top-tier digital products. Use code{' '}
                <span className="font-mono bg-white/20 px-2 py-1 rounded text-white font-bold">AMAR50</span> at checkout.
              </p>
              <button className="self-start px-8 py-4 rounded-full bg-white text-slate-950 font-bold hover:bg-slate-200 transition-colors shadow-lg">
                Claim Your Discount
              </button>
            </div>

            <div className="relative z-10 w-full md:w-1/2 h-[400px] md:h-auto min-h-[500px]">
              <Image
                width={400}
                height={400}
                src="https://images.unsplash.com/photo-1618761714954-0b8cd0026356?auto=format&fit=crop&w=1000&q=80"
                alt="Premium Products Promotion"
                className="absolute inset-0 w-full h-full object-cover rounded-b-[2.5rem] md:rounded-r-[2.5rem] md:rounded-bl-none"
              />
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-100px' }} variants={fadeInUp} className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Our Top Picks</h2>
            <p className="text-slate-500 max-w-2xl mx-auto">Hand-selected items representing the best quality and value across all our categories.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {mockTopPicks.map((pick, index) => (
              <motion.div
                key={pick.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group relative overflow-hidden rounded-3xl bg-white shadow-sm hover:shadow-xl transition-all duration-300"
              >
                <div className="relative h-72 w-full overflow-hidden">
                  <Image
                    src={pick.image}
                    alt={pick.name}
                    width={400}
                    height={400}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-in-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center p-6">
                    <button className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-full transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                      Add to Cart
                    </button>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{pick.name}</h3>
                  <p className="text-xl font-bold text-emerald-600">${pick.price.toFixed(2)}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-100px' }} variants={fadeInUp} className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Why Choose Amar Cart</h2>
            <p className="text-slate-500 max-w-2xl mx-auto">We prioritize your experience, offering top-tier services and unmatched reliability.</p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {features.map(feature => (
              <motion.div
                key={feature.id}
                variants={fadeInUp}
                className="flex flex-col items-center text-center p-8 rounded-3xl bg-slate-50 hover:bg-emerald-50/50 transition-colors border border-transparent hover:border-emerald-100"
              >
                <div className="w-20 h-20 rounded-full bg-white shadow-sm flex items-center justify-center text-emerald-500 mb-6">
                  <feature.icon size={36} strokeWidth={1.5} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-500 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="py-24 bg-slate-950 text-white relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-20">
          <div className="absolute w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-500 via-slate-950 to-slate-950" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeInUp} className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Loved By Thousands</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">See what our community has to say about their Amar Cart experience.</p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {testimonials.map(testimonial => (
              <motion.div key={testimonial.id} variants={fadeInUp} className="bg-white/5 backdrop-blur-md border border-white/10 p-8 rounded-3xl relative">
                <div className="flex text-amber-400 mb-6">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={18} fill="currentColor" />
                  ))}
                </div>
                <p className="text-slate-300 mb-8 italic">&quot;{testimonial.review}&quot;</p>
                <div className="flex items-center gap-4 mt-auto">
                  <Image
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    width={400}
                    height={400}
                    className="w-12 h-12 rounded-full object-cover border-2 border-slate-700"
                  />
                  <div>
                    <h4 className="font-bold text-white">{testimonial.name}</h4>
                    <p className="text-xs text-slate-400">{testimonial.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="p-12 md:p-16 rounded-[3rem] bg-gradient-to-br from-emerald-50 to-cyan-50 border border-emerald-100 shadow-xl"
          >
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-sm mx-auto mb-8 text-emerald-500">
              <Mail size={36} strokeWidth={1.5} />
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">Stay in the Loop</h2>
            <p className="text-slate-600 mb-10 max-w-xl mx-auto text-lg">
              Subscribe to our newsletter for exclusive offers, new arrivals, and the latest trends tailored just for you.
            </p>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto">
              <input
                type="email"
                placeholder="Enter your email address"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="flex-grow px-6 py-4 rounded-full bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 shadow-sm"
              />
              <button
                type="submit"
                className="px-8 py-4 rounded-full bg-slate-900 hover:bg-slate-800 text-white font-bold transition-colors shadow-lg whitespace-nowrap"
              >
                Subscribe Now
              </button>
            </form>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
