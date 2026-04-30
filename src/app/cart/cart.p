Look at the page.tsx 
```
'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  ArrowRight,
  Tag,
  Truck,
  Shield,
  RotateCcw,
  Package,
  MapPin,
  CreditCard,
  Smartphone,
  Banknote,
  X,
  CheckCircle2,
  Heart,
  Sparkles,
  PartyPopper,
} from 'lucide-react';
import { useAppStore, Product } from './store';

// ─── types ────────────────────────────────────────────────────────────────────

interface CartItem extends Product {
  cartQuantity: number;
}

interface CouponResult {
  code: string;
  discount: number;
  type: 'percent' | 'flat';
}

interface DeliveryForm {
  fullName: string;
  phone: string;
  division: string;
  district: string;
  upazila: string;
  address: string;
}

// ─── constants ────────────────────────────────────────────────────────────────

const COUPONS: Record<string, CouponResult> = {
  WELCOME40: { code: 'WELCOME40', discount: 40, type: 'percent' },
  SAVE200: { code: 'SAVE200', discount: 200, type: 'flat' },
  AMARCART: { code: 'AMARCART', discount: 15, type: 'percent' },
};

const DELIVERY_OPTIONS = [
  { id: 'standard', label: 'Standard Delivery', duration: '3–5 business days', price: 80, icon: Package },
  { id: 'express', label: 'Express Delivery', duration: '1–2 business days', price: 150, icon: Truck },
  { id: 'same_day', label: 'Same Day', duration: 'Dhaka only, today', price: 250, icon: Sparkles },
];

const PAYMENT_METHODS = [
  { id: 'cod', label: 'Cash on Delivery', icon: Banknote, color: '#10B981' },
  { id: 'bkash', label: 'bKash', icon: Smartphone, color: '#E2136E' },
  { id: 'nagad', label: 'Nagad', icon: Smartphone, color: '#F7941D' },
  { id: 'card', label: 'Debit / Credit Card', icon: CreditCard, color: '#3B82F6' },
];

const INITIAL_DELIVERY_FORM: DeliveryForm = {
  fullName: '',
  phone: '',
  division: '',
  district: '',
  upazila: '',
  address: '',
};

// ─── helpers ──────────────────────────────────────────────────────────────────

function effectivePrice(product: Product): number {
  return product.discountPrice ?? product.price;
}

function generateOrderId(): string {
  return 'AC-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
}

// ─── sub-components ───────────────────────────────────────────────────────────

function FadeIn({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ob = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setVisible(true);
      },
      { threshold: 0.05 },
    );
    ob.observe(el);
    return () => ob.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(24px)',
        transition: `opacity .55s ease ${delay}s, transform .55s ease ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}

function QtyButton({ onClick, children, disabled }: { onClick: () => void; children: React.ReactNode; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        width: 32,
        height: 32,
        borderRadius: 10,
        border: '1.5px solid #E2E8F0',
        background: disabled ? '#F8FAFC' : '#fff',
        cursor: disabled ? 'not-allowed' : 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: disabled ? '#CBD5E1' : '#475569',
        transition: 'all .2s',
        flexShrink: 0,
      }}
      onMouseEnter={e => {
        if (!disabled) {
          (e.currentTarget as HTMLButtonElement).style.background = '#E63946';
          (e.currentTarget as HTMLButtonElement).style.borderColor = '#E63946';
          (e.currentTarget as HTMLButtonElement).style.color = '#fff';
        }
      }}
      onMouseLeave={e => {
        if (!disabled) {
          (e.currentTarget as HTMLButtonElement).style.background = '#fff';
          (e.currentTarget as HTMLButtonElement).style.borderColor = '#E2E8F0';
          (e.currentTarget as HTMLButtonElement).style.color = '#475569';
        }
      }}
    >
      {children}
    </button>
  );
}

// ─── empty state ──────────────────────────────────────────────────────────────

function EmptyCart() {
  return (
    <div style={{ textAlign: 'center', padding: '80px 24px' }}>
      <div
        style={{
          width: 120,
          height: 120,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #FEF2F2, #FFF5F5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 32px',
          border: '2px dashed #FECACA',
        }}
      >
        <ShoppingCart size={48} color="#E63946" strokeWidth={1.5} />
      </div>
      <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, fontWeight: 800, color: '#0D1B2A', marginBottom: 12 }}>Your cart is empty</h2>
      <p style={{ color: '#94A3B8', fontSize: 15, lineHeight: 1.7, maxWidth: 340, margin: '0 auto 36px' }}>
        Looks like you haven&apos;t added anything yet. Discover 1000+ amazing products waiting for you.
      </p>
      <Link
        href="/"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          background: '#E63946',
          color: '#fff',
          borderRadius: 50,
          padding: '14px 36px',
          fontWeight: 700,
          fontSize: 15,
          textDecoration: 'none',
          boxShadow: '0 8px 24px rgba(230,57,70,.3)',
        }}
      >
        <ArrowLeft size={18} /> Start Shopping
      </Link>
    </div>
  );
}

// ─── order success ────────────────────────────────────────────────────────────

function OrderSuccess({ orderId, total, onContinue }: { orderId: string; total: number; onContinue: () => void }) {
  return (
    <div style={{ textAlign: 'center', padding: '80px 24px', maxWidth: 560, margin: '0 auto' }}>
      <div
        style={{
          width: 120,
          height: 120,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #ECFDF5, #D1FAE5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 28px',
          border: '2px solid #A7F3D0',
          boxShadow: '0 12px 40px rgba(16,185,129,.2)',
        }}
      >
        <PartyPopper size={52} color="#10B981" strokeWidth={1.5} />
      </div>
      <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, fontWeight: 800, color: '#0D1B2A', marginBottom: 10 }}>Order Placed! 🎉</h2>
      <p style={{ color: '#64748B', fontSize: 15, lineHeight: 1.7, marginBottom: 6 }}>Thank you for shopping with Amar Cart.</p>
      <p style={{ color: '#94A3B8', fontSize: 13, marginBottom: 32 }}>A confirmation will be sent to your phone shortly.</p>

      <div
        style={{
          background: '#F8FAFC',
          borderRadius: 20,
          padding: '24px 32px',
          border: '1.5px dashed #CBD5E1',
          marginBottom: 32,
          display: 'inline-block',
          minWidth: 280,
        }}
      >
        <p style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>Order ID</p>
        <p style={{ fontSize: 20, fontWeight: 900, color: '#0D1B2A', fontFamily: 'monospace', marginBottom: 16 }}>{orderId}</p>
        <p style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Total Paid</p>
        <p style={{ fontSize: 28, fontWeight: 900, color: '#E63946' }}>৳{total.toLocaleString()}</p>
      </div>

      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link
          href="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            background: '#E63946',
            color: '#fff',
            borderRadius: 50,
            padding: '14px 32px',
            fontWeight: 700,
            fontSize: 15,
            textDecoration: 'none',
            boxShadow: '0 8px 24px rgba(230,57,70,.3)',
          }}
        >
          <ArrowLeft size={18} /> Continue Shopping
        </Link>
        <button
          onClick={onContinue}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            background: '#fff',
            color: '#64748B',
            borderRadius: 50,
            padding: '14px 32px',
            fontWeight: 700,
            fontSize: 15,
            border: '1.5px solid #E2E8F0',
            cursor: 'pointer',
          }}
        >
          View Cart
        </button>
      </div>
    </div>
  );
}

// ─── delivery form field ──────────────────────────────────────────────────────

function FormField({
  label,
  value,
  onChange,
  placeholder,
  error,
  span,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  error?: string;
  span?: '2';
}) {
  return (
    <div style={{ gridColumn: span === '2' ? '1 / -1' : undefined }}>
      <label
        style={{
          fontSize: 12,
          fontWeight: 700,
          color: '#64748B',
          display: 'block',
          marginBottom: 6,
          textTransform: 'uppercase',
          letterSpacing: 0.5,
        }}
      >
        {label} <span style={{ color: '#E63946' }}>*</span>
      </label>
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder ?? `Enter ${label}`}
        style={{
          width: '100%',
          padding: '12px 16px',
          borderRadius: 12,
          border: `1.5px solid ${error ? '#FCA5A5' : '#E2E8F0'}`,
          fontSize: 14,
          color: '#334155',
          background: '#F8FAFC',
          transition: 'border-color .2s',
          fontFamily: 'inherit',
        }}
        onFocus={e => (e.target.style.borderColor = '#E63946')}
        onBlur={e => (e.target.style.borderColor = error ? '#FCA5A5' : '#E2E8F0')}
      />
      {error && <p style={{ fontSize: 12, color: '#E63946', marginTop: 4 }}>{error}</p>}
    </div>
  );
}

// ─── main page ────────────────────────────────────────────────────────────────

export default function CartPage() {
  const { cart, removeFromCart, updateCartQuantity, wishlist, toggleWishlist, clearCart } = useAppStore();

  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<CouponResult | null>(null);
  const [couponError, setCouponError] = useState('');
  const [delivery, setDelivery] = useState('standard');
  const [payment, setPayment] = useState('cod');
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [removing, setRemoving] = useState<string | null>(null);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderId, setOrderId] = useState('');

  // Delivery address form state
  const [form, setForm] = useState<DeliveryForm>(INITIAL_DELIVERY_FORM);
  const [formErrors, setFormErrors] = useState<Partial<DeliveryForm>>({});

  // Card details state
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const deliveryPrice = DELIVERY_OPTIONS.find(d => d.id === delivery)?.price ?? 80;
  const subtotal = cart.reduce((sum, item) => sum + effectivePrice(item) * item.cartQuantity, 0);
  const couponDiscount = appliedCoupon
    ? appliedCoupon.type === 'percent'
      ? Math.round((subtotal * appliedCoupon.discount) / 100)
      : appliedCoupon.discount
    : 0;
  const total = Math.max(0, subtotal - couponDiscount + deliveryPrice);
  const totalItems = cart.reduce((s, i) => s + i.cartQuantity, 0);

  function updateField(field: keyof DeliveryForm) {
    return (value: string) => {
      setForm(prev => ({ ...prev, [field]: value }));
      if (formErrors[field]) setFormErrors(prev => ({ ...prev, [field]: '' }));
    };
  }

  function validateDeliveryForm(): boolean {
    const errors: Partial<DeliveryForm> = {};
    if (!form.fullName.trim()) errors.fullName = 'Full name is required';
    if (!form.phone.trim()) errors.phone = 'Phone number is required';
    else if (!/^(?:\+88)?01[3-9]\d{8}$/.test(form.phone.trim())) errors.phone = 'Enter a valid BD phone number';
    if (!form.division.trim()) errors.division = 'Division is required';
    if (!form.district.trim()) errors.district = 'District is required';
    if (!form.address.trim()) errors.address = 'Full address is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function handleRemove(id: string) {
    setRemoving(id);
    setTimeout(() => {
      removeFromCart(id);
      setRemoving(null);
    }, 300);
  }

  function applyCoupon() {
    const found = COUPONS[couponCode.trim().toUpperCase()];
    if (found) {
      setAppliedCoupon(found);
      setCouponError('');
    } else {
      setCouponError('Invalid coupon code. Try WELCOME40 or SAVE200.');
      setAppliedCoupon(null);
    }
  }

  function handleNextStep() {
    if (step === 1) {
      setStep(2);
    } else if (step === 2) {
      if (validateDeliveryForm()) setStep(3);
    }
  }

  function handlePlaceOrder() {
    const id = generateOrderId();
    setOrderId(id);
    clearCart();
    setOrderSuccess(true);
  }

  const STEPS = ['Cart', 'Delivery', 'Payment'];

  // ── Order success screen ──
  if (orderSuccess) {
    return (
      <div style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif", background: '#F8FAFC', minHeight: '100vh' }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700;800;900&family=Playfair+Display:wght@700;800&display=swap');
          * { box-sizing: border-box; }
        `}</style>
        <div style={{ background: '#1D3557', color: 'rgba(255,255,255,0.7)', fontSize: 12, padding: '8px 24px', textAlign: 'center' }}>
          🚚 Free delivery on orders over ৳2000 &nbsp;|&nbsp; Cash on Delivery available nationwide
        </div>
        <nav style={{ background: '#fff', borderBottom: '1px solid #F1F5F9', boxShadow: '0 2px 20px rgba(0,0,0,0.05)' }}>
          <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px', height: 72, display: 'flex', alignItems: 'center' }}>
            <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  background: 'linear-gradient(135deg,#E63946,#C1121F)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(230,57,70,.3)',
                }}
              >
                <ShoppingCart size={20} color="#fff" />
              </div>
              <div>
                <span style={{ fontSize: 20, fontWeight: 900, color: '#0D1B2A', fontFamily: "'Playfair Display',serif" }}>Amar</span>
                <span style={{ fontSize: 20, fontWeight: 900, color: '#E63946', fontFamily: "'Playfair Display',serif" }}>Cart</span>
              </div>
            </Link>
          </div>
        </nav>
        <main style={{ maxWidth: 1280, margin: '0 auto', padding: '40px 24px 80px' }}>
          <FadeIn>
            <OrderSuccess
              orderId={orderId}
              total={total}
              onContinue={() => {
                setOrderSuccess(false);
                setStep(1);
              }}
            />
          </FadeIn>
        </main>
      </div>
    );
  }

  return (
    <div className="pt-[80px]" style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif", background: '#F8FAFC', minHeight: '100vh' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700;800;900&family=Playfair+Display:wght@700;800&display=swap');
        * { box-sizing: border-box; }
        input:focus, textarea:focus { outline: none; }
        .step-btn { background: none; border: none; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 6px; }
        .card { background: #fff; border-radius: 24px; border: 1px solid #F1F5F9; padding: 28px; }
        .cart-row { transition: opacity .3s, transform .3s; }
        .cart-row.removing { opacity: 0; transform: translateX(40px); }
        .section-title { font-family: 'Playfair Display', serif; font-size: clamp(18px,3vw,24px); font-weight: 800; color: #0D1B2A; }
        .tag-pill { display: inline-flex; align-items: center; gap: 5px; background: #FEF3C7; color: #92400E; font-size: 11px; font-weight: 700; padding: 4px 12px; border-radius: 50px; }
        @media (max-width: 768px) { .layout { flex-direction: column !important; } .sidebar { width: 100% !important; } }
      `}</style>

      {/* ── TOP BAR ── */}
      <div style={{ background: '#1D3557', color: 'rgba(255,255,255,0.7)', fontSize: 12, padding: '8px 24px', textAlign: 'center' }}>
        🚚 Free delivery on orders over ৳2000 &nbsp;|&nbsp; Cash on Delivery available nationwide
      </div>

      {/* ── NAVBAR ── */}
      <nav style={{ background: '#fff', borderBottom: '1px solid #F1F5F9', boxShadow: '0 2px 20px rgba(0,0,0,0.05)', position: 'sticky', top: 0, zIndex: 50 }}>
        <div
          style={{
            maxWidth: 1280,
            margin: '0 auto',
            padding: '0 24px',
            height: 72,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', flexShrink: 0 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: 'linear-gradient(135deg,#E63946,#C1121F)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(230,57,70,.3)',
              }}
            >
              <ShoppingCart size={20} color="#fff" />
            </div>
            <div>
              <span style={{ fontSize: 20, fontWeight: 900, color: '#0D1B2A', fontFamily: "'Playfair Display',serif" }}>Amar</span>
              <span style={{ fontSize: 20, fontWeight: 900, color: '#E63946', fontFamily: "'Playfair Display',serif" }}>Cart</span>
            </div>
          </Link>

          {/* step indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
            {STEPS.map((s, i) => {
              const idx = (i + 1) as 1 | 2 | 3;
              const active = step === idx;
              const done = step > idx;
              return (
                <div key={s} style={{ display: 'flex', alignItems: 'center' }}>
                  <button className="step-btn" onClick={() => done && setStep(idx)} style={{ opacity: active || done ? 1 : 0.45 }}>
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        background: done ? '#10B981' : active ? '#E63946' : '#E2E8F0',
                        color: done || active ? '#fff' : '#94A3B8',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 13,
                        fontWeight: 700,
                        transition: 'all .3s',
                      }}
                    >
                      {done ? <CheckCircle2 size={16} /> : idx}
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 600, color: active ? '#E63946' : done ? '#10B981' : '#94A3B8' }}>{s}</span>
                  </button>
                  {i < STEPS.length - 1 && (
                    <div style={{ width: 48, height: 2, background: step > idx ? '#10B981' : '#E2E8F0', margin: '0 4px 16px', transition: 'background .3s' }} />
                  )}
                </div>
              );
            })}
          </div>

          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#64748B', textDecoration: 'none', fontSize: 14, fontWeight: 500 }}>
            <ArrowLeft size={16} /> Continue Shopping
          </Link>
        </div>
      </nav>

      <main style={{ maxWidth: 1280, margin: '0 auto', padding: '40px 24px 80px' }}>
        <FadeIn>
          <div style={{ marginBottom: 32 }}>
            <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 'clamp(28px,4vw,40px)', fontWeight: 800, color: '#0D1B2A', lineHeight: 1.15 }}>
              {step === 1 ? 'Your Cart' : step === 2 ? 'Delivery Options' : 'Payment'}
            </h1>
            {cart.length > 0 && (
              <p style={{ color: '#94A3B8', fontSize: 14, marginTop: 6 }}>
                {totalItems} item{totalItems !== 1 ? 's' : ''} · ৳{subtotal.toLocaleString()} subtotal
              </p>
            )}
          </div>
        </FadeIn>

        {cart.length === 0 ? (
          <EmptyCart />
        ) : (
          <div className="layout" style={{ display: 'flex', gap: 28, alignItems: 'flex-start' }}>
            {/* ═══════════════════ LEFT COLUMN ═══════════════════ */}
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* ── STEP 1: CART ITEMS ── */}
              {step === 1 && (
                <FadeIn>
                  <div className="card">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                      <h2 className="section-title">Cart Items</h2>
                      <span className="tag-pill">
                        <ShoppingCart size={11} /> {totalItems} items
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                      {cart.map((item: CartItem, i: number) => {
                        const unitPrice = effectivePrice(item);
                        const isRemoving = removing === item._id;
                        return (
                          <div
                            key={item._id}
                            className={`cart-row${isRemoving ? ' removing' : ''}`}
                            style={{
                              display: 'flex',
                              gap: 16,
                              alignItems: 'flex-start',
                              padding: '20px 0',
                              borderBottom: i < cart.length - 1 ? '1px solid #F1F5F9' : 'none',
                            }}
                          >
                            {/* image */}
                            <div
                              style={{
                                width: 88,
                                height: 88,
                                borderRadius: 16,
                                overflow: 'hidden',
                                background: '#F8FAFC',
                                flexShrink: 0,
                                border: '1px solid #F1F5F9',
                                position: 'relative',
                              }}
                            >
                              <Image
                                src={item.mediaIds?.[0] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&q=75'}
                                alt={item.name}
                                fill
                                sizes="88px"
                                style={{ objectFit: 'cover' }}
                              />
                            </div>

                            {/* details */}
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                                <div style={{ minWidth: 0 }}>
                                  <p style={{ fontSize: 10, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>
                                    {item.category ?? 'Product'}
                                  </p>
                                  <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0D1B2A', lineHeight: 1.35, margin: 0 }}>{item.name}</h3>
                                </div>
                                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                                  {item.discountPrice && (
                                    <span style={{ display: 'block', fontSize: 11, color: '#CBD5E1', textDecoration: 'line-through' }}>
                                      ৳{item.price.toLocaleString()}
                                    </span>
                                  )}
                                  <span style={{ fontSize: 18, fontWeight: 900, color: '#E63946' }}>৳{(unitPrice * item.cartQuantity).toLocaleString()}</span>
                                  <span style={{ display: 'block', fontSize: 11, color: '#94A3B8' }}>
                                    ৳{unitPrice.toLocaleString()} × {item.cartQuantity}
                                  </span>
                                </div>
                              </div>

                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 14, flexWrap: 'wrap', gap: 10 }}>
                                {/* qty */}
                                <div
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    background: '#F8FAFC',
                                    borderRadius: 12,
                                    padding: '4px',
                                    border: '1px solid #F1F5F9',
                                  }}
                                >
                                  <QtyButton onClick={() => updateCartQuantity(item._id, item.cartQuantity - 1)} disabled={item.cartQuantity <= 1}>
                                    <Minus size={13} />
                                  </QtyButton>
                                  <span style={{ fontSize: 14, fontWeight: 700, color: '#0D1B2A', minWidth: 24, textAlign: 'center' }}>
                                    {item.cartQuantity}
                                  </span>
                                  <QtyButton onClick={() => updateCartQuantity(item._id, item.cartQuantity + 1)}>
                                    <Plus size={13} />
                                  </QtyButton>
                                </div>

                                {/* actions */}
                                <div style={{ display: 'flex', gap: 8 }}>
                                  <button
                                    onClick={() => toggleWishlist(item)}
                                    style={{
                                      background: wishlist.some((w: Product) => w._id === item._id) ? '#FEF2F2' : '#F8FAFC',
                                      border: '1px solid #F1F5F9',
                                      borderRadius: 10,
                                      padding: '6px 12px',
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: 5,
                                      cursor: 'pointer',
                                      fontSize: 12,
                                      fontWeight: 600,
                                      color: wishlist.some((w: Product) => w._id === item._id) ? '#E63946' : '#94A3B8',
                                      transition: 'all .2s',
                                    }}
                                  >
                                    <Heart size={13} style={{ fill: wishlist.some((w: Product) => w._id === item._id) ? '#E63946' : 'none' }} />
                                    Save
                                  </button>
                                  <button
                                    onClick={() => handleRemove(item._id)}
                                    style={{
                                      background: '#FEF2F2',
                                      border: '1px solid #FECACA',
                                      borderRadius: 10,
                                      padding: '6px 12px',
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: 5,
                                      cursor: 'pointer',
                                      fontSize: 12,
                                      fontWeight: 600,
                                      color: '#E63946',
                                      transition: 'all .2s',
                                    }}
                                    onMouseEnter={e => {
                                      (e.currentTarget as HTMLButtonElement).style.background = '#E63946';
                                      (e.currentTarget as HTMLButtonElement).style.color = '#fff';
                                    }}
                                    onMouseLeave={e => {
                                      (e.currentTarget as HTMLButtonElement).style.background = '#FEF2F2';
                                      (e.currentTarget as HTMLButtonElement).style.color = '#E63946';
                                    }}
                                  >
                                    <Trash2 size={13} /> Remove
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

              {/* ── STEP 2: DELIVERY ── */}
              {step === 2 && (
                <FadeIn>
                  <div className="card">
                    <h2 className="section-title" style={{ marginBottom: 8 }}>
                      Delivery Address
                    </h2>
                    <p style={{ color: '#94A3B8', fontSize: 13, marginBottom: 24 }}>Where should we deliver your order?</p>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 28 }}>
                      <FormField label="Full Name" value={form.fullName} onChange={updateField('fullName')} error={formErrors.fullName} />
                      <FormField
                        label="Phone Number"
                        value={form.phone}
                        onChange={updateField('phone')}
                        placeholder="+8801XXXXXXXXX"
                        error={formErrors.phone}
                      />
                      <FormField label="Division" value={form.division} onChange={updateField('division')} error={formErrors.division} />
                      <FormField label="District" value={form.district} onChange={updateField('district')} error={formErrors.district} />
                      <FormField label="Upazila" value={form.upazila} onChange={updateField('upazila')} />

                      <div style={{ gridColumn: '1 / -1' }}>
                        <label
                          style={{
                            fontSize: 12,
                            fontWeight: 700,
                            color: '#64748B',
                            display: 'block',
                            marginBottom: 6,
                            textTransform: 'uppercase',
                            letterSpacing: 0.5,
                          }}
                        >
                          Full Address <span style={{ color: '#E63946' }}>*</span>
                        </label>
                        <textarea
                          value={form.address}
                          onChange={e => {
                            setForm(prev => ({ ...prev, address: e.target.value }));
                            if (formErrors.address) setFormErrors(prev => ({ ...prev, address: '' }));
                          }}
                          placeholder="House/Road/Area..."
                          rows={3}
                          style={{
                            width: '100%',
                            padding: '12px 16px',
                            borderRadius: 12,
                            border: `1.5px solid ${formErrors.address ? '#FCA5A5' : '#E2E8F0'}`,
                            fontSize: 14,
                            color: '#334155',
                            background: '#F8FAFC',
                            resize: 'vertical',
                            transition: 'border-color .2s',
                            fontFamily: 'inherit',
                          }}
                          onFocus={e => (e.target.style.borderColor = '#E63946')}
                          onBlur={e => (e.target.style.borderColor = formErrors.address ? '#FCA5A5' : '#E2E8F0')}
                        />
                        {formErrors.address && <p style={{ fontSize: 12, color: '#E63946', marginTop: 4 }}>{formErrors.address}</p>}
                      </div>
                    </div>

                    <h2 className="section-title" style={{ marginBottom: 20 }}>
                      Delivery Method
                    </h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {DELIVERY_OPTIONS.map(opt => {
                        const active = delivery === opt.id;
                        return (
                          <button
                            key={opt.id}
                            onClick={() => setDelivery(opt.id)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '16px 20px',
                              borderRadius: 16,
                              cursor: 'pointer',
                              textAlign: 'left',
                              border: active ? '2px solid #E63946' : '1.5px solid #E2E8F0',
                              background: active ? '#FEF2F2' : '#fff',
                              transition: 'all .25s',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                              <div
                                style={{
                                  width: 42,
                                  height: 42,
                                  borderRadius: 12,
                                  background: active ? '#E63946' : '#F1F5F9',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  transition: 'background .25s',
                                }}
                              >
                                <opt.icon size={20} color={active ? '#fff' : '#64748B'} />
                              </div>
                              <div>
                                <p style={{ fontSize: 14, fontWeight: 700, color: active ? '#E63946' : '#0D1B2A', margin: 0 }}>{opt.label}</p>
                                <p style={{ fontSize: 12, color: '#94A3B8', margin: 0 }}>{opt.duration}</p>
                              </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <span style={{ fontSize: 15, fontWeight: 800, color: active ? '#E63946' : '#0D1B2A' }}>৳{opt.price}</span>
                              <div
                                style={{
                                  width: 20,
                                  height: 20,
                                  borderRadius: '50%',
                                  border: `2px solid ${active ? '#E63946' : '#CBD5E1'}`,
                                  background: active ? '#E63946' : 'transparent',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  transition: 'all .25s',
                                  flexShrink: 0,
                                }}
                              >
                                {active && <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#fff' }} />}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </FadeIn>
              )}

              {/* ── STEP 3: PAYMENT ── */}
              {step === 3 && (
                <FadeIn>
                  <div className="card">
                    <h2 className="section-title" style={{ marginBottom: 8 }}>
                      Payment Method
                    </h2>
                    <p style={{ color: '#94A3B8', fontSize: 13, marginBottom: 24 }}>Choose your preferred payment option</p>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: 12, marginBottom: 28 }}>
                      {PAYMENT_METHODS.map(m => {
                        const active = payment === m.id;
                        return (
                          <button
                            key={m.id}
                            onClick={() => setPayment(m.id)}
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              gap: 10,
                              padding: '20px 16px',
                              borderRadius: 16,
                              cursor: 'pointer',
                              border: active ? `2px solid ${m.color}` : '1.5px solid #E2E8F0',
                              background: active ? m.color + '12' : '#fff',
                              transition: 'all .25s',
                            }}
                          >
                            <div
                              style={{
                                width: 44,
                                height: 44,
                                borderRadius: 14,
                                background: active ? m.color + '20' : '#F8FAFC',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <m.icon size={22} color={active ? m.color : '#94A3B8'} />
                            </div>
                            <span style={{ fontSize: 13, fontWeight: 700, color: active ? m.color : '#475569', textAlign: 'center' }}>{m.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {payment === 'card' && (
                      <div style={{ background: '#F8FAFC', borderRadius: 16, padding: 20, border: '1.5px solid #E2E8F0', marginBottom: 24 }}>
                        <p style={{ fontSize: 12, fontWeight: 700, color: '#64748B', marginBottom: 14, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                          Card Details
                        </p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                          <input
                            value={cardNumber}
                            onChange={e =>
                              setCardNumber(
                                e.target.value
                                  .replace(/\D/g, '')
                                  .slice(0, 16)
                                  .replace(/(.{4})/g, '$1 ')
                                  .trim(),
                              )
                            }
                            placeholder="Card Number"
                            maxLength={19}
                            style={{
                              width: '100%',
                              padding: '12px 16px',
                              borderRadius: 12,
                              border: '1.5px solid #E2E8F0',
                              fontSize: 14,
                              color: '#334155',
                              background: '#fff',
                              fontFamily: 'monospace',
                            }}
                            onFocus={e => (e.target.style.borderColor = '#E63946')}
                            onBlur={e => (e.target.style.borderColor = '#E2E8F0')}
                          />
                          <input
                            value={cardName}
                            onChange={e => setCardName(e.target.value)}
                            placeholder="Cardholder Name"
                            style={{
                              width: '100%',
                              padding: '12px 16px',
                              borderRadius: 12,
                              border: '1.5px solid #E2E8F0',
                              fontSize: 14,
                              color: '#334155',
                              background: '#fff',
                              fontFamily: 'inherit',
                            }}
                            onFocus={e => (e.target.style.borderColor = '#E63946')}
                            onBlur={e => (e.target.style.borderColor = '#E2E8F0')}
                          />
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                            <input
                              value={cardExpiry}
                              onChange={e => {
                                const v = e.target.value.replace(/\D/g, '').slice(0, 4);
                                setCardExpiry(v.length > 2 ? v.slice(0, 2) + ' / ' + v.slice(2) : v);
                              }}
                              placeholder="MM / YY"
                              maxLength={7}
                              style={{
                                padding: '12px 16px',
                                borderRadius: 12,
                                border: '1.5px solid #E2E8F0',
                                fontSize: 14,
                                color: '#334155',
                                background: '#fff',
                                fontFamily: 'monospace',
                              }}
                              onFocus={e => (e.target.style.borderColor = '#E63946')}
                              onBlur={e => (e.target.style.borderColor = '#E2E8F0')}
                            />
                            <input
                              value={cardCvv}
                              onChange={e => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                              placeholder="CVV"
                              maxLength={4}
                              style={{
                                padding: '12px 16px',
                                borderRadius: 12,
                                border: '1.5px solid #E2E8F0',
                                fontSize: 14,
                                color: '#334155',
                                background: '#fff',
                                fontFamily: 'monospace',
                              }}
                              onFocus={e => (e.target.style.borderColor = '#E63946')}
                              onBlur={e => (e.target.style.borderColor = '#E2E8F0')}
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Delivery summary on step 3 */}
                    <div style={{ background: '#F8FAFC', borderRadius: 16, padding: '16px 20px', border: '1.5px solid #E2E8F0', marginBottom: 20 }}>
                      <p style={{ fontSize: 12, fontWeight: 700, color: '#64748B', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                        Delivering To
                      </p>
                      <p style={{ fontSize: 14, fontWeight: 600, color: '#0D1B2A', margin: 0 }}>{form.fullName || '—'}</p>
                      <p style={{ fontSize: 13, color: '#94A3B8', margin: '4px 0 0' }}>
                        {[form.address, form.district, form.division].filter(Boolean).join(', ') || '—'}
                      </p>
                      <p style={{ fontSize: 13, color: '#94A3B8', margin: '2px 0 0' }}>{form.phone || '—'}</p>
                    </div>

                    {/* trust badges */}
                    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                      {[
                        { icon: Shield, label: 'SSL Secured', color: '#10B981' },
                        { icon: RotateCcw, label: '7-Day Returns', color: '#3B82F6' },
                        { icon: MapPin, label: 'Nationwide', color: '#8B5CF6' },
                      ].map(b => (
                        <div
                          key={b.label}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                            background: '#F8FAFC',
                            borderRadius: 10,
                            padding: '8px 14px',
                            border: '1px solid #F1F5F9',
                          }}
                        >
                          <b.icon size={14} color={b.color} />
                          <span style={{ fontSize: 12, fontWeight: 600, color: '#64748B' }}>{b.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </FadeIn>
              )}

              {/* ── STEP NAV BUTTONS ── */}
              <FadeIn delay={0.1}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                  {step > 1 ? (
                    <button
                      onClick={() => setStep((step - 1) as 1 | 2 | 3)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        background: '#fff',
                        border: '1.5px solid #E2E8F0',
                        borderRadius: 50,
                        padding: '14px 28px',
                        fontWeight: 700,
                        fontSize: 14,
                        cursor: 'pointer',
                        color: '#64748B',
                        transition: 'all .2s',
                      }}
                      onMouseEnter={e => {
                        (e.currentTarget as HTMLButtonElement).style.borderColor = '#E63946';
                        (e.currentTarget as HTMLButtonElement).style.color = '#E63946';
                      }}
                      onMouseLeave={e => {
                        (e.currentTarget as HTMLButtonElement).style.borderColor = '#E2E8F0';
                        (e.currentTarget as HTMLButtonElement).style.color = '#64748B';
                      }}
                    >
                      <ArrowLeft size={17} /> Back
                    </button>
                  ) : (
                    <Link
                      href="/"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        background: '#fff',
                        border: '1.5px solid #E2E8F0',
                        borderRadius: 50,
                        padding: '14px 28px',
                        fontWeight: 700,
                        fontSize: 14,
                        textDecoration: 'none',
                        color: '#64748B',
                      }}
                    >
                      <ArrowLeft size={17} /> Continue Shopping
                    </Link>
                  )}

                  {step < 3 ? (
                    <button
                      onClick={handleNextStep}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        background: '#E63946',
                        border: 'none',
                        borderRadius: 50,
                        padding: '14px 36px',
                        fontWeight: 700,
                        fontSize: 14,
                        cursor: 'pointer',
                        color: '#fff',
                        boxShadow: '0 8px 24px rgba(230,57,70,.3)',
                        transition: 'all .25s',
                      }}
                      onMouseEnter={e => {
                        (e.currentTarget as HTMLButtonElement).style.background = '#CC2936';
                        (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-2px)';
                      }}
                      onMouseLeave={e => {
                        (e.currentTarget as HTMLButtonElement).style.background = '#E63946';
                        (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)';
                      }}
                    >
                      {step === 1 ? 'Proceed to Delivery' : 'Proceed to Payment'} <ArrowRight size={17} />
                    </button>
                  ) : (
                    <button
                      onClick={handlePlaceOrder}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        background: 'linear-gradient(135deg,#E63946,#C1121F)',
                        border: 'none',
                        borderRadius: 50,
                        padding: '14px 40px',
                        fontWeight: 800,
                        fontSize: 15,
                        cursor: 'pointer',
                        color: '#fff',
                        boxShadow: '0 8px 28px rgba(230,57,70,.35)',
                        transition: 'all .25s',
                      }}
                      onMouseEnter={e => ((e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-2px)')}
                      onMouseLeave={e => ((e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)')}
                    >
                      <CheckCircle2 size={18} /> Place Order — ৳{total.toLocaleString()}
                    </button>
                  )}
                </div>
              </FadeIn>
            </div>

            {/* ═══════════════════ SIDEBAR ═══════════════════ */}
            <div className="sidebar" style={{ width: 360, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* order summary */}
              <FadeIn delay={0.08}>
                <div className="card">
                  <h2 className="section-title" style={{ marginBottom: 20 }}>
                    Order Summary
                  </h2>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
                    {cart.map((item: CartItem) => (
                      <div key={item._id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div
                          style={{
                            width: 48,
                            height: 48,
                            borderRadius: 12,
                            overflow: 'hidden',
                            flexShrink: 0,
                            position: 'relative',
                            border: '1px solid #F1F5F9',
                          }}
                        >
                          <Image
                            src={item.mediaIds?.[0] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&q=60'}
                            alt={item.name}
                            fill
                            sizes="48px"
                            style={{ objectFit: 'cover' }}
                          />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p
                            style={{
                              fontSize: 13,
                              fontWeight: 600,
                              color: '#0D1B2A',
                              margin: 0,
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {item.name}
                          </p>
                          <p style={{ fontSize: 12, color: '#94A3B8', margin: 0 }}>x{item.cartQuantity}</p>
                        </div>
                        <span style={{ fontSize: 13, fontWeight: 700, color: '#0D1B2A', flexShrink: 0 }}>
                          ৳{(effectivePrice(item) * item.cartQuantity).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div style={{ borderTop: '1.5px dashed #E2E8F0', paddingTop: 20 }}>
                    {[
                      { label: 'Subtotal', value: `৳${subtotal.toLocaleString()}`, muted: false },
                      { label: 'Delivery', value: `৳${deliveryPrice}`, muted: false },
                      ...(couponDiscount > 0 ? [{ label: `Coupon (${appliedCoupon?.code})`, value: `−৳${couponDiscount.toLocaleString()}`, muted: true }] : []),
                    ].map(row => (
                      <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                        <span style={{ fontSize: 14, color: '#64748B' }}>{row.label}</span>
                        <span style={{ fontSize: 14, fontWeight: 600, color: row.muted ? '#10B981' : '#334155' }}>{row.value}</span>
                      </div>
                    ))}
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 0 0', borderTop: '1.5px solid #F1F5F9', marginTop: 8 }}>
                      <span style={{ fontSize: 16, fontWeight: 800, color: '#0D1B2A' }}>Total</span>
                      <span style={{ fontSize: 22, fontWeight: 900, color: '#E63946' }}>৳{total.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </FadeIn>

              {/* coupon */}
              <FadeIn delay={0.12}>
                <div className="card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                    <Tag size={16} color="#E63946" />
                    <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0D1B2A', margin: 0 }}>Coupon Code</h3>
                  </div>

                  {appliedCoupon ? (
                    <div
                      style={{
                        background: '#ECFDF5',
                        borderRadius: 14,
                        padding: '14px 16px',
                        border: '1.5px solid #A7F3D0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div>
                        <p style={{ fontSize: 13, fontWeight: 800, color: '#065F46', margin: 0 }}>{appliedCoupon.code}</p>
                        <p style={{ fontSize: 12, color: '#059669', margin: 0 }}>
                          {appliedCoupon.type === 'percent' ? `${appliedCoupon.discount}% off` : `৳${appliedCoupon.discount} off`} applied!
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setAppliedCoupon(null);
                          setCouponCode('');
                        }}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#059669' }}
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <input
                          value={couponCode}
                          onChange={e => {
                            setCouponCode(e.target.value);
                            setCouponError('');
                          }}
                          onKeyDown={e => e.key === 'Enter' && applyCoupon()}
                          placeholder="e.g. WELCOME40"
                          style={{
                            flex: 1,
                            padding: '11px 16px',
                            borderRadius: 12,
                            border: `1.5px solid ${couponError ? '#FCA5A5' : '#E2E8F0'}`,
                            fontSize: 13,
                            color: '#334155',
                            background: '#F8FAFC',
                            fontFamily: 'inherit',
                          }}
                          onFocus={e => (e.target.style.borderColor = '#E63946')}
                          onBlur={e => (e.target.style.borderColor = couponError ? '#FCA5A5' : '#E2E8F0')}
                        />
                        <button
                          onClick={applyCoupon}
                          style={{
                            background: '#E63946',
                            color: '#fff',
                            border: 'none',
                            borderRadius: 12,
                            padding: '0 18px',
                            fontWeight: 700,
                            fontSize: 13,
                            cursor: 'pointer',
                            flexShrink: 0,
                            transition: 'background .2s',
                          }}
                          onMouseEnter={e => ((e.currentTarget as HTMLButtonElement).style.background = '#CC2936')}
                          onMouseLeave={e => ((e.currentTarget as HTMLButtonElement).style.background = '#E63946')}
                        >
                          Apply
                        </button>
                      </div>
                      {couponError && <p style={{ fontSize: 12, color: '#E63946', marginTop: 8 }}>{couponError}</p>}
                      <p style={{ fontSize: 11, color: '#CBD5E1', marginTop: 8 }}>Try: WELCOME40 · SAVE200 · AMARCART</p>
                    </>
                  )}
                </div>
              </FadeIn>

              {/* trust */}
              <FadeIn delay={0.16}>
                <div className="card" style={{ padding: '20px 24px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {[
                      { icon: Truck, color: '#3B82F6', label: 'Fast Nationwide Delivery' },
                      { icon: Shield, color: '#10B981', label: '100% Secure Payments' },
                      { icon: RotateCcw, color: '#F59E0B', label: '7-Day Easy Returns' },
                    ].map(t => (
                      <div key={t.label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: 10,
                            background: t.color + '15',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <t.icon size={17} color={t.color} />
                        </div>
                        <span style={{ fontSize: 13, fontWeight: 600, color: '#475569' }}>{t.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </FadeIn>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
```

Now update this page.tsx with the following instructions.
1. remove "Free deliver... "
2. remove Amar Cart Logo.
3. remove continue shopping.
4. remove cupon code.
5. remove fast Nationwide Delivery and it's parent div.