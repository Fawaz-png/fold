"use client";

import { useCart } from "@/components/CartProvider";

export function BagButton() {
    const { totals, isDrawerOpen, openDrawer } = useCart();

    return (
        <button
            type="button"
            onClick={openDrawer}
            aria-expanded={isDrawerOpen}
            aria-controls="receipt-drawer"
            aria-label={`Open order bag (${totals.itemCount} items)`}
            className="cursor-pointer font-mono text-[11px] uppercase tracking-[0.12em] text-ink transition-[opacity,transform] duration-150 hover:opacity-80 active:scale-[0.97] md:rounded-full md:bg-espresso md:px-5 md:py-2 md:font-sans md:font-medium md:tracking-[0.1em] md:text-cream"
        >
            <span
                key={totals.itemCount}
                className={`inline-block ${totals.itemCount > 0 ? "fold-bag-bump" : ""}`}
            >
                BAG ({totals.itemCount})
            </span>
        </button>
    );
}