/*
|-----------------------------------------
| setting up Cart Page for the App
| @author: Toufiquer Rahman<toufiquer.0@gmail.com>
| @copyright: Amar Bazar, May, 2026
|-----------------------------------------
*/

'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ShoppingCart, Trash2, Plus, Minus, ArrowLeft, ArrowRight,
  Truck, Shield, RotateCcw, Package, MapPin, CreditCard,
  Smartphone, Banknote, CheckCircle2, Heart, Sparkles,
  PartyPopper, Home, Tag,
} from 'lucide-react';
import { useAppStore, Product } from './store';

// ─── types ────────────────────────────────────────────────────────────────────

interface CartItem extends Product { cartQuantity: number; }

interface DeliveryForm {
  fullName: string; phone: string; division: string;
  district: string; upazila: string; address: string;
}

// ─── constants ────────────────────────────────────────────────────────────────

const DELIVERY_OPTIONS = [
  { id: 'standard', label: 'Standard Delivery', duration: '3–5 business days', price: 80,  icon: Package  },
  { id: 'express',  label: 'Express Delivery',  duration: '1–2 business days', price: 150, icon: Truck    },
  { id: 'same_day', label: 'Same Day',          duration: 'Dhaka only, today', price: 250, icon: Sparkles },
];

const PAYMENT_METHODS = [
  { id: 'cod',   label: 'Cash on Delivery',  icon: Banknote,    color: '#10B981', bg: 'bg-emerald-50', border: 'border-emerald-400' },
  { id: 'bkash', label: 'bKash',             icon: Smartphone,  color: '#E2136E', bg: 'bg-pink-50',    border: 'border-pink-400'    },
  { id: 'nagad', label: 'Nagad',             icon: Smartphone,  color: '#F7941D', bg: 'bg-orange-50',  border: 'border-orange-400'  },
  { id: 'card',  label: 'Debit / Credit',    icon: CreditCard,  color: '#3B82F6', bg: 'bg-blue-50',    border: 'border-blue-400'    },
];

const STEPS = ['Cart', 'Delivery', 'Payment'] as const;
const INIT_FORM: DeliveryForm = { fullName: '', phone: '', division: '', district: '', upazila: '', address: '' };

function ep(product: Product): number { return product.discountPrice ?? product.price; }
function genId(): string { return 'AB-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase(); }

// ─── fade-in ──────────────────────────────────────────────────────────────────

function FadeIn({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const ob = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.05 });
    ob.observe(el);
    return () => ob.disconnect();
  }, []);
  return (
    <div ref={ref} className={className} style={{ opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(24px)', transition: `opacity .55s ease ${delay}s, transform .55s ease ${delay}s` }}>
      {children}
    </div>
  );
}

// ─── qty button ───────────────────────────────────────────────────────────────

function QtyBtn({ onClick, disabled, children }: { onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button onClick={onClick} disabled={disabled} className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-all duration-200 shrink-0 ${disabled ? 'border-slate-200 bg-slate-50 text-slate-300 cursor-not-allowed' : 'border-slate-200 bg-white text-slate-500 hover:bg-[#E63946] hover:border-[#E63946] hover:text-white cursor-pointer'}`}>
      {children}
    </button>
  );
}

// ─── empty cart ───────────────────────────────────────────────────────────────

function EmptyCart() {
  return (
    <div className="flex flex-col items-center text-center py-20 px-6">
      <div className="w-32 h-32 rounded-full bg-gradient-to-br from-red-50 to-rose-50 border-2 border-dashed border-red-200 flex items-center justify-center mb-8">
        <ShoppingCart size={52} className="text-[#E63946]" strokeWidth={1.5} />
      </div>
      <h2 className="font-serif text-3xl font-extrabold text-[#0D1B2A] mb-3">Your cart is empty</h2>
      <p className="text-slate-400 text-[15px] leading-relaxed max-w-sm mb-8">Looks like you haven&apos;t added anything yet. Discover 1000+ amazing products waiting for you.</p>
      <Link href="/" className="inline-flex items-center gap-2 bg-[#E63946] hover:bg-[#CC2936] text-white font-bold px-8 py-3.5 rounded-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(230,57,70,0.35)]">
        <Home size={17} /> Continue Shopping
      </Link>
    </div>
  );
}

// ─── order success ────────────────────────────────────────────────────────────

function OrderSuccess({ orderId, total, onContinue }: { orderId: string; total: number; onContinue: () => void }) {
  return (
    <div className="flex flex-col items-center text-center py-20 px-6 max-w-lg mx-auto">
      <div className="w-32 h-32 rounded-full bg-gradient-to-br from-emerald-50 to-green-50 border-2 border-emerald-200 flex items-center justify-center mb-8 shadow-[0_12px_40px_rgba(16,185,129,.2)]">
        <PartyPopper size={52} className="text-emerald-500" strokeWidth={1.5} />
      </div>
      <h2 className="font-serif text-4xl font-extrabold text-[#0D1B2A] mb-2">Order Placed! 🎉</h2>
      <p className="text-slate-500 text-[15px] mb-1">Thank you for shopping with Amar Bazar.</p>
      <p className="text-slate-400 text-sm mb-8">A confirmation will be sent to your phone shortly.</p>

      <div className="bg-slate-50 rounded-2xl px-8 py-6 border-2 border-dashed border-slate-200 mb-8 w-full max-w-xs">
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Order ID</p>
        <p className="text-xl font-black text-[#0D1B2A] font-mono mb-4">{orderId}</p>
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Paid</p>
        <p className="text-4xl font-black text-[#E63946]">৳{total.toLocaleString()}</p>
      </div>

      <div className="flex gap-3 flex-wrap justify-center">
        <Link href="/" className="inline-flex items-center gap-2 bg-[#E63946] hover:bg-[#CC2936] text-white font-bold px-8 py-3.5 rounded-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(230,57,70,0.35)]">
          <Home size={17} /> Back to Home
        </Link>
        <button onClick={onContinue} className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-600 font-bold px-6 py-3.5 rounded-full border-[1.5px] border-slate-200 hover:border-[#E63946] hover:text-[#E63946] transition-all duration-200">
          View Cart
        </button>
      </div>
    </div>
  );
}

// ─── form field ───────────────────────────────────────────────────────────────

function Field({ label, value, onChange, placeholder, error, full }: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; error?: string; full?: boolean;
}) {
  return (
    <div className={full ? 'col-span-2' : ''}>
      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">{label} <span className="text-[#E63946]">*</span></label>
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder ?? `Enter ${label.toLowerCase()}`}
        className={`w-full px-4 py-3 rounded-xl border-[1.5px] text-sm text-slate-700 bg-slate-50 outline-none transition-all duration-200 focus:bg-white focus:border-[#E63946] focus:shadow-[0_0_0_3px_rgba(230,57,70,0.08)] ${error ? 'border-red-300' : 'border-slate-200'}`}
      />
      {error && <p className="text-xs text-[#E63946] mt-1">{error}</p>}
    </div>
  );
}

// ─── main page ────────────────────────────────────────────────────────────────

export default function CartPage() {
  const { cart, removeFromCart, updateCartQuantity, wishlist, toggleWishlist, clearCart } = useAppStore();

  const [delivery, setDelivery]     = useState('standard');
  const [payment, setPayment]       = useState('cod');
  const [step, setStep]             = useState<1 | 2 | 3>(1);
  const [removing, setRemoving]     = useState<string | null>(null);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderId, setOrderId]       = useState('');
  const [form, setForm]             = useState<DeliveryForm>(INIT_FORM);
  const [errors, setErrors]         = useState<Partial<DeliveryForm>>({});
  const [coupon, setCoupon]         = useState('');
  const [couponApplied, setCouponApplied] = useState(false);

  // card fields
  const [cardNumber, setCardNumber] = useState('');
  const [cardName,   setCardName]   = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv,    setCardCvv]    = useState('');

  const deliveryPrice = DELIVERY_OPTIONS.find(d => d.id === delivery)?.price ?? 80;
  const subtotal      = cart.reduce((sum, item) => sum + ep(item) * item.cartQuantity, 0);
  const discount      = couponApplied ? Math.round(subtotal * 0.1) : 0;
  const total         = Math.max(0, subtotal + deliveryPrice - discount);
  const totalItems    = cart.reduce((s, i) => s + i.cartQuantity, 0);

  function setField(field: keyof DeliveryForm) {
    return (value: string) => {
      setForm(prev => ({ ...prev, [field]: value }));
      if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
    };
  }

  function validate(): boolean {
    const e: Partial<DeliveryForm> = {};
    if (!form.fullName.trim()) e.fullName = 'Full name is required';
    if (!form.phone.trim()) e.phone = 'Phone number is required';
    else if (!/^(?:\+88)?01[3-9]\d{8}$/.test(form.phone.trim())) e.phone = 'Enter valid BD phone';
    if (!form.division.trim()) e.division = 'Division is required';
    if (!form.district.trim()) e.district = 'District is required';
    if (!form.address.trim()) e.address = 'Full address is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleRemove(id: string) {
    setRemoving(id);
    setTimeout(() => { removeFromCart(id); setRemoving(null); }, 300);
  }

  function handleNext() {
    if (step === 1) setStep(2);
    else if (step === 2 && validate()) setStep(3);
  }

  function handlePlaceOrder() {
    const id = genId();
    setOrderId(id);
    clearCart();
    setOrderSuccess(true);
  }

  function applyCoupon() {
    if (coupon.trim().toUpperCase() === 'WELCOME40') setCouponApplied(true);
  }

  // success screen
  if (orderSuccess) {
    return (
      <div className="bg-slate-50 min-h-screen font-sans">
        <nav className="bg-white border-b border-slate-100 shadow-sm sticky top-0 z-50 h-16 flex items-center justify-center px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#E63946] to-[#C1121F] flex items-center justify-center"><ShoppingCart size={16} color="#fff" /></div>
            <span className="text-lg font-black text-[#0D1B2A] font-serif">Amar<span className="text-[#E63946]">Bazar</span></span>
          </Link>
        </nav>
        <main className="max-w-5xl mx-auto px-4 py-10">
          <FadeIn><OrderSuccess orderId={orderId} total={total} onContinue={() => { setOrderSuccess(false); setStep(1); }} /></FadeIn>
        </main>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen font-sans">

      {/* STEP NAV */}
      <nav className="bg-white border-b border-slate-100 shadow-sm sticky top-0 z-50">
        {/* Brand row */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 border-b border-slate-50">
          <Link href="/" className="flex items-center gap-2 text-slate-500 hover:text-[#E63946] transition-colors text-sm font-semibold">
            <ArrowLeft size={16} /> <span className="hidden sm:inline">Back to shop</span>
          </Link>
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#E63946] to-[#C1121F] flex items-center justify-center"><ShoppingCart size={14} color="#fff" /></div>
            <span className="text-base font-black text-[#0D1B2A] font-serif">Amar<span className="text-[#E63946]">Bazar</span></span>
          </Link>
          <div className="text-xs text-slate-400 font-medium hidden sm:block">Secure Checkout · SSL Encrypted</div>
        </div>

        {/* Steps */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-center">
          <div className="flex items-center gap-0">
            {STEPS.map((s, i) => {
              const idx = (i + 1) as 1 | 2 | 3;
              const active = step === idx;
              const done   = step > idx;
              return (
                <div key={s} className="flex items-center">
                  <button onClick={() => done && setStep(idx)} className={`flex flex-col items-center gap-1 transition-opacity ${active || done ? 'opacity-100' : 'opacity-40'}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[13px] font-bold transition-all duration-300 ${done ? 'bg-emerald-500 text-white' : active ? 'bg-[#E63946] text-white' : 'bg-slate-200 text-slate-500'}`}>
                      {done ? <CheckCircle2 size={15} /> : idx}
                    </div>
                    <span className={`text-[10px] font-semibold ${active ? 'text-[#E63946]' : done ? 'text-emerald-500' : 'text-slate-400'}`}>{s}</span>
                  </button>
                  {i < STEPS.length - 1 && <div className={`w-12 sm:w-16 h-0.5 mx-1 mb-4 transition-all duration-300 ${step > idx ? 'bg-emerald-500' : 'bg-slate-200'}`} />}
                </div>
              );
            })}
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 pb-20">
        <FadeIn>
          <div className="mb-6">
            <h1 className="font-serif text-3xl sm:text-4xl font-extrabold text-[#0D1B2A] leading-tight">
              {step === 1 ? 'Your Cart' : step === 2 ? 'Delivery Options' : 'Payment'}
            </h1>
            {cart.length > 0 && <p className="text-slate-400 text-sm mt-1">{totalItems} item{totalItems !== 1 ? 's' : ''} · ৳{subtotal.toLocaleString()} subtotal</p>}
          </div>
        </FadeIn>

        {cart.length === 0 ? (
          <EmptyCart />
        ) : (
          <div className="flex flex-col lg:flex-row gap-6 items-start">

            {/* ── LEFT PANEL ── */}
            <div className="flex-1 min-w-0 flex flex-col gap-5">

              {/* STEP 1: CART ITEMS */}
              {step === 1 && (
                <FadeIn>
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="font-serif text-xl font-extrabold text-[#0D1B2A]">Cart Items</h2>
                      <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-700 text-[11px] font-bold px-3 py-1 rounded-full">
                        <ShoppingCart size={11} /> {totalItems} items
                      </span>
                    </div>

                    <div className="flex flex-col divide-y divide-slate-50">
                      {cart.map((item: CartItem, i: number) => {
                        const unitPrice = ep(item);
                        const isRemoving = removing === item._id;
                        const wishlisted = wishlist.some((w: Product) => w._id === item._id);
                        return (
                          <div key={item._id} className={`flex gap-4 py-5 transition-all duration-300 ${isRemoving ? 'opacity-0 translate-x-8' : 'opacity-100 translate-x-0'} ${i === 0 ? 'pt-0' : ''}`}>
                            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-slate-50 border border-slate-100 shrink-0">
                              <Image src={item.mediaIds?.[0] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&q=75'} alt={item.name} fill sizes="96px" className="object-cover" />
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-start gap-3 mb-2">
                                <div className="min-w-0">
                                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">{item.category ?? 'Product'}</p>
                                  <h3 className="text-[15px] font-bold text-[#0D1B2A] leading-snug line-clamp-2">{item.name}</h3>
                                </div>
                                <div className="text-right shrink-0">
                                  {item.discountPrice && <span className="block text-[11px] text-slate-300 line-through">৳{item.price.toLocaleString()}</span>}
                                  <span className="text-lg font-black text-[#E63946]">৳{(unitPrice * item.cartQuantity).toLocaleString()}</span>
                                  <span className="block text-[11px] text-slate-400">৳{unitPrice.toLocaleString()} × {item.cartQuantity}</span>
                                </div>
                              </div>

                              <div className="flex items-center justify-between flex-wrap gap-3 mt-3">
                                <div className="flex items-center gap-2 bg-slate-50 rounded-xl p-1 border border-slate-100">
                                  <QtyBtn onClick={() => updateCartQuantity(item._id, item.cartQuantity - 1)} disabled={item.cartQuantity <= 1}><Minus size={13} /></QtyBtn>
                                  <span className="text-sm font-bold text-[#0D1B2A] min-w-[20px] text-center tabular-nums">{item.cartQuantity}</span>
                                  <QtyBtn onClick={() => updateCartQuantity(item._id, item.cartQuantity + 1)}><Plus size={13} /></QtyBtn>
                                </div>
                                <div className="flex gap-2">
                                  <button onClick={() => toggleWishlist(item)} className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border transition-all duration-200 ${wishlisted ? 'bg-red-50 border-red-200 text-[#E63946]' : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-[#E63946] hover:border-red-200 hover:bg-red-50'}`}>
                                    <Heart size={12} className={wishlisted ? 'fill-[#E63946]' : ''} /> Save
                                  </button>
                                  <button onClick={() => handleRemove(item._id)} className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border border-red-100 bg-red-50 text-[#E63946] hover:bg-[#E63946] hover:text-white hover:border-[#E63946] transition-all duration-200">
                                    <Trash2 size={12} /> Remove
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </FadeIn>
              )}

              {/* STEP 2: DELIVERY */}
              {step === 2 && (
                <FadeIn>
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <h2 className="font-serif text-xl font-extrabold text-[#0D1B2A] mb-1">Delivery Address</h2>
                    <p className="text-slate-400 text-sm mb-6">Where should we deliver your order?</p>

                    <div className="grid grid-cols-2 gap-4 mb-8">
                      <Field label="Full Name"    value={form.fullName} onChange={setField('fullName')} error={errors.fullName} />
                      <Field label="Phone"        value={form.phone}    onChange={setField('phone')}    error={errors.phone}    placeholder="+8801XXXXXXXXX" />
                      <Field label="Division"     value={form.division} onChange={setField('division')} error={errors.division} />
                      <Field label="District"     value={form.district} onChange={setField('district')} error={errors.district} />
                      <Field label="Upazila"      value={form.upazila}  onChange={setField('upazila')}  />
                      <div className="col-span-2">
                        <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Full Address <span className="text-[#E63946]">*</span></label>
                        <textarea
                          value={form.address}
                          onChange={e => { setForm(p => ({ ...p, address: e.target.value })); if (errors.address) setErrors(p => ({ ...p, address: '' })); }}
                          placeholder="House / Road / Area..."
                          rows={3}
                          className={`w-full px-4 py-3 rounded-xl border-[1.5px] text-sm text-slate-700 bg-slate-50 outline-none resize-y transition-all duration-200 focus:bg-white focus:border-[#E63946] focus:shadow-[0_0_0_3px_rgba(230,57,70,0.08)] ${errors.address ? 'border-red-300' : 'border-slate-200'}`}
                        />
                        {errors.address && <p className="text-xs text-[#E63946] mt-1">{errors.address}</p>}
                      </div>
                    </div>

                    <h2 className="font-serif text-xl font-extrabold text-[#0D1B2A] mb-5">Delivery Method</h2>
                    <div className="flex flex-col gap-3">
                      {DELIVERY_OPTIONS.map(opt => {
                        const active = delivery === opt.id;
                        return (
                          <button key={opt.id} onClick={() => setDelivery(opt.id)} className={`flex items-center justify-between px-5 py-4 rounded-2xl border-2 text-left transition-all duration-250 cursor-pointer ${active ? 'border-[#E63946] bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
                            <div className="flex items-center gap-4">
                              <div className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all ${active ? 'bg-[#E63946]' : 'bg-slate-100'}`}>
                                <opt.icon size={20} className={active ? 'text-white' : 'text-slate-500'} />
                              </div>
                              <div>
                                <p className={`text-[14px] font-bold ${active ? 'text-[#E63946]' : 'text-[#0D1B2A]'}`}>{opt.label}</p>
                                <p className="text-xs text-slate-400">{opt.duration}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className={`text-base font-black ${active ? 'text-[#E63946]' : 'text-[#0D1B2A]'}`}>৳{opt.price}</span>
                              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${active ? 'border-[#E63946] bg-[#E63946]' : 'border-slate-300'}`}>
                                {active && <div className="w-2 h-2 rounded-full bg-white" />}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </FadeIn>
              )}

              {/* STEP 3: PAYMENT */}
              {step === 3 && (
                <FadeIn>
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <h2 className="font-serif text-xl font-extrabold text-[#0D1B2A] mb-1">Payment Method</h2>
                    <p className="text-slate-400 text-sm mb-6">Choose your preferred payment option</p>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                      {PAYMENT_METHODS.map(m => {
                        const active = payment === m.id;
                        return (
                          <button key={m.id} onClick={() => setPayment(m.id)} className={`flex flex-col items-center gap-2.5 py-5 px-3 rounded-2xl border-2 transition-all duration-200 cursor-pointer ${active ? `${m.border} ${m.bg}` : 'border-slate-200 bg-white hover:border-slate-300'}`}>
                            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${active ? m.bg : 'bg-slate-50'}`}>
                              <m.icon size={22} style={{ color: active ? m.color : '#94A3B8' }} />
                            </div>
                            <span className="text-[12px] font-bold text-center leading-tight" style={{ color: active ? m.color : '#64748B' }}>{m.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Card fields */}
                    {payment === 'card' && (
                      <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 mb-6">
                        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-4">Card Details</p>
                        <div className="flex flex-col gap-3">
                          <input value={cardNumber} onChange={e => setCardNumber(e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim())} placeholder="Card Number" maxLength={19} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-700 bg-white font-mono outline-none focus:border-[#E63946] focus:ring-2 focus:ring-[#E63946]/10 transition-all" />
                          <input value={cardName} onChange={e => setCardName(e.target.value)} placeholder="Cardholder Name" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-700 bg-white outline-none focus:border-[#E63946] focus:ring-2 focus:ring-[#E63946]/10 transition-all" />
                          <div className="grid grid-cols-2 gap-3">
                            <input value={cardExpiry} onChange={e => { const v = e.target.value.replace(/\D/g, '').slice(0, 4); setCardExpiry(v.length > 2 ? v.slice(0, 2) + ' / ' + v.slice(2) : v); }} placeholder="MM / YY" maxLength={7} className="px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-700 bg-white font-mono outline-none focus:border-[#E63946] focus:ring-2 focus:ring-[#E63946]/10 transition-all" />
                            <input value={cardCvv} onChange={e => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="CVV" maxLength={4} type="password" className="px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-700 bg-white font-mono outline-none focus:border-[#E63946] focus:ring-2 focus:ring-[#E63946]/10 transition-all" />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Delivery recap */}
                    <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 mb-6">
                      <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-3">Delivering To</p>
                      <p className="text-[15px] font-bold text-[#0D1B2A]">{form.fullName || '—'}</p>
                      <p className="text-sm text-slate-400 mt-1">{[form.address, form.district, form.division].filter(Boolean).join(', ') || '—'}</p>
                      <p className="text-sm text-slate-400 mt-0.5">{form.phone || '—'}</p>
                    </div>

                    {/* Trust badges */}
                    <div className="flex flex-wrap gap-2">
                      {[{ icon: Shield, label: 'SSL Secured', color: 'text-emerald-500' }, { icon: RotateCcw, label: '7-Day Returns', color: 'text-blue-500' }, { icon: MapPin, label: 'Nationwide', color: 'text-violet-500' }].map(b => (
                        <div key={b.label} className="flex items-center gap-1.5 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
                          <b.icon size={13} className={b.color} />
                          <span className="text-xs font-semibold text-slate-500">{b.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </FadeIn>
              )}

              {/* NAV BUTTONS */}
              <FadeIn delay={0.1}>
                <div className={`flex gap-3 ${step > 1 ? 'justify-between' : 'justify-end'} flex-wrap`}>
                  {step > 1 && (
                    <button onClick={() => setStep((step - 1) as 1 | 2 | 3)} className="flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-600 hover:text-[#E63946] font-bold px-7 py-3.5 rounded-full border-[1.5px] border-slate-200 hover:border-[#E63946] transition-all duration-200">
                      <ArrowLeft size={17} /> Back
                    </button>
                  )}
                  {step < 3 ? (
                    <button onClick={handleNext} className="flex items-center gap-2 bg-[#E63946] hover:bg-[#CC2936] text-white font-bold px-9 py-3.5 rounded-full shadow-[0_8px_24px_rgba(230,57,70,.3)] hover:-translate-y-0.5 transition-all duration-200">
                      {step === 1 ? 'Proceed to Delivery' : 'Proceed to Payment'} <ArrowRight size={17} />
                    </button>
                  ) : (
                    <button onClick={handlePlaceOrder} className="flex items-center gap-2 bg-gradient-to-r from-[#E63946] to-[#C1121F] text-white font-black px-10 py-4 rounded-full shadow-[0_8px_28px_rgba(230,57,70,.35)] hover:-translate-y-0.5 transition-all duration-200 text-[15px]">
                      <CheckCircle2 size={18} /> Place Order · ৳{total.toLocaleString()}
                    </button>
                  )}
                </div>
              </FadeIn>
            </div>

            {/* ── RIGHT SIDEBAR ── */}
            <div className="w-full lg:w-[340px] shrink-0 flex flex-col gap-4">
              <FadeIn delay={0.08}>
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                  <h2 className="font-serif text-xl font-extrabold text-[#0D1B2A] mb-5">Order Summary</h2>

                  {/* Mini product list */}
                  <div className="flex flex-col gap-3 mb-5">
                    {cart.map((item: CartItem) => (
                      <div key={item._id} className="flex items-center gap-3">
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-slate-100 shrink-0">
                          <Image src={item.mediaIds?.[0] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&q=60'} alt={item.name} fill sizes="48px" className="object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] font-semibold text-[#0D1B2A] truncate">{item.name}</p>
                          <p className="text-[11px] text-slate-400">×{item.cartQuantity}</p>
                        </div>
                        <span className="text-[13px] font-bold text-[#0D1B2A] shrink-0">৳{(ep(item) * item.cartQuantity).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>

                  {/* Coupon */}
                  <div className="flex gap-2 mb-5">
                    <div className="relative flex-1">
                      <Tag size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input value={coupon} onChange={e => setCoupon(e.target.value)} placeholder="Coupon code" className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 bg-slate-50 outline-none focus:border-[#E63946] transition-all" />
                    </div>
                    <button onClick={applyCoupon} className={`shrink-0 px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 ${couponApplied ? 'bg-emerald-500 text-white' : 'bg-[#E63946] hover:bg-[#CC2936] text-white'}`}>
                      {couponApplied ? '✓ Applied' : 'Apply'}
                    </button>
                  </div>
                  {couponApplied && <p className="text-xs text-emerald-600 font-semibold -mt-3 mb-4">🎉 WELCOME40 applied — 10% off!</p>}

                  {/* Totals */}
                  <div className="border-t border-dashed border-slate-200 pt-5">
                    <div className="flex justify-between mb-3"><span className="text-sm text-slate-500">Subtotal</span><span className="text-sm font-semibold text-slate-700">৳{subtotal.toLocaleString()}</span></div>
                    <div className="flex justify-between mb-3"><span className="text-sm text-slate-500">Delivery</span><span className="text-sm font-semibold text-slate-700">৳{deliveryPrice}</span></div>
                    {couponApplied && <div className="flex justify-between mb-3"><span className="text-sm text-emerald-600 font-semibold">Discount</span><span className="text-sm font-semibold text-emerald-600">-৳{discount.toLocaleString()}</span></div>}
                    <div className="flex justify-between items-center pt-4 border-t border-slate-100 mt-2">
                      <span className="text-base font-extrabold text-[#0D1B2A]">Total</span>
                      <span className="text-2xl font-black text-[#E63946]">৳{total.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </FadeIn>

              {/* Trust */}
              <FadeIn delay={0.14}>
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-4">Why shop with us?</p>
                  {[
                    { icon: Shield,   color: 'text-emerald-500', bg: 'bg-emerald-50', label: '100% Secure Payments' },
                    { icon: RotateCcw,color: 'text-blue-500',    bg: 'bg-blue-50',    label: '7-Day Easy Returns' },
                    { icon: Truck,    color: 'text-violet-500',  bg: 'bg-violet-50',  label: 'Nationwide Delivery' },
                  ].map(b => (
                    <div key={b.label} className="flex items-center gap-3 mb-3 last:mb-0">
                      <div className={`w-8 h-8 rounded-xl ${b.bg} flex items-center justify-center shrink-0`}><b.icon size={15} className={b.color} /></div>
                      <span className="text-[13px] font-semibold text-slate-600">{b.label}</span>
                    </div>
                  ))}
                </div>
              </FadeIn>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
