import { BATCH_DROP } from "@/app/data/menu";
import {
    ADD_ON_MAP,
    BIRTHDAY_NOTE_ID,
    FLAVOR_MAP,
    PICKUP_ZONE_ID,
    type CartState,
    type CartTotals,
} from "@/app/lib/cart";
import { formatNaira } from "@/app/lib/money";

const RAW_WHATSAPP_NUMBER =
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "2340000000000";

export function formatWhatsAppOrder(
    state: CartState,
    totals: CartTotals
): string {
    const lines: string[] = [
        `FOLD — ORDER SLIP`,
        `${BATCH_DROP.code} / ${BATCH_DROP.dropDay.toUpperCase()} DROP`,
        `-------------------------`,
    ];

    for (const item of state.items) {
        const flavor = FLAVOR_MAP.get(item.flavorId);
        if (!flavor) continue;
        const lineKobo = flavor.pricesKobo[item.size] * item.quantity;
        lines.push(
            `${item.quantity}x ${flavor.name.toUpperCase()} (${item.size.toUpperCase()}) — ${formatNaira(lineKobo)}`
        );
    }

    for (const id of state.selectedAddOnIds) {
        const addOn = ADD_ON_MAP.get(id);
        if (!addOn || addOn.kind !== "paid") continue;
        lines.push(`+ ${addOn.label} — ${formatNaira(addOn.priceKobo)}`);
    }

    if (state.giftNoteEnabled) {
        const noteAddOn = ADD_ON_MAP.get(BIRTHDAY_NOTE_ID);
        const priceLabel =
            noteAddOn && noteAddOn.kind === "note"
                ? ` — ${formatNaira(noteAddOn.priceKobo)}`
                : "";
        lines.push(`+ Gift Note Card${priceLabel}`);
        lines.push(`  "${state.giftNote.trim()}"`);
    }

    lines.push(
        `GRANOLA: ${state.separateCrunch ? "Pack separately (₦0)" : "Layer inside cup"}`
    );
    lines.push(`-------------------------`);

    if (totals.zone.pricingType === "fixed") {
        lines.push(
            `DELIVERY (${totals.zone.label}): ${totals.zone.feeKobo === 0 ? "₦0 (Pickup)" : formatNaira(totals.zone.feeKobo)}`
        );
        if (totals.totalKobo !== null) {
            lines.push(`TOTAL: ${formatNaira(totals.totalKobo)}`);
        }
    } else {
        lines.push(`SUBTOTAL (EX. DELIVERY): ${formatNaira(totals.subtotalKobo)}`);
        lines.push(`DELIVERY (${totals.zone.label}): QUOTE PENDING`);
        lines.push(`NOTE: Please confirm rider fee before payment.`);
    }

    lines.push(`-------------------------`);
    lines.push(`NAME: ${state.customerName.trim()}`);
    if (totals.zone.id === PICKUP_ZONE_ID) {
        lines.push(`FULFILLMENT: Pickup at ${BATCH_DROP.pickupHub}`);
    } else {
        lines.push(`ADDRESS: ${state.address.trim()}`);
    }

    return lines.join("\n");
}

export function buildWhatsAppUrl(
    state: CartState,
    totals: CartTotals
): string {
    const digits = RAW_WHATSAPP_NUMBER.replace(/\D/g, "");
    const message = formatWhatsAppOrder(state, totals);
    return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}