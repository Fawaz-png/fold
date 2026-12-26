"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { CupSize } from "@/app/data/menu";
import {
  CART_STORAGE_KEY,
  INITIAL_CART_STATE,
  calculateCartTotals,
  cartReducer,
  parseStoredCart,
  type CartState,
  type CartTotals,
} from "@/app/lib/cart";

interface CartContextValue {
  state: CartState;
  totals: CartTotals;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (flavorId: string, size: CupSize) => void;
  updateItemQuantity: (flavorId: string, size: CupSize, quantity: number) => void;
  removeItem: (flavorId: string, size: CupSize) => void;
  toggleAddOn: (addOnId: string) => void;
  setSeparateCrunch: (enabled: boolean) => void;
  setGiftNoteEnabled: (enabled: boolean) => void;
  setGiftNote: (note: string) => void;
  setZone: (zoneId: string) => void;
  setCustomerName: (name: string) => void;
  setAddress: (address: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, INITIAL_CART_STATE);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const hasHydrated = useRef(false);

  // Hydrate once on client mount to keep SSR and initial client HTML identical.
  useEffect(() => {
    try {
      const saved = parseStoredCart(window.localStorage.getItem(CART_STORAGE_KEY));
      dispatch({ type: "HYDRATE", state: saved });
    } catch {
      // Ignore storage access failures (e.g. strict privacy modes).
    } finally {
      hasHydrated.current = true;
    }
  }, []);

  // Persist only after initial hydration so an empty mount never overwrites saved items.
  useEffect(() => {
    if (!hasHydrated.current) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota or privacy errors.
    }
  }, [state]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addItem = useCallback((flavorId: string, size: CupSize) => {
    dispatch({ type: "ADD_ITEM", flavorId, size });
  }, []);

  const updateItemQuantity = useCallback(
    (flavorId: string, size: CupSize, quantity: number) => {
      dispatch({ type: "UPDATE_QTY", flavorId, size, quantity });
    },
    []
  );

  const removeItem = useCallback((flavorId: string, size: CupSize) => {
    dispatch({ type: "REMOVE_ITEM", flavorId, size });
  }, []);

  const toggleAddOn = useCallback((addOnId: string) => {
    dispatch({ type: "TOGGLE_ADD_ON", addOnId });
  }, []);

  const setSeparateCrunch = useCallback((enabled: boolean) => {
    dispatch({ type: "SET_SEPARATE_CRUNCH", enabled });
  }, []);

  const setGiftNoteEnabled = useCallback((enabled: boolean) => {
    dispatch({ type: "SET_GIFT_NOTE_ENABLED", enabled });
  }, []);

  const setGiftNote = useCallback((note: string) => {
    dispatch({ type: "SET_GIFT_NOTE", note });
  }, []);

  const setZone = useCallback((zoneId: string) => {
    dispatch({ type: "SET_ZONE", zoneId });
  }, []);

  const setCustomerName = useCallback((name: string) => {
    dispatch({ type: "SET_CUSTOMER_NAME", name });
  }, []);

  const setAddress = useCallback((address: string) => {
    dispatch({ type: "SET_ADDRESS", address });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: "CLEAR_CART" });
  }, []);

  const totals = useMemo(() => calculateCartTotals(state), [state]);

  const value = useMemo<CartContextValue>(
    () => ({
      state,
      totals,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      updateItemQuantity,
      removeItem,
      toggleAddOn,
      setSeparateCrunch,
      setGiftNoteEnabled,
      setGiftNote,
      setZone,
      setCustomerName,
      setAddress,
      clearCart,
    }),
    [
      state,
      totals,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      updateItemQuantity,
      removeItem,
      toggleAddOn,
      setSeparateCrunch,
      setGiftNoteEnabled,
      setGiftNote,
      setZone,
      setCustomerName,
      setAddress,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside <CartProvider>.");
  }
  return ctx;
}