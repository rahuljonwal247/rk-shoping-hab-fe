// src/store/cart.store.ts
import { create } from 'zustand';
import { cartApi } from '@/lib/api';

export interface CartItem {
  id: string;
  variantId: string;
  productId: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    slug: string;
    images: Array<{ url: string }>;
    seller: { sellerProfile?: { shopName: string } };
  };
  variant: {
    id: string;
    name: string;
    price: number;
    stock: number;
    attributes: Record<string, string>;
  };
}

interface CartState {
  items: CartItem[];
  total: number;
  itemCount: number;
  isLoading: boolean;
  isOpen: boolean;
  fetchCart: () => Promise<void>;
  addItem: (variantId: string, quantity?: number) => Promise<void>;
  updateItem: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  openCart: () => void;
  closeCart: () => void;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  total: 0,
  itemCount: 0,
  isLoading: false,
  isOpen: false,

  fetchCart: async () => {
    set({ isLoading: true });
    try {
      const { data } = await cartApi.get();
      const cart = data.data;
      set({ items: cart.items, total: cart.total, itemCount: cart.itemCount });
    } catch {
      // User might not be logged in
    } finally {
      set({ isLoading: false });
    }
  },

  addItem: async (variantId, quantity = 1) => {
    await cartApi.addItem(variantId, quantity);
    await get().fetchCart();
  },

  updateItem: async (itemId, quantity) => {
    await cartApi.updateItem(itemId, quantity);
    await get().fetchCart();
  },

  removeItem: async (itemId) => {
    await cartApi.removeItem(itemId);
    await get().fetchCart();
  },

  clearCart: async () => {
    await cartApi.clear();
    set({ items: [], total: 0, itemCount: 0 });
  },

  openCart: () => set({ isOpen: true }),
  closeCart: () => set({ isOpen: false }),
}));
