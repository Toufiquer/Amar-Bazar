'use client';

import React from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import { ShoppingCart, AlertTriangle, RefreshCw, Package, ArrowRight, Heart } from 'lucide-react';
import { useGetProductsQuery } from '@/redux/features/products/productsSlice';
import Image from 'next/image';
import Link from 'next/link';
import { useAppStore } from '@/app/cart/store';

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

export default function AmarCartHomePage() {
  const { data, isLoading, isError, refetch } = useGetProductsQuery({ page: 1, limit: 4 }) as {
    data: ProductsResponse | undefined;
    isLoading: boolean;
    isError: boolean;
    refetch: () => void;
  };

  const { addToCart, toggleWishlist, wishlist } = useAppStore();

  const handleAddToCart = (e: React.MouseEvent<HTMLButtonElement>, product: Product) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      _id: product._id,
      name: product.name || 'Unknown Product',
      description: product.description || '',
      price: product.price || 0,
      discountPrice: product.discountPrice || null,
      mediaIds: product.mediaIds || [],
      category: product.category?.[0] || 'Uncategorized',
    });
  };

  const handleToggleWishlist = (e: React.MouseEvent<HTMLButtonElement>, product: Product) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist({
      _id: product._id,
      name: product.name || 'Unknown Product',
      description: product.description || '',
      price: product.price || 0,
      discountPrice: product.discountPrice || null,
      mediaIds: product.mediaIds || [],
      category: product.category?.[0] || 'Uncategorized',
    });
  };

  return (
    <div className="min-h-screen pt-[65px] bg-slate-50 overflow-hidden font-sans text-slate-900">
      <section className="py-2 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeInUp}>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4 tracking-tight">Trending Now</h2>
            </motion.div>
            <motion.button
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-indigo-600 font-semibold flex items-center gap-2 hover:text-indigo-700 transition-colors"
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
                  <div key={i} className="animate-pulse bg-white rounded-[2rem] overflow-hidden shadow-sm border border-slate-100">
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
                className="w-full p-8 rounded-[2rem] bg-rose-50 border border-rose-100 flex flex-col items-center justify-center text-center shadow-sm"
              >
                <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-500 flex items-center justify-center mb-4">
                  <AlertTriangle size={32} />
                </div>
                <h3 className="text-xl font-bold text-rose-900 mb-2">Failed to load trending items</h3>
                <p className="text-rose-700 mb-6 max-w-md">We encountered an unexpected error while fetching the latest products. Please try again.</p>
                <button
                  onClick={() => refetch()}
                  className="px-6 py-3 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-medium flex items-center gap-2 transition-colors shadow-lg shadow-rose-600/20"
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
                {data.data.products.map(product => {
                  const isInWishlist = wishlist.some(w => w._id === product._id);

                  return (
                    <motion.div
                      key={product._id}
                      variants={fadeInUp}
                      whileHover={{ y: -10 }}
                      className="bg-white rounded-[2rem] overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-indigo-500/10 border border-slate-100 transition-all duration-300 group flex flex-col relative"
                    >
                      <button
                        onClick={e => handleToggleWishlist(e, product)}
                        className="absolute top-4 right-4 z-10 w-10 h-10 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center text-slate-400 hover:text-rose-500 transition-all duration-300 shadow-lg hover:scale-110"
                      >
                        <Heart size={18} className={isInWishlist ? 'fill-rose-500 text-rose-500' : ''} />
                      </button>

                      <Link href={`/products/${product._id}`} className="relative w-full h-64 bg-slate-100 overflow-hidden cursor-pointer block">
                        {product.mediaIds && product.mediaIds.length > 0 ? (
                          <Image
                            src={product.mediaIds[0]}
                            width={400}
                            height={400}
                            alt={product.name || 'Product Image'}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-300">
                            <Package size={64} strokeWidth={1} />
                          </div>
                        )}
                        {product.discountPrice && (
                          <div className="absolute top-4 left-4 bg-rose-500 text-white text-xs font-black tracking-wider px-4 py-1.5 rounded-full shadow-xl shadow-rose-500/30 uppercase">
                            Sale
                          </div>
                        )}
                      </Link>

                      <div className="p-6 flex flex-col flex-grow">
                        <div className="flex-grow">
                          <span className="text-xs font-bold text-indigo-600 tracking-widest uppercase mb-3 block">{product.category?.[0] || 'Product'}</span>
                          <Link href={`/products/${product._id}`}>
                            <h3 className="text-lg font-bold text-slate-900 mb-2 line-clamp-2 group-hover:text-indigo-600 transition-colors">{product.name}</h3>
                          </Link>
                        </div>
                        <div className="flex items-end justify-between mt-6 pt-6 border-t border-slate-100">
                          <div className="flex flex-col">
                            {product.discountPrice ? (
                              <>
                                <span className="text-sm font-semibold text-slate-400 line-through mb-1">${product.price?.toFixed(2)}</span>
                                <span className="text-2xl font-black text-slate-900 leading-none">${product.discountPrice.toFixed(2)}</span>
                              </>
                            ) : (
                              <span className="text-2xl font-black text-slate-900 leading-none">${product.price?.toFixed(2)}</span>
                            )}
                          </div>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={e => handleAddToCart(e, product)}
                            className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center hover:bg-indigo-600 transition-colors shadow-lg shadow-slate-900/20 hover:shadow-indigo-600/30"
                          >
                            <ShoppingCart size={20} />
                          </motion.button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="w-full p-12 rounded-[2rem] bg-white border border-slate-100 flex flex-col items-center text-center shadow-sm"
              >
                <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                  <Package size={48} className="text-slate-300" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-3">No products available</h3>
                <p className="text-slate-500 max-w-md">Check back later for exciting new items in our trending collection.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
}
