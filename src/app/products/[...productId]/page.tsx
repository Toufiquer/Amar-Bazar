'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, Variants } from 'framer-motion';
import { ArrowLeft, ShoppingCart, CreditCard, Package, Tag, Heart, Star, AlertCircle } from 'lucide-react';
import { useGetProductByIdQuery } from '@/redux/features/products/productsSlice';
import Image from 'next/image';
import { useAppStore } from '@/app/cart/store';
import CartSidebar from '@/app/cart/cartSidebar';

interface Product {
  _id: string;
  storeId: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  discountPrice?: number;
  sku: string;
  stock: number;
  category: string[];
  tags: string[];
  mediaIds: string[];
  variants: string[];
  status: 'active' | 'draft' | 'archived';
  author_email: string;
}

export default function ProductDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const productId = Array.isArray(params?.productId) && params.productId.length > 0 ? params.productId : '';

  const { data, isLoading, isError } = useGetProductByIdQuery(productId, {
    skip: !productId,
  });

  const product: Product | null = data?.data || data || null;

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<string | null>(null);

  const { addToCart, toggleWishlist, wishlist } = useAppStore();
  const isInWishlist = wishlist.some(w => w._id === product?._id);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-4 md:p-8 lg:p-12">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 animate-pulse">
          <div className="aspect-square bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          <div className="space-y-6 pt-8">
            <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-lg w-3/4" />
            <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-lg w-1/4" />
            <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-lg w-full" />
            <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded-lg w-1/2" />
            <div className="grid grid-cols-2 gap-4">
              <div className="h-14 bg-slate-200 dark:bg-slate-800 rounded-xl" />
              <div className="h-14 bg-slate-200 dark:bg-slate-800 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-2xl flex flex-col items-center max-w-md text-center"
        >
          <AlertCircle className="w-20 h-20 text-rose-500 mb-6" />
          <h1 className="text-3xl font-bold mb-4">Product Not Found</h1>
          <p className="text-slate-500 dark:text-slate-400 mb-8">The product you are looking for might have been removed or is temporarily unavailable.</p>
          <button
            onClick={() => router.back()}
            className="bg-indigo-600 text-white px-8 py-4 rounded-xl font-semibold hover:bg-indigo-700 transition-colors w-full flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-5 h-5" />
            Go Back
          </button>
        </motion.div>
      </div>
    );
  }

  const activeImage = selectedImage || product.mediaIds?.[0] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=2000&auto=format&fit=crop';
  const hasDiscount = Boolean(product.discountPrice && product.discountPrice < product.price);
  const discountPercent = hasDiscount ? Math.round(((product.price - (product.discountPrice as number)) / product.price) * 100) : 0;
  const currentPrice = hasDiscount ? product.discountPrice : product.price;

  const fadeIn: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
  };

  const staggerContainer: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const handleAddToCart = () => {
    addToCart({
      _id: product._id,
      name: product.name,
      description: product.description,
      price: product.price,
      discountPrice: product.discountPrice,
      mediaIds: product.mediaIds,
      category: product.category?.[0] || 'Uncategorized',
    });
  };

  const handleToggleWishlist = () => {
    toggleWishlist({
      _id: product._id,
      name: product.name,
      description: product.description,
      price: product.price,
      discountPrice: product.discountPrice,
      mediaIds: product.mediaIds,
      category: product.category?.[0] || 'Uncategorized',
    });
  };

  return (
    <div className="min-h-screen pt-[65px] bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <CartSidebar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => router.back()}
          className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 font-medium transition-colors mb-8 group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          Back to Catalog
        </motion.button>

        <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          <motion.div variants={fadeIn} className="space-y-6">
            <motion.div
              layoutId="main-image"
              className="relative aspect-square overflow-hidden rounded-[2.5rem] bg-white dark:bg-slate-900 shadow-2xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-800"
            >
              <Image width={400} height={400} src={activeImage} alt={product.name} className="w-full h-full object-cover" />
              {hasDiscount && (
                <div className="absolute top-6 left-6 bg-rose-500 text-white px-5 py-2 rounded-full text-sm font-black tracking-widest uppercase shadow-xl shadow-rose-500/40">
                  {discountPercent}% OFF
                </div>
              )}
            </motion.div>
            {product.mediaIds && product.mediaIds.length > 1 && (
              <div className="grid grid-cols-4 gap-4">
                {product.mediaIds.map((media, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(media)}
                    className={`relative aspect-square rounded-2xl overflow-hidden border-2 transition-all duration-300 ${
                      activeImage === media
                        ? 'border-indigo-600 scale-95 shadow-lg shadow-indigo-500/20'
                        : 'border-transparent hover:border-indigo-300 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <Image width={400} height={400} src={media} alt={`${product.name} thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          <motion.div variants={fadeIn} className="flex flex-col justify-center">
            <div className="flex flex-wrap items-center gap-2 mb-6">
              {product.category?.map(c => (
                <span
                  key={c}
                  className="text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-100 dark:bg-indigo-900/40 px-4 py-1.5 rounded-full uppercase tracking-widest"
                >
                  {c}
                </span>
              ))}
              <span
                className={`text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest ${
                  product.status === 'active'
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                    : product.status === 'draft'
                      ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                      : 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'
                }`}
              >
                {product.status}
              </span>
            </div>

            <h1 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white leading-[1.1] mb-6 tracking-tight">{product.name}</h1>

            <div className="flex items-center gap-4 mb-8">
              <div className="flex text-amber-400">
                {[1, 2, 3, 4, 5].map(i => (
                  <Star key={i} className="w-5 h-5 fill-current" />
                ))}
              </div>
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">(128 Verified Reviews)</span>
            </div>

            <div className="flex items-end gap-4 mb-10 pb-10 border-b border-slate-200 dark:border-slate-800">
              <div className="text-5xl lg:text-6xl font-black text-slate-900 dark:text-white tracking-tighter">${Number(currentPrice).toFixed(2)}</div>
              {hasDiscount && <div className="text-2xl font-semibold text-slate-400 dark:text-slate-500 line-through mb-2">${product.price.toFixed(2)}</div>}
            </div>

            <div className="prose prose-lg prose-slate dark:prose-invert max-w-none mb-10 text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
              {product.description}
            </div>

            {product.variants && product.variants.length > 0 && (
              <div className="mb-10">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-widest mb-4">Select Variant</h3>
                <div className="flex flex-wrap gap-3">
                  {product.variants.map(variant => (
                    <button
                      key={variant}
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-8 py-3.5 rounded-2xl font-bold transition-all duration-300 ${
                        selectedVariant === variant
                          ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/30 scale-105'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-2 border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500'
                      }`}
                    >
                      {variant}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-6 mb-10 p-6 bg-white dark:bg-slate-900/50 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-100/50 dark:shadow-none">
              <div className="flex items-center gap-4">
                <div className="p-4 bg-indigo-50 dark:bg-slate-800 rounded-2xl">
                  <Package className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider mb-1">Stock Status</div>
                  <div
                    className={`font-black text-lg ${
                      product.stock > 10
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : product.stock > 0
                          ? 'text-amber-500 dark:text-amber-400'
                          : 'text-rose-500 dark:text-rose-400'
                    }`}
                  >
                    {product.stock > 0 ? `${product.stock} Available` : 'Out of Stock'}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="p-4 bg-indigo-50 dark:bg-slate-800 rounded-2xl">
                  <Tag className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider mb-1">SKU Number</div>
                  <div className="font-black text-lg text-slate-900 dark:text-white uppercase">{product.sku || 'N/A'}</div>
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={product.stock === 0}
                onClick={handleAddToCart}
                className="flex-1 bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center gap-3 py-5 rounded-2xl font-bold text-lg shadow-2xl shadow-slate-900/20 dark:shadow-white/10 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ShoppingCart className="w-6 h-6" />
                Add to Cart
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={product.stock === 0}
                onClick={() => {
                  handleAddToCart();
                  router.push('/cart');
                }}
                className="flex-1 bg-indigo-600 text-white flex items-center justify-center gap-3 py-5 rounded-2xl font-bold text-lg shadow-2xl shadow-indigo-600/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CreditCard className="w-6 h-6" />
                Buy Now
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleToggleWishlist}
                className={`w-20 flex items-center justify-center border-2 rounded-2xl transition-colors shadow-lg dark:shadow-none ${
                  isInWishlist
                    ? 'bg-rose-50 border-rose-200 text-rose-500 dark:bg-rose-500/10 dark:border-rose-900'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-rose-500 hover:border-rose-200 dark:hover:border-rose-900/50'
                }`}
              >
                <Heart className={`w-7 h-7 ${isInWishlist ? 'fill-current' : ''}`} />
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
