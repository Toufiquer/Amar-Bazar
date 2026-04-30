// src/components/CartSidebar.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Heart, X, Plus, Minus, Trash2, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useAppStore } from '@/app/cart/store';

export default function CartSidebar() {
  const [mounted, setMounted] = useState(false);

  const { cart, wishlist, isSidebarOpen, sidebarTab, closeSidebar, openSidebar, updateCartQuantity, removeFromCart, addToCart, toggleWishlist } = useAppStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const subtotal = cart.reduce((sum, item) => sum + (item.discountPrice ?? item.price) * item.cartQuantity, 0);
  const totalCartItems = cart.reduce((sum, item) => sum + item.cartQuantity, 0);

  return (
    <>
      <div className="fixed right-4 top-1/2 -translate-y-1/2 z-40 flex flex-col gap-4 pointer-events-none">
        <motion.button
          whileHover={{ scale: 1.05, x: -5 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => openSidebar('cart')}
          className="pointer-events-auto relative flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600 text-white shadow-xl shadow-indigo-600/30 transition-colors hover:bg-indigo-700"
        >
          <ShoppingCart className="h-6 w-6" />
          {totalCartItems > 0 && (
            <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-rose-500 text-xs font-bold text-white dark:border-slate-950">
              {totalCartItems}
            </span>
          )}
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05, x: -5 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => openSidebar('wishlist')}
          className="pointer-events-auto relative flex h-14 w-14 items-center justify-center rounded-full bg-white text-slate-700 shadow-xl shadow-slate-200/50 transition-colors hover:text-rose-500 dark:bg-slate-800 dark:text-slate-300 dark:shadow-none dark:hover:text-rose-400"
        >
          <Heart className="h-6 w-6" />
          {wishlist.length > 0 && (
            <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-rose-500 text-xs font-bold text-white dark:border-slate-950">
              {wishlist.length}
            </span>
          )}
        </motion.button>
      </div>

      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeSidebar}
              className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-sm dark:bg-slate-950/60"
            />

            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed bottom-0 right-0 top-0 z-[101] flex w-full max-w-md flex-col bg-white shadow-2xl dark:bg-slate-900 sm:w-[420px]"
            >
              <div className="flex items-center justify-between border-b border-slate-100 p-6 dark:border-slate-800">
                <div className="flex gap-6">
                  <button
                    onClick={() => openSidebar('cart')}
                    className={`text-xl font-black transition-colors ${
                      sidebarTab === 'cart'
                        ? 'text-slate-900 dark:text-white'
                        : 'text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300'
                    }`}
                  >
                    Cart ({totalCartItems})
                  </button>
                  <button
                    onClick={() => openSidebar('wishlist')}
                    className={`text-xl font-black transition-colors ${
                      sidebarTab === 'wishlist'
                        ? 'text-slate-900 dark:text-white'
                        : 'text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300'
                    }`}
                  >
                    Wishlist ({wishlist.length})
                  </button>
                </div>
                <button
                  onClick={closeSidebar}
                  className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300 transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                {sidebarTab === 'cart' ? (
                  cart.length === 0 ? (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex h-full flex-col items-center justify-center text-center"
                    >
                      <ShoppingCart className="mb-4 h-16 w-16 text-slate-200 dark:text-slate-700" />
                      <p className="text-lg font-bold text-slate-500 dark:text-slate-400">Your cart is empty</p>
                    </motion.div>
                  ) : (
                    <div className="flex flex-col gap-6">
                      <AnimatePresence mode="popLayout">
                        {cart.map(item => (
                          <motion.div
                            layout
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            key={item._id}
                            className="flex gap-4"
                          >
                            <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/50">
                              <Image
                                src={item.mediaIds?.[0] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&q=80'}
                                alt={item.name}
                                fill
                                className="object-cover"
                              />
                            </div>
                            <div className="flex flex-1 flex-col justify-between">
                              <div>
                                <h4 className="line-clamp-2 text-sm font-bold text-slate-900 dark:text-white leading-snug">{item.name}</h4>
                                <div className="mt-1 flex items-center gap-2">
                                  <span className="text-sm font-black text-indigo-600 dark:text-indigo-400">৳{item.discountPrice ?? item.price}</span>
                                  {item.discountPrice && <span className="text-xs text-slate-400 line-through">৳{item.price}</span>}
                                </div>
                              </div>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-1 dark:border-slate-700">
                                  <button
                                    onClick={() => updateCartQuantity(item._id, item.cartQuantity - 1)}
                                    className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white transition-colors"
                                  >
                                    <Minus className="h-3 w-3" />
                                  </button>
                                  <span className="text-sm font-bold text-slate-900 dark:text-white min-w-[16px] text-center">{item.cartQuantity}</span>
                                  <button
                                    onClick={() => updateCartQuantity(item._id, item.cartQuantity + 1)}
                                    className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white transition-colors"
                                  >
                                    <Plus className="h-3 w-3" />
                                  </button>
                                </div>
                                <button
                                  onClick={() => removeFromCart(item._id)}
                                  className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg dark:hover:bg-rose-500/10 transition-colors"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  )
                ) : wishlist.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex h-full flex-col items-center justify-center text-center"
                  >
                    <Heart className="mb-4 h-16 w-16 text-slate-200 dark:text-slate-700" />
                    <p className="text-lg font-bold text-slate-500 dark:text-slate-400">Your wishlist is empty</p>
                  </motion.div>
                ) : (
                  <div className="flex flex-col gap-6">
                    <AnimatePresence mode="popLayout">
                      {wishlist.map(item => (
                        <motion.div
                          layout
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          key={item._id}
                          className="flex gap-4"
                        >
                          <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/50">
                            <Image
                              src={item.mediaIds?.[0] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&q=80'}
                              alt={item.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div className="flex flex-1 flex-col justify-between">
                            <div>
                              <h4 className="line-clamp-2 text-sm font-bold text-slate-900 dark:text-white leading-snug">{item.name}</h4>
                              <span className="mt-1 block text-sm font-black text-indigo-600 dark:text-indigo-400">৳{item.discountPrice ?? item.price}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => addToCart(item)}
                                className="flex-1 rounded-lg bg-slate-900 py-2.5 text-xs font-bold text-white transition-all hover:bg-indigo-600 dark:bg-white dark:text-slate-900 dark:hover:bg-indigo-500 dark:hover:text-white"
                              >
                                Move to Cart
                              </button>
                              <button
                                onClick={() => toggleWishlist(item)}
                                className="p-2 text-rose-500 border border-rose-200 hover:bg-rose-50 rounded-lg dark:border-rose-900/50 dark:hover:bg-rose-500/10 transition-colors"
                              >
                                <Trash2 className="h-5 w-5" />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </div>

              {sidebarTab === 'cart' && cart.length > 0 && (
                <div className="border-t border-slate-100 p-6 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-500 dark:text-slate-400">Subtotal</span>
                    <span className="text-2xl font-black text-slate-900 dark:text-white">৳{subtotal.toLocaleString()}</span>
                  </div>
                  <Link
                    href="/cart"
                    onClick={closeSidebar}
                    className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 py-4 font-bold text-white shadow-xl shadow-indigo-600/30 transition-all hover:bg-indigo-700 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    Proceed to Checkout
                    <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
