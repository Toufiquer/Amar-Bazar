// src/app/cart/store.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  discountPrice?: number | null;
  mediaIds: string[];
  category?: string;
}

export interface CartItem extends Product {
  cartQuantity: number;
}

interface AppState {
  cart: CartItem[];
  wishlist: Product[];
  isSidebarOpen: boolean;
  sidebarTab: 'cart' | 'wishlist';

  addToCart: (product: Product) => void;
  removeFromCart: (id: string) => void;
  updateCartQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;

  toggleWishlist: (product: Product) => void;
  clearWishlist: () => void;

  openSidebar: (tab?: 'cart' | 'wishlist') => void;
  closeSidebar: () => void;
}

const INITIAL_CART: CartItem[] = [
  {
    _id: 'seed-1',
    name: 'Pro Wireless Watch',
    description: 'Premium smartwatch with health tracking and 7-day battery life.',
    price: 4800,
    discountPrice: 3200,
    mediaIds: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80'],
    category: 'Watches',
    cartQuantity: 1,
  },
  {
    _id: 'seed-2',
    name: 'Pro Noise Headphones',
    description: 'Active noise cancellation with 30-hour playtime and premium sound.',
    price: 6200,
    discountPrice: 4900,
    mediaIds: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80'],
    category: 'Electronics',
    cartQuantity: 2,
  },
  {
    _id: 'seed-3',
    name: 'Urban Style Jacket',
    description: 'Water-resistant urban jacket with a modern slim-fit silhouette.',
    price: 3500,
    discountPrice: 2100,
    mediaIds: ['https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400&q=80'],
    category: 'Clothing',
    cartQuantity: 1,
  },
  {
    _id: 'seed-4',
    name: 'Mechanical Keyboard',
    description: 'Tactile RGB mechanical keyboard with hot-swap switches.',
    price: 7200,
    discountPrice: 5400,
    mediaIds: ['https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&q=80'],
    category: 'Electronics',
    cartQuantity: 1,
  },
];

export const useAppStore = create<AppState>()(
  persist(
    set => ({
      cart: INITIAL_CART,
      wishlist: [],
      isSidebarOpen: false,
      sidebarTab: 'cart',

      addToCart: product =>
        set(state => {
          const existing = state.cart.find(item => item._id === product._id);
          if (existing) {
            return {
              cart: state.cart.map(item => (item._id === product._id ? { ...item, cartQuantity: item.cartQuantity + 1 } : item)),
              isSidebarOpen: true,
              sidebarTab: 'cart',
            };
          }
          return {
            cart: [...state.cart, { ...product, cartQuantity: 1 }],
            isSidebarOpen: true,
            sidebarTab: 'cart',
          };
        }),

      removeFromCart: id =>
        set(state => ({
          cart: state.cart.filter(item => item._id !== id),
        })),

      updateCartQuantity: (id, quantity) =>
        set(state => {
          if (quantity < 1) {
            return { cart: state.cart.filter(item => item._id !== id) };
          }
          return {
            cart: state.cart.map(item => (item._id === id ? { ...item, cartQuantity: quantity } : item)),
          };
        }),

      clearCart: () => set({ cart: [] }),

      toggleWishlist: product =>
        set(state => {
          const exists = state.wishlist.some(w => w._id === product._id);
          return {
            wishlist: exists ? state.wishlist.filter(w => w._id !== product._id) : [...state.wishlist, product],
          };
        }),

      clearWishlist: () => set({ wishlist: [] }),

      openSidebar: (tab = 'cart') => set({ isSidebarOpen: true, sidebarTab: tab }),

      closeSidebar: () => set({ isSidebarOpen: false }),
    }),
    {
      name: 'amar-cart-store',
      partialize: state => ({ cart: state.cart, wishlist: state.wishlist }),
    },
  ),
);
