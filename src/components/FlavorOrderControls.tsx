"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CUP_SIZES, type CupSize, type Flavor } from "@/app/data/menu";
import { useCart } from "@/components/CartProvider";
import { formatNaira } from "@/app/lib/money";

interface FlavorOrderControlsProps {
    flavor: Flavor;
}

export function FlavorOrderControls({ flavor }: FlavorOrderControlsProps) {
    const { state, totals, addItem, openDrawer } = useCart();
    const [selectedSize, setSelectedSize] = useState<CupSize>("500ml");
    const [justAdded, setJustAdded] = useState(false);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    const lineInBag = state.items.find(
        (item) => item.flavorId === flavor.id && item.size === selectedSize
    );
    const isBatchFull = totals.cupsRemainingAfterCart <= 0;
    const isDisabled = Boolean(flavor.soldOut) || isBatchFull;

    function handleAdd() {
        if (isDisabled) return;
        addItem(flavor.id, selectedSize);
        setJustAdded(true);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setJustAdded(false), 1600);
    }

    return (
        <div className="mt-7 flex w-full flex-col items-center md:items-start">
            <div
                role="group"
                aria-label={`${flavor.name} cup sizes`}
                className="flex flex-wrap items-center justify-center gap-2.5 md:justify-start"
            >
                {CUP_SIZES.map((size) => {
                    const isSelected = size === selectedSize;
                    return (
                        <button
                            key={size}
                            type="button"
                            disabled={flavor.soldOut}
                            aria-pressed={isSelected}
                            onClick={() => {
                                setSelectedSize(size);
                                setJustAdded(false);
                            }}
                            style={{
                                borderColor: isSelected ? flavor.inkColor : flavor.borderColor,
                                color: isSelected ? flavor.blockColor : flavor.inkColor,
                            }}
                            className="relative h-9 cursor-pointer overflow-hidden rounded-full border bg-transparent px-4 text-[11px] font-medium uppercase tracking-[0.08em] transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isSelected && (
                                <motion.span
                                    layoutId={`size-pill-${flavor.id}`}
                                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                                    style={{ backgroundColor: flavor.inkColor }}
                                    className="absolute inset-0 z-0 rounded-full"
                                />
                            )}
                            <span className="relative z-10">{size.toUpperCase()}</span>
                        </button>
                    );
                })}
            </div>

            <div className="mt-6 h-8 overflow-hidden">
                <AnimatePresence mode="wait" initial={false}>
                    <motion.p
                        key={selectedSize}
                        initial={{ y: 12, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -12, opacity: 0 }}
                        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                        className="text-2xl font-bold leading-8 tracking-[-0.01em] [font-variant-numeric:tabular-nums]"
                    >
                        {formatNaira(flavor.pricesKobo[selectedSize])}
                    </motion.p>
                </AnimatePresence>
            </div>

            <div className="mt-5 flex w-full max-w-[360px] flex-col items-center gap-2.5 md:w-auto md:flex-row md:items-center md:gap-4">
                <motion.button
                    type="button"
                    disabled={isDisabled}
                    onClick={handleAdd}
                    whileTap={isDisabled ? undefined : { scale: 0.96 }}
                    style={{
                        backgroundColor: flavor.soldOut ? "transparent" : flavor.inkColor,
                        color: flavor.soldOut ? flavor.inkColor : flavor.blockColor,
                        borderColor: flavor.borderColor,
                    }}
                    className="h-12 w-full cursor-pointer border text-[12px] font-semibold uppercase tracking-[0.14em] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 md:w-auto md:min-w-[190px] md:px-8"
                >
                    {flavor.soldOut
                        ? "Sold Out"
                        : isBatchFull
                            ? "Batch Full"
                            : justAdded
                                ? "Added ✓"
                                : "Add to Bag"}
                </motion.button>

                <AnimatePresence>
                    {lineInBag && (
                        <motion.button
                            type="button"
                            initial={{ opacity: 0, x: -6 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -6 }}
                            transition={{ duration: 0.18 }}
                            onClick={openDrawer}
                            className="cursor-pointer text-[11px] font-medium uppercase tracking-[0.12em] underline underline-offset-4 opacity-90 hover:opacity-100"
                        >
                            {lineInBag.quantity} in bag · View slip
                        </motion.button>
                    )}
                </AnimatePresence>
            </div>

            <p className="mt-4 text-[11px] uppercase tracking-[0.1em] opacity-75">
                Contains: {flavor.allergens.join(" · ")}
            </p>
        </div>
    );
}