import {
    ADD_ONS,
    BATCH_DROP,
    CUP_SIZES,
    DELIVERY_ZONES,
    FLAVORS,
    type AddOn,
    type CupSize,
    type DeliveryZone,
    type Flavor,
} from "@/app/data/menu";

export const CART_STORAGE_KEY = "fold_cart_v1";
export const MAX_GIFT_NOTE_LENGTH = 120;
export const PICKUP_ZONE_ID = "pickup-lekki";
export const SEPARATE_CRUNCH_ID = "separate-crunch";
export const BIRTHDAY_NOTE_ID = "birthday-note";

export interface CartItem {
    flavorId: string;
    size: CupSize;
    quantity: number;
}

export interface CartState {
    items: CartItem[];
    selectedAddOnIds: string[];
    separateCrunch: boolean;
    giftNoteEnabled: boolean;
    giftNote: string;
    zoneId: string;
    customerName: string;
    address: string;
}

export type CartAction =
    | { type: "HYDRATE"; state: CartState }
    | { type: "ADD_ITEM"; flavorId: string; size: CupSize }
    | { type: "UPDATE_QTY"; flavorId: string; size: CupSize; quantity: number }
    | { type: "REMOVE_ITEM"; flavorId: string; size: CupSize }
    | { type: "TOGGLE_ADD_ON"; addOnId: string }
    | { type: "SET_SEPARATE_CRUNCH"; enabled: boolean }
    | { type: "SET_GIFT_NOTE_ENABLED"; enabled: boolean }
    | { type: "SET_GIFT_NOTE"; note: string }
    | { type: "SET_ZONE"; zoneId: string }
    | { type: "SET_CUSTOMER_NAME"; name: string }
    | { type: "SET_ADDRESS"; address: string }
    | { type: "CLEAR_CART" };

export interface CartTotals {
    itemCount: number;
    itemsSubtotalKobo: number;
    addOnsSubtotalKobo: number;
    subtotalKobo: number;
    zone: DeliveryZone;
    deliveryFeeKobo: number | null;
    totalKobo: number | null;
    cupsRemainingAfterCart: number;
}

export const FLAVOR_MAP = new Map<string, Flavor>(
    FLAVORS.map((flavor) => [flavor.id, flavor])
);
export const ADD_ON_MAP = new Map<string, AddOn>(
    ADD_ONS.map((addOn) => [addOn.id, addOn])
);
export const ZONE_MAP = new Map<string, DeliveryZone>(
    DELIVERY_ZONES.map((zone) => [zone.id, zone])
);
const VALID_SIZES = new Set<string>(CUP_SIZES);

function getDefaultZoneId(): string {
    if (ZONE_MAP.has("island-core")) return "island-core";
    return DELIVERY_ZONES[0]?.id ?? PICKUP_ZONE_ID;
}

export const INITIAL_CART_STATE: CartState = {
    items: [],
    selectedAddOnIds: [],
    separateCrunch: true,
    giftNoteEnabled: false,
    giftNote: "",
    zoneId: getDefaultZoneId(),
    customerName: "",
    address: "",
};

function countCups(items: CartItem[]): number {
    return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function cartReducer(state: CartState, action: CartAction): CartState {
    switch (action.type) {
        case "HYDRATE":
            return action.state;

        case "ADD_ITEM": {
            const flavor = FLAVOR_MAP.get(action.flavorId);
            if (!flavor || flavor.soldOut) return state;
            if (countCups(state.items) >= BATCH_DROP.cupsRemaining) return state;

            const existingIdx = state.items.findIndex(
                (item) => item.flavorId === action.flavorId && item.size === action.size
            );

            if (existingIdx === -1) {
                return {
                    ...state,
                    items: [
                        ...state.items,
                        { flavorId: action.flavorId, size: action.size, quantity: 1 },
                    ],
                };
            }

            return {
                ...state,
                items: state.items.map((item, idx) =>
                    idx === existingIdx ? { ...item, quantity: item.quantity + 1 } : item
                ),
            };
        }

        case "UPDATE_QTY": {
            const targetIdx = state.items.findIndex(
                (item) => item.flavorId === action.flavorId && item.size === action.size
            );
            if (targetIdx === -1) return state;

            const normalizedQty = Math.trunc(action.quantity);
            if (normalizedQty <= 0) {
                return {
                    ...state,
                    items: state.items.filter((_, idx) => idx !== targetIdx),
                };
            }

            const otherCups = state.items.reduce(
                (sum, item, idx) => (idx === targetIdx ? sum : sum + item.quantity),
                0
            );
            const maxAllowed = Math.max(0, BATCH_DROP.cupsRemaining - otherCups);
            const clampedQty = Math.min(normalizedQty, maxAllowed);

            if (clampedQty <= 0) {
                return {
                    ...state,
                    items: state.items.filter((_, idx) => idx !== targetIdx),
                };
            }

            return {
                ...state,
                items: state.items.map((item, idx) =>
                    idx === targetIdx ? { ...item, quantity: clampedQty } : item
                ),
            };
        }

        case "REMOVE_ITEM":
            return {
                ...state,
                items: state.items.filter(
                    (item) =>
                        !(item.flavorId === action.flavorId && item.size === action.size)
                ),
            };

        case "TOGGLE_ADD_ON": {
            const addOn = ADD_ON_MAP.get(action.addOnId);
            if (!addOn || addOn.kind !== "paid") return state;

            const exists = state.selectedAddOnIds.includes(action.addOnId);
            return {
                ...state,
                selectedAddOnIds: exists
                    ? state.selectedAddOnIds.filter((id) => id !== action.addOnId)
                    : [...state.selectedAddOnIds, action.addOnId],
            };
        }

        case "SET_SEPARATE_CRUNCH":
            return { ...state, separateCrunch: action.enabled };

        case "SET_GIFT_NOTE_ENABLED":
            return {
                ...state,
                giftNoteEnabled: action.enabled,
                giftNote: action.enabled ? state.giftNote : "",
            };

        case "SET_GIFT_NOTE":
            return {
                ...state,
                giftNote: action.note.slice(0, MAX_GIFT_NOTE_LENGTH),
            };

        case "SET_ZONE":
            if (!ZONE_MAP.has(action.zoneId)) return state;
            return { ...state, zoneId: action.zoneId };

        case "SET_CUSTOMER_NAME":
            return { ...state, customerName: action.name };

        case "SET_ADDRESS":
            return { ...state, address: action.address };

        case "CLEAR_CART":
            return {
                ...INITIAL_CART_STATE,
                customerName: state.customerName,
                address: state.address,
                zoneId: state.zoneId,
            };
    }
}

export function calculateCartTotals(state: CartState): CartTotals {
    let itemCount = 0;
    let itemsSubtotalKobo = 0;

    for (const item of state.items) {
        const flavor = FLAVOR_MAP.get(item.flavorId);
        if (!flavor || flavor.soldOut) continue;
        itemCount += item.quantity;
        itemsSubtotalKobo += flavor.pricesKobo[item.size] * item.quantity;
    }

    let addOnsSubtotalKobo = 0;
    if (itemCount > 0) {
        for (const id of state.selectedAddOnIds) {
            const addOn = ADD_ON_MAP.get(id);
            if (addOn && addOn.kind === "paid") {
                addOnsSubtotalKobo += addOn.priceKobo;
            }
        }

        if (state.giftNoteEnabled) {
            const noteAddOn = ADD_ON_MAP.get(BIRTHDAY_NOTE_ID);
            if (noteAddOn && noteAddOn.kind === "note") {
                addOnsSubtotalKobo += noteAddOn.priceKobo;
            }
        }
    }

    const subtotalKobo = itemsSubtotalKobo + addOnsSubtotalKobo;
    const fallbackZone = DELIVERY_ZONES[0];
    const zone = ZONE_MAP.get(state.zoneId) ?? fallbackZone;

    const deliveryFeeKobo =
        itemCount === 0
            ? 0
            : zone.pricingType === "fixed"
                ? zone.feeKobo
                : null;

    const totalKobo =
        deliveryFeeKobo === null ? null : subtotalKobo + deliveryFeeKobo;

    return {
        itemCount,
        itemsSubtotalKobo,
        addOnsSubtotalKobo,
        subtotalKobo,
        zone,
        deliveryFeeKobo,
        totalKobo,
        cupsRemainingAfterCart: Math.max(0, BATCH_DROP.cupsRemaining - itemCount),
    };
}

/** Validates persisted JSON before trusting it inside React state. */
export function parseStoredCart(raw: string | null): CartState {
    if (!raw) return INITIAL_CART_STATE;

    try {
        const parsed: unknown = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object") return INITIAL_CART_STATE;
        const record = parsed as Record<string, unknown>;

        const rawItems = Array.isArray(record.items) ? record.items : [];
        const seenKeys = new Set<string>();
        const items: CartItem[] = [];
        let runningCups = 0;

        for (const entry of rawItems) {
            if (!entry || typeof entry !== "object") continue;
            const item = entry as Record<string, unknown>;
            const flavorId = typeof item.flavorId === "string" ? item.flavorId : "";
            const size = typeof item.size === "string" ? item.size : "";
            const qty =
                typeof item.quantity === "number" && Number.isFinite(item.quantity)
                    ? Math.trunc(item.quantity)
                    : 0;

            const flavor = FLAVOR_MAP.get(flavorId);
            if (!flavor || flavor.soldOut || !VALID_SIZES.has(size) || qty <= 0) {
                continue;
            }

            const key = `${flavorId}:${size}`;
            if (seenKeys.has(key)) continue;

            const allowed = Math.min(qty, BATCH_DROP.cupsRemaining - runningCups);
            if (allowed <= 0) break;

            seenKeys.add(key);
            runningCups += allowed;
            items.push({ flavorId, size: size as CupSize, quantity: allowed });
        }

        const rawAddOns = Array.isArray(record.selectedAddOnIds)
            ? record.selectedAddOnIds
            : [];
        const selectedAddOnIds = Array.from(
            new Set(
                rawAddOns.filter((id): id is string => {
                    if (typeof id !== "string") return false;
                    const addOn = ADD_ON_MAP.get(id);
                    return addOn !== undefined && addOn.kind === "paid";
                })
            )
        );

        const zoneId =
            typeof record.zoneId === "string" && ZONE_MAP.has(record.zoneId)
                ? record.zoneId
                : INITIAL_CART_STATE.zoneId;

        const giftNoteEnabled = Boolean(record.giftNoteEnabled);
        const giftNote =
            giftNoteEnabled && typeof record.giftNote === "string"
                ? record.giftNote.slice(0, MAX_GIFT_NOTE_LENGTH)
                : "";

        return {
            items,
            selectedAddOnIds,
            separateCrunch:
                typeof record.separateCrunch === "boolean"
                    ? record.separateCrunch
                    : true,
            giftNoteEnabled,
            giftNote,
            zoneId,
            customerName:
                typeof record.customerName === "string" ? record.customerName : "",
            address: typeof record.address === "string" ? record.address : "",
        };
    } catch {
        return INITIAL_CART_STATE;
    }
}