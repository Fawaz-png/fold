"use client";

import { useEffect, useRef, useState } from "react";
import { ADD_ONS, BATCH_DROP, DELIVERY_ZONES } from "@/app/data/menu";
import { useCart } from "@/components/CartProvider";
import {
    FLAVOR_MAP,
    MAX_GIFT_NOTE_LENGTH,
    PICKUP_ZONE_ID,
} from "@/app/lib/cart";
import { formatNaira } from "@/app/lib/money";
import { buildWhatsAppUrl } from "@/app/lib/whatsapp";

export function ReceiptDrawer() {
    const {
        state,
        totals,
        isDrawerOpen,
        closeDrawer,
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
    } = useCart();

    const [showErrors, setShowErrors] = useState(false);
    const [alertNudge, setAlertNudge] = useState(0);

    const noteInputRef = useRef<HTMLTextAreaElement | null>(null);
    const nameInputRef = useRef<HTMLInputElement | null>(null);
    const addressInputRef = useRef<HTMLInputElement | null>(null);

    // Escape-to-close + scroll lock while drawer is open.
    useEffect(() => {
        if (!isDrawerOpen) return;

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        function onKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") closeDrawer();
        }

        window.addEventListener("keydown", onKeyDown);
        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [isDrawerOpen, closeDrawer]);

    const isPickup = totals.zone.id === PICKUP_ZONE_ID;
    const hasItems = totals.itemCount > 0;
    const nameValid = state.customerName.trim().length >= 2;
    const addressValid = isPickup || state.address.trim().length >= 5;
    const noteValid = !state.giftNoteEnabled || state.giftNote.trim().length > 0;
    const canSend = hasItems && nameValid && addressValid && noteValid;

    const missingReasons: string[] = [];
    if (!hasItems) missingReasons.push("at least 1 cup");
    if (!noteValid) missingReasons.push("gift card message");
    if (!nameValid) missingReasons.push("your name (2+ chars)");
    if (!addressValid) missingReasons.push("delivery address (5+ chars)");

    function handleBlockedClick() {
        setShowErrors(true);
        setAlertNudge((count) => count + 1);

        if (!noteValid && noteInputRef.current) {
            noteInputRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
            noteInputRef.current.focus({ preventScroll: true });
            return;
        }

        if (!nameValid && nameInputRef.current) {
            nameInputRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
            nameInputRef.current.focus({ preventScroll: true });
            return;
        }

        if (!addressValid && addressInputRef.current) {
            addressInputRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
            addressInputRef.current.focus({ preventScroll: true });
        }
    }

    const whatsappUrl = canSend ? buildWhatsAppUrl(state, totals) : "";
    const paidAddOns = ADD_ONS.filter((addOn) => addOn.kind === "paid");
    const noteAddOn = ADD_ONS.find((addOn) => addOn.kind === "note");

    return (
        <div
            role="dialog"
            aria-modal={isDrawerOpen ? "true" : undefined}
            aria-hidden={!isDrawerOpen}
            aria-label="FOLD order receipt drawer"
            id="receipt-drawer"
            data-open={isDrawerOpen}
            className="fold-drawer-root fixed inset-0 z-50 flex justify-end"
        >
            {/* Dimmed scrim */}
            <button
                type="button"
                aria-label="Close order drawer"
                onClick={closeDrawer}
                className="fold-drawer-scrim h-full flex-1 cursor-pointer bg-[#1E1410]/65"
            />

            {/* Drawer shell (flat, zero drop-shadow per 80/20 spec) */}
            <aside className="fold-drawer-panel flex h-full w-full max-w-[420px] flex-col border-l border-cream/20 bg-[#241814] text-cream">
                {/* Drawer header */}
                <div className="flex h-14 shrink-0 items-center justify-between border-b border-cream/15 px-5">
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em]">
                        BAG ({totals.itemCount}) · {totals.cupsRemainingAfterCart} LEFT
                    </p>
                    <button
                        type="button"
                        onClick={closeDrawer}
                        className="cursor-pointer font-mono text-[11px] uppercase tracking-[0.14em] text-cream/80 transition-colors hover:text-cream"
                    >
                        CLOSE [×]
                    </button>
                </div>

                {/* Scrollable receipt slip region */}
                <div className="flex-1 overflow-y-auto px-4 pb-8 pt-5">
                    <div className="fold-drawer-slip">
                        <div className="bg-[#FFFDF9] px-5 pb-5 pt-6 font-mono text-[12px] text-ink">
                            {/* Slip header */}
                            <div className="border-b border-dashed border-ink/25 pb-4 text-center">
                                <p className="text-[14px] font-bold tracking-[0.12em]">
                                    FOLD — ORDER SLIP
                                </p>
                                <p className="mt-1 text-[11px] uppercase tracking-[0.1em] text-ink/70">
                                    {BATCH_DROP.code} / {BATCH_DROP.dropDay.toUpperCase()} DROP
                                </p>
                                <p className="mt-0.5 text-[10px] uppercase tracking-[0.08em] text-ink/55">
                                    CLOSES {BATCH_DROP.cutoff.toUpperCase()}
                                </p>
                            </div>

                            {!hasItems ? (
                                <div className="py-10 text-center">
                                    <p className="text-[12px] font-bold uppercase tracking-[0.08em]">
                                        NO CUPS IN SLIP
                                    </p>
                                    <p className="mt-2 font-sans text-[13px] leading-relaxed text-ink/70">
                                        Add a flavor before {BATCH_DROP.cutoff} to lock your slot in{" "}
                                        {BATCH_DROP.code}.
                                    </p>
                                    <a
                                        href="#menu"
                                        onClick={closeDrawer}
                                        className="mt-5 inline-flex h-10 items-center justify-center bg-espresso px-5 font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-cream transition-[opacity,transform] duration-150 hover:opacity-90 active:scale-[0.98]"
                                    >
                                        Browse Flavors
                                    </a>
                                </div>
                            ) : (
                                <>
                                    {/* Line items */}
                                    <div className="divide-y divide-dashed divide-ink/20 border-b border-dashed border-ink/25 py-2">
                                        {state.items.map((item) => {
                                            const flavor = FLAVOR_MAP.get(item.flavorId);
                                            if (!flavor) return null;
                                            const lineKobo = flavor.pricesKobo[item.size] * item.quantity;

                                            return (
                                                <div
                                                    key={`${item.flavorId}-${item.size}`}
                                                    className="py-3"
                                                >
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div>
                                                            <p className="font-bold uppercase leading-snug">
                                                                {item.quantity}x {flavor.name}
                                                            </p>
                                                            <p className="mt-0.5 text-[11px] uppercase text-ink/60">
                                                                {item.size}
                                                            </p>
                                                        </div>
                                                        <p className="shrink-0 font-bold [font-variant-numeric:tabular-nums]">
                                                            {formatNaira(lineKobo)}
                                                        </p>
                                                    </div>

                                                    <div className="mt-2.5 flex items-center justify-between">
                                                        <div className="inline-flex items-center border border-ink/25">
                                                            <button
                                                                type="button"
                                                                aria-label={`Decrease quantity of ${flavor.name} ${item.size}`}
                                                                onClick={() =>
                                                                    updateItemQuantity(
                                                                        item.flavorId,
                                                                        item.size,
                                                                        item.quantity - 1
                                                                    )
                                                                }
                                                                className="h-7 w-7 cursor-pointer text-[13px] transition-colors hover:bg-ink/5"
                                                            >
                                                                −
                                                            </button>
                                                            <span className="w-7 text-center text-[11px] [font-variant-numeric:tabular-nums]">
                                                                {item.quantity}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                disabled={totals.cupsRemainingAfterCart <= 0}
                                                                aria-label={`Increase quantity of ${flavor.name} ${item.size}`}
                                                                onClick={() =>
                                                                    updateItemQuantity(
                                                                        item.flavorId,
                                                                        item.size,
                                                                        item.quantity + 1
                                                                    )
                                                                }
                                                                className="h-7 w-7 cursor-pointer text-[13px] transition-colors hover:bg-ink/5 disabled:cursor-not-allowed disabled:opacity-35"
                                                            >
                                                                +
                                                            </button>
                                                        </div>

                                                        <button
                                                            type="button"
                                                            onClick={() => removeItem(item.flavorId, item.size)}
                                                            className="cursor-pointer text-[10px] uppercase tracking-[0.08em] text-ink/55 underline underline-offset-2 transition-colors hover:text-ink"
                                                        >
                                                            Remove
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Add-ons & Separate Crunch Toggle */}
                                    <div className="border-b border-dashed border-ink/25 py-4">
                                        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink/60">
                                            ADD-ONS &amp; PACKING
                                        </p>

                                        <div className="mt-3 space-y-2.5">
                                            {paidAddOns.map((addOn) => {
                                                if (addOn.kind !== "paid") return null;
                                                const checked = state.selectedAddOnIds.includes(addOn.id);
                                                return (
                                                    <label
                                                        key={addOn.id}
                                                        className="flex cursor-pointer items-center justify-between gap-2 text-[11px]"
                                                    >
                                                        <span className="flex items-center gap-2">
                                                            <input
                                                                type="checkbox"
                                                                checked={checked}
                                                                onChange={() => toggleAddOn(addOn.id)}
                                                                className="h-3.5 w-3.5 accent-[#2B1B17]"
                                                            />
                                                            <span className="uppercase">{addOn.label}</span>
                                                        </span>
                                                        <span className="shrink-0 [font-variant-numeric:tabular-nums]">
                                                            +{formatNaira(addOn.priceKobo)}
                                                        </span>
                                                    </label>
                                                );
                                            })}

                                            <label className="flex cursor-pointer items-center justify-between gap-2 pt-1 text-[11px]">
                                                <span className="flex items-center gap-2">
                                                    <input
                                                        type="checkbox"
                                                        checked={state.separateCrunch}
                                                        onChange={(e) => setSeparateCrunch(e.target.checked)}
                                                        className="h-3.5 w-3.5 accent-[#2B1B17]"
                                                    />
                                                    <span className="uppercase">
                                                        Pack Granola Separately
                                                    </span>
                                                </span>
                                                <span className="shrink-0">₦0</span>
                                            </label>

                                            {noteAddOn && noteAddOn.kind === "note" && (
                                                <div className="pt-1">
                                                    <label className="flex cursor-pointer items-center justify-between gap-2 text-[11px]">
                                                        <span className="flex items-center gap-2">
                                                            <input
                                                                type="checkbox"
                                                                checked={state.giftNoteEnabled}
                                                                onChange={(e) =>
                                                                    setGiftNoteEnabled(e.target.checked)
                                                                }
                                                                className="h-3.5 w-3.5 accent-[#2B1B17]"
                                                            />
                                                            <span className="uppercase">{noteAddOn.label}</span>
                                                        </span>
                                                        <span className="shrink-0 [font-variant-numeric:tabular-nums]">
                                                            +{formatNaira(noteAddOn.priceKobo)}
                                                        </span>
                                                    </label>

                                                    {state.giftNoteEnabled && (
                                                        <div className="fold-fade-in mt-2">
                                                            <textarea
                                                                ref={noteInputRef}
                                                                rows={2}
                                                                maxLength={MAX_GIFT_NOTE_LENGTH}
                                                                value={state.giftNote}
                                                                onChange={(e) => setGiftNote(e.target.value)}
                                                                placeholder="Write your card note..."
                                                                className="w-full resize-none border border-ink/25 bg-white px-2.5 py-2 font-sans text-[12px] text-ink placeholder:text-ink/40 transition-colors focus:border-ink focus:outline-none"
                                                            />
                                                            <div className="mt-1 flex justify-between text-[10px] text-ink/55">
                                                                <span
                                                                    className={
                                                                        showErrors && !noteValid
                                                                            ? "font-medium text-[#9E1D28]"
                                                                            : undefined
                                                                    }
                                                                >
                                                                    {showErrors && !noteValid
                                                                        ? "Enter card message"
                                                                        : "Handwritten cream card"}
                                                                </span>
                                                                <span className="[font-variant-numeric:tabular-nums]">
                                                                    {state.giftNote.length}/{MAX_GIFT_NOTE_LENGTH}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Delivery Zone & Customer Details */}
                                    <div className="space-y-3 border-b border-dashed border-ink/25 py-4">
                                        <div>
                                            <label
                                                htmlFor="fold-zone"
                                                className="block text-[10px] font-bold uppercase tracking-[0.12em] text-ink/60"
                                            >
                                                DELIVERY ZONE
                                            </label>
                                            <select
                                                id="fold-zone"
                                                value={state.zoneId}
                                                onChange={(e) => setZone(e.target.value)}
                                                className="mt-1.5 h-9 w-full border border-ink/30 bg-white px-2.5 font-sans text-[13px] text-ink transition-colors focus:border-ink focus:outline-none"
                                            >
                                                {DELIVERY_ZONES.map((zone) => (
                                                    <option key={zone.id} value={zone.id}>
                                                        {zone.label} —{" "}
                                                        {zone.pricingType === "fixed"
                                                            ? zone.feeKobo === 0
                                                                ? "₦0"
                                                                : formatNaira(zone.feeKobo)
                                                            : "QUOTE"}
                                                    </option>
                                                ))}
                                            </select>
                                            {totals.zone.pricingType === "quote" ? (
                                                <p className="mt-1 font-sans text-[11px] italic text-ink/70">
                                                    {totals.zone.quoteNote}
                                                </p>
                                            ) : (
                                                <p className="mt-1 font-sans text-[11px] text-ink/60">
                                                    {totals.zone.areas}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="fold-name"
                                                className="block text-[10px] font-bold uppercase tracking-[0.12em] text-ink/60"
                                            >
                                                YOUR NAME *
                                            </label>
                                            <input
                                                ref={nameInputRef}
                                                id="fold-name"
                                                type="text"
                                                value={state.customerName}
                                                onChange={(e) => setCustomerName(e.target.value)}
                                                placeholder="e.g. Tunde"
                                                className="mt-1.5 h-9 w-full border border-ink/30 bg-white px-2.5 font-sans text-[13px] text-ink placeholder:text-ink/40 transition-colors focus:border-ink focus:outline-none"
                                            />
                                            {showErrors && !nameValid && (
                                                <p className="mt-1 font-sans text-[11px] text-[#9E1D28]">
                                                    Enter at least 2 characters so we know who to address on WhatsApp.
                                                </p>
                                            )}
                                        </div>

                                        {!isPickup && (
                                            <div className="fold-fade-in">
                                                <label
                                                    htmlFor="fold-address"
                                                    className="block text-[10px] font-bold uppercase tracking-[0.12em] text-ink/60"
                                                >
                                                    STREET / LANDMARK *
                                                </label>
                                                <input
                                                    ref={addressInputRef}
                                                    id="fold-address"
                                                    type="text"
                                                    value={state.address}
                                                    onChange={(e) => setAddress(e.target.value)}
                                                    placeholder="Area, street & closest landmark"
                                                    className="mt-1.5 h-9 w-full border border-ink/30 bg-white px-2.5 font-sans text-[13px] text-ink placeholder:text-ink/40 transition-colors focus:border-ink focus:outline-none"
                                                />
                                                {showErrors && !addressValid && (
                                                    <p className="mt-1 font-sans text-[11px] text-[#9E1D28]">
                                                        Enter at least 5 characters for your delivery address or landmark.
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {/* Totals */}
                                    <div className="space-y-1.5 pt-4 text-[12px]">
                                        <div className="flex justify-between text-ink/75">
                                            <span>SUBTOTAL</span>
                                            <span className="[font-variant-numeric:tabular-nums]">
                                                {formatNaira(totals.subtotalKobo)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-ink/75">
                                            <span>DELIVERY</span>
                                            <span className="[font-variant-numeric:tabular-nums]">
                                                {totals.deliveryFeeKobo === null
                                                    ? "QUOTE PENDING"
                                                    : totals.deliveryFeeKobo === 0
                                                        ? "₦0"
                                                        : formatNaira(totals.deliveryFeeKobo)}
                                            </span>
                                        </div>
                                        <div className="mt-2 flex items-baseline justify-between border-t border-dashed border-ink/35 pt-3 text-[14px] font-bold">
                                            <span>
                                                {totals.totalKobo === null ? "EST. SUBTOTAL" : "TOTAL"}
                                            </span>
                                            <span className="[font-variant-numeric:tabular-nums]">
                                                {totals.totalKobo === null
                                                    ? `${formatNaira(totals.subtotalKobo)} + QUOTE`
                                                    : formatNaira(totals.totalKobo)}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="mt-4 flex justify-end">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                clearCart();
                                                setShowErrors(false);
                                            }}
                                            className="cursor-pointer text-[10px] uppercase tracking-[0.08em] text-ink/45 underline underline-offset-2 transition-colors hover:text-ink"
                                        >
                                            Clear slip
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Jagged thermal receipt perforation tear */}
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 400 14"
                            preserveAspectRatio="none"
                            className="block h-3.5 w-full text-[#FFFDF9]"
                            fill="currentColor"
                        >
                            <polygon points="0,0 400,0 400,2 390,14 380,2 370,14 360,2 350,14 340,2 330,14 320,2 310,14 300,2 290,14 280,2 270,14 260,2 250,14 240,2 230,14 220,2 210,14 200,2 190,14 180,2 170,14 160,2 150,14 140,2 130,14 120,2 110,14 100,2 90,14 80,2 70,14 60,2 50,14 40,2 30,14 20,2 10,14 0,2" />
                        </svg>
                    </div>
                </div>

                {/* Sticky WhatsApp handoff bar */}
                <div className="shrink-0 border-t border-cream/15 bg-espresso p-4">
                    {showErrors && !canSend && hasItems && (
                        <p
                            key={alertNudge}
                            role="alert"
                            className="fold-nudge mb-2.5 text-center font-sans text-[11px] text-[#F8B4B8]"
                        >
                            Still needed: {missingReasons.join(", ")}
                        </p>
                    )}

                    {canSend ? (
                        <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex h-12 w-full items-center justify-center gap-2.5 bg-cream text-[12px] font-semibold uppercase tracking-[0.14em] text-ink transition-[opacity,transform] duration-150 hover:opacity-90 active:scale-[0.98]"
                        >
                            <span>Send to WhatsApp</span>
                            <svg
                                aria-hidden="true"
                                viewBox="0 0 24 24"
                                className="h-4 w-4"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                            </svg>
                        </a>
                    ) : (
                        <button
                            type="button"
                            disabled={!hasItems}
                            onClick={handleBlockedClick}
                            className="flex h-12 w-full cursor-pointer items-center justify-center bg-cream/90 text-[12px] font-semibold uppercase tracking-[0.14em] text-ink transition-transform duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
                        >
                            Send to WhatsApp
                        </button>
                    )}

                    <p className="mt-2.5 text-center font-mono text-[10px] uppercase tracking-[0.1em] text-cream/65">
                        Payment validates your slot · {BATCH_DROP.pickupHub}
                    </p>
                </div>
            </aside>
        </div>
    );
}