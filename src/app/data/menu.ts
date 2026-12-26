import { toKobo } from "@/app/lib/money";

export const CUP_SIZES = ["350ml", "500ml", "1L"] as const;
export type CupSize = (typeof CUP_SIZES)[number];

export const CUP_SIZE_LABELS: Record<CupSize, string> = {
    "350ml": "350ML",
    "500ml": "500ML",
    "1L": "1L BOWL",
};

export interface Flavor {
    id: string;
    index: string;
    name: string;
    description: string;
    ingredients: string[];
    allergens: string[];
    image: string;
    blockColor: string;
    inkColor: string;
    borderColor: string;
    soldOut: boolean;
    pricesKobo: Record<CupSize, number>;
}

type BaseAddOn = {
    id: string;
    label: string;
    description: string;
};

export type AddOn =
    | (BaseAddOn & { kind: "paid"; priceKobo: number })
    | (BaseAddOn & { kind: "toggle"; priceKobo: 0; defaultSelected: boolean })
    | (BaseAddOn & { kind: "note"; priceKobo: number; maxLength: number });

type BaseDeliveryZone = {
    id: string;
    label: string;
    areas: string;
};

export type DeliveryZone =
    | (BaseDeliveryZone & { pricingType: "fixed"; feeKobo: number })
    | (BaseDeliveryZone & { pricingType: "quote"; quoteNote: string });

export interface BatchDrop {
    code: string;
    dropDay: string;
    cutoff: string;
    pickupHub: string;
    cupsRemaining: number;
    /** Replace with real international digits (no +, spaces, or leading 0), e.g. 2348012345678 */
    whatsappNumber: string;
}

export const BATCH_DROP: BatchDrop = {
    code: "BATCH 08",
    dropDay: "Friday",
    cutoff: "Thu 6 PM",
    pickupHub: "Lekki Phase 1",
    cupsRemaining: 11,
    whatsappNumber: "2340000000000",
};

export const FLAVORS: Flavor[] = [
    {
        id: "berry-riot",
        index: "01",
        name: "Berry Riot",
        description:
            "Thick Greek yogurt folded with slow-cooked strawberry-blueberry compote and crunchy honey-oat granola.",
        ingredients: [
            "Greek yogurt",
            "Strawberry-blueberry compote",
            "Honey-oat granola",
            "Chia seeds",
        ],
        allergens: ["Dairy"],
        image: "/images/berry-riot-4.jpeg",
        blockColor: "#9E1D28",
        inkColor: "#F8F5EE",
        borderColor: "rgba(248, 245, 238, 0.35)",
        soldOut: false,
        pricesKobo: {
            "350ml": toKobo(5500),
            "500ml": toKobo(7500),
            "1L": toKobo(14000),
        },
    },
    {
        id: "mango-sun",
        index: "02",
        name: "Mango Sun",
        description:
            "Vanilla yogurt layered over bright mango puree, toasted coconut flakes, and roasted cashew crunch.",
        ingredients: [
            "Vanilla yogurt",
            "Fresh mango puree",
            "Toasted coconut",
            "Roasted cashews",
        ],
        allergens: ["Dairy", "Tree nuts"],
        image: "/images/mango-sun.jpeg",
        blockColor: "#D98A16",
        inkColor: "#1E1410", // Dark espresso ink — cream washes out on amber
        borderColor: "rgba(30, 20, 16, 0.32)",
        soldOut: false,
        pricesKobo: {
            "350ml": toKobo(5500),
            "500ml": toKobo(7500),
            "1L": toKobo(14000),
        },
    },
    {
        id: "tiger-date-crunch",
        index: "03",
        name: "Tiger-Date Crunch",
        description:
            "House Lagos signature: thick Greek yogurt, date-caramel drizzle, tigernut-oat crumble, and coconut.",
        ingredients: [
            "Greek yogurt",
            "Date-caramel drizzle",
            "Tigernut-oat crumble",
            "Toasted coconut",
        ],
        allergens: ["Dairy"],
        image: "/images/tiger-date-crunch.jpeg",
        blockColor: "#8A331F",
        inkColor: "#F8F5EE",
        borderColor: "rgba(248, 245, 238, 0.35)",
        soldOut: false,
        pricesKobo: {
            "350ml": toKobo(6000),
            "500ml": toKobo(8000),
            "1L": toKobo(15000),
        },
    },
    {
        id: "pistachio-milk",
        index: "04",
        name: "Pistachio Milk",
        description:
            "Creamy yogurt swirled with crushed roasted pistachios, pale blossom honey, and toasted oat crumble.",
        ingredients: [
            "Greek yogurt",
            "Pistachio cream",
            "Blossom honey",
            "Oat crumble",
        ],
        allergens: ["Dairy", "Tree nuts"],
        image: "/images/pistachio-milk.jpeg",
        blockColor: "#3F583A",
        inkColor: "#F8F5EE",
        borderColor: "rgba(248, 245, 238, 0.35)",
        soldOut: false,
        pricesKobo: {
            "350ml": toKobo(6500),
            "500ml": toKobo(8500),
            "1L": toKobo(16000),
        },
    },
    {
        id: "biscoff-espresso",
        index: "05",
        name: "Biscoff & Espresso",
        description:
            "Vanilla Greek yogurt laced with dark cocoa-espresso ribbons, spiced biscuit crumble, and roasted almonds.",
        ingredients: [
            "Vanilla Greek yogurt",
            "Dark cocoa-espresso swirl",
            "Speculoos crumble",
            "Roasted almonds",
        ],
        allergens: ["Dairy", "Tree nuts", "Gluten"],
        image: "/images/biscoff-espresso.jpeg",
        blockColor: "#2B1B17",
        inkColor: "#F8F5EE",
        borderColor: "rgba(248, 245, 238, 0.3)",
        soldOut: false,
        pricesKobo: {
            "350ml": toKobo(6500),
            "500ml": toKobo(8500),
            "1L": toKobo(16000),
        },
    },
];

export const ADD_ONS: AddOn[] = [
    {
        id: "extra-granola",
        kind: "paid",
        label: "Extra Granola",
        description: "Additional pouch of house-baked honey-oat crunch.",
        priceKobo: toKobo(1000),
    },
    {
        id: "extra-drizzle",
        kind: "paid",
        label: "Extra Honey / Date Drizzle",
        description: "Small sealed side pot of blossom honey or date caramel.",
        priceKobo: toKobo(800),
    },
    {
        id: "fresh-fruit-boost",
        kind: "paid",
        label: "Fresh Fruit Boost",
        description: "Extra layered berries or ripe mango depending on your cup.",
        priceKobo: toKobo(1500),
    },
    {
        id: "separate-crunch",
        kind: "toggle",
        label: "Pack Granola Separately",
        description: "Kept dry on delivery so every scoop stays loud.",
        priceKobo: 0,
        defaultSelected: true,
    },
    {
        id: "birthday-note",
        kind: "note",
        label: "Birthday / Gift Note Card",
        description: "Handwritten cream card tucked into the drop bag.",
        priceKobo: toKobo(1000),
        maxLength: 120,
    },
];

export const DELIVERY_ZONES: DeliveryZone[] = [
    {
        id: "pickup-lekki",
        label: "Pickup — Lekki Ph 1",
        areas: "Self-pickup after confirmation",
        pricingType: "fixed",
        feeKobo: 0,
    },
    {
        id: "island-core",
        label: "Island Core",
        areas: "Lekki Ph 1, Ikate, VI, Ikoyi",
        pricingType: "fixed",
        feeKobo: toKobo(2500),
    },
    {
        id: "island-axis",
        label: "Lekki / Ajah Axis",
        areas: "Chevron, Ajah, Oniru",
        pricingType: "fixed",
        feeKobo: toKobo(3500),
    },
    {
        id: "mainland-core",
        label: "Mainland Core",
        areas: "Yaba, Surulere, Gbagada, Ikeja",
        pricingType: "fixed",
        feeKobo: toKobo(4500),
    },
    {
        id: "outskirts",
        label: "Outskirts",
        areas: "Ikorodu, Alimosho & beyond",
        pricingType: "quote",
        quoteNote: "Rider fee confirmed on WhatsApp before payment.",
    },
];

export const FLAVOR_BY_ID = new Map<string, Flavor>(
    FLAVORS.map((flavor) => [flavor.id, flavor]),
);
export const ADD_ON_BY_ID = new Map<string, AddOn>(
    ADD_ONS.map((addOn) => [addOn.id, addOn]),
);
export const DELIVERY_ZONE_BY_ID = new Map<string, DeliveryZone>(
    DELIVERY_ZONES.map((zone) => [zone.id, zone]),
);