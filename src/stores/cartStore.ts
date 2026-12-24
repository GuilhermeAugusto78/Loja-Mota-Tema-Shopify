import { sendSunTip, getCartSunTip } from "@/lib/sun-events";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  CART_QUERY,
  addLineToShopifyCart,
  createShopifyCart,
  removeLineFromShopifyCart,
  storefrontApiRequest,
  updateShopifyCartDiscountCodes,
  updateShopifyCartLine,
  type ShopifyProduct,
} from "@/lib/shopify";

export interface CartItem {
  lineId: string | null;
  product: ShopifyProduct;
  variantId: string;
  variantTitle: string;
  price: { amount: string; currencyCode: string };
  quantity: number;
  selectedOptions: Array<{ name: string; value: string }>;
}

interface CartStore {
  items: CartItem[];
  cartId: string | null;
  checkoutUrl: string | null;
  discountCode: string | null;
  isLoading: boolean;
  isSyncing: boolean;
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  addItem: (item: Omit<CartItem, "lineId">) => Promise<boolean>;
  updateQuantity: (variantId: string, quantity: number) => Promise<void>;
  removeItem: (variantId: string) => Promise<void>;
  applyDiscountCode: (code: string) => Promise<boolean>;
  clearCart: () => void;
  syncCart: () => Promise<void>;
  getCheckoutUrl: () => string | null;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      cartId: null,
      checkoutUrl: null,
      discountCode: null,
      isLoading: false,
      isSyncing: false,
      isOpen: false,
      setOpen: (open) => set({ isOpen: open }),

      addItem: async (item) => {
        if (!useCartStore.persist?.hasHydrated()) await useCartStore.persist?.rehydrate();
        const { items, cartId, clearCart } = get();
        const beforeCount = items.reduce((sum, i) => sum + i.quantity, 0);
        const beforeSubtotal = items.reduce((sum, i) => sum + Number(i.price.amount) * i.quantity, 0);
        const reactToAdd = () => {
          const next = get().items;
          sendSunTip(getCartSunTip(beforeCount, next.reduce((sum, i) => sum + i.quantity, 0), beforeSubtotal, next.reduce((sum, i) => sum + Number(i.price.amount) * i.quantity, 0)));
        };
        const existing = items.find((i) => i.variantId === item.variantId);
        set({ isLoading: true });
        try {
          if (!cartId) {
            const result = await createShopifyCart(item.variantId, item.quantity);
            if (!result) return false;
            set({
              cartId: result.cartId,
              checkoutUrl: result.checkoutUrl,
              items: [{ ...item, lineId: result.lineId }],
            });
            reactToAdd();
            return true;
          }
          if (existing) {
            if (!existing.lineId) return false;
            const newQuantity = existing.quantity + item.quantity;
            const result = await updateShopifyCartLine(cartId, existing.lineId, newQuantity);
            if (result.success) {
              set({
                items: get().items.map((i) =>
                  i.variantId === item.variantId ? { ...i, quantity: newQuantity } : i,
                ),
              });
              reactToAdd();
              return true;
            }
            if (result.cartNotFound) clearCart();
            return false;
          }
          const result = await addLineToShopifyCart(cartId, item.variantId, item.quantity);
          if (result.success) {
            set({ items: [...get().items, { ...item, lineId: result.lineId ?? null }] });
            reactToAdd();
            return true;
          }
          if (result.cartNotFound) clearCart();
          return false;
        } catch (error) {
          console.error("Failed to add item:", error);
          return false;
        } finally {
          set({ isLoading: false });
        }
      },

      updateQuantity: async (variantId, quantity) => {
        if (quantity <= 0) return get().removeItem(variantId);
        const { items, cartId, clearCart } = get();
        const item = items.find((i) => i.variantId === variantId);
        if (!item?.lineId || !cartId) return;
        set({ isLoading: true });
        try {
          const result = await updateShopifyCartLine(cartId, item.lineId, quantity);
          if (result.success) {
            set({ items: get().items.map((i) => (i.variantId === variantId ? { ...i, quantity } : i)) });
            if (quantity > item.quantity) {
              const oldSubtotal = items.reduce((sum, i) => sum + Number(i.price.amount) * i.quantity, 0);
              const newSubtotal = get().items.reduce((sum, i) => sum + Number(i.price.amount) * i.quantity, 0);
              sendSunTip(getCartSunTip(items.reduce((sum, i) => sum + i.quantity, 0), get().items.reduce((sum, i) => sum + i.quantity, 0), oldSubtotal, newSubtotal));
            }
          } else if (result.cartNotFound) clearCart();
        } catch (error) {
          console.error("Failed to update quantity:", error);
        } finally {
          set({ isLoading: false });
        }
      },

      removeItem: async (variantId) => {
        const { items, cartId, clearCart } = get();
        const item = items.find((i) => i.variantId === variantId);
        if (!item?.lineId || !cartId) return;
        set({ isLoading: true });
        try {
          const result = await removeLineFromShopifyCart(cartId, item.lineId);
          if (result.success) {
            const newItems = get().items.filter((i) => i.variantId !== variantId);
            if (newItems.length === 0) clearCart();
            else set({ items: newItems });
            sendSunTip("Ah, tchau, amigo 🥲 Se mudar de ideia, ele tá aqui.");
          } else if (result.cartNotFound) clearCart();
        } catch (error) {
          console.error("Failed to remove item:", error);
        } finally {
          set({ isLoading: false });
        }
      },

      applyDiscountCode: async (code) => {
        const { cartId, clearCart } = get();
        const normalizedCode = code.trim().toUpperCase();
        if (!cartId || !normalizedCode) return false;
        set({ isSyncing: true });
        try {
          const result = await updateShopifyCartDiscountCodes(cartId, [normalizedCode]);
          if (result.cartNotFound) {
            clearCart();
            return false;
          }
          const applicable = result.discountCodes.find((discount) => discount.code === normalizedCode && discount.applicable);
          set({ discountCode: applicable?.code ?? null });
          return Boolean(applicable);
        } catch (error) {
          console.error("Failed to apply discount code:", error);
          return false;
        } finally {
          set({ isSyncing: false });
        }
      },

      clearCart: () => set({ items: [], cartId: null, checkoutUrl: null, discountCode: null }),
      getCheckoutUrl: () => get().checkoutUrl,

      syncCart: async () => {
        const { cartId, isSyncing, clearCart } = get();
        if (!cartId || isSyncing || cartId.startsWith("local-")) return;
        set({ isSyncing: true });
        try {
          const data = await storefrontApiRequest(CART_QUERY, { id: cartId });
          if (!data) return;
          const cart = data?.data?.cart;
          if (!cart || cart.totalQuantity === 0) {
            clearCart();
            return;
          }
          const applicable = cart.discountCodes?.find((discount: { code: string; applicable: boolean }) => discount.applicable);
          set({ discountCode: applicable?.code ?? null });
        } catch {
          // Shopify store offline: keep local cart state without spamming console errors.
        } finally {
          set({ isSyncing: false });
        }
      },
    }),
    {
      name: "shopify-cart",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({ items: state.items, cartId: state.cartId, checkoutUrl: state.checkoutUrl }),
    },
  ),
);
