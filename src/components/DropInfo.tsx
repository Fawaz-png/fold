import { ADD_ONS, BATCH_DROP, DELIVERY_ZONES } from "@/app/data/menu";
import { formatNaira } from "@/app/lib/money";

const FAQS = [
    {
        q: "When do orders close?",
        a: "All drops close at 6 PM the day before delivery. Transfer confirmation locks your cup inside the active batch.",
    },
    {
        q: "Will my granola arrive soggy?",
        a: "No. Separate granola packaging is turned on by default at ₦0 so the crunch stays dry until you scoop.",
    },
    {
        q: "How long do cups stay fresh?",
        a: "Keep refrigerated immediately on arrival. Best texture and flavor are within 48–72 hours of drop.",
    },
    {
        q: "Allergens?",
        a: "All flavors contain dairy and are prepared in one kitchen that also handles tree nuts (cashews, pistachios, almonds) and gluten.",
    },
] as const;

export function DropInfo() {
    return (
        <section
            id="drops"
            className="scroll-mt-24 bg-linen px-5 py-16 text-ink md:px-10 md:py-24 lg:px-16"
        >
            <div className="mx-auto max-w-[1440px]">
                <div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
                    {/* Left: Drop schedule + add-ons */}
                    <div className="lg:col-span-5">
                        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-ink/70">
                            How Drops Work
                        </p>
                        <h2 className="mt-3 font-display text-[clamp(2rem,3.5vw,3rem)] font-medium leading-[1.02] tracking-[-0.02em]">
                            Wed / Fri / Sun.
                            <br />
                            <span className="italic">Payment holds your slot.</span>
                        </h2>
                        <p className="mt-4 max-w-[44ch] text-[15px] leading-relaxed text-ink/80">
                            Active batch: <strong className="font-semibold">{BATCH_DROP.code}</strong>{" "}
                            ({BATCH_DROP.dropDay} drop, closes {BATCH_DROP.cutoff}).{" "}
                            {BATCH_DROP.cupsRemaining} cups remaining. Dispatched from{" "}
                            {BATCH_DROP.pickupHub}.
                        </p>

                        <div className="mt-10 border-t border-espresso/20 pt-6">
                            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/70">
                                Optional Add-Ons
                            </h3>
                            <ul className="mt-4 divide-y divide-espresso/15">
                                {ADD_ONS.map((addOn) => (
                                    <li
                                        key={addOn.id}
                                        className="flex items-start justify-between gap-4 py-3 text-[14px]"
                                    >
                                        <div>
                                            <p className="font-medium text-ink">{addOn.label}</p>
                                            <p className="mt-0.5 text-[13px] text-ink/70">
                                                {addOn.description}
                                            </p>
                                        </div>
                                        <span className="shrink-0 font-mono text-[12px] [font-variant-numeric:tabular-nums]">
                                            {addOn.kind === "toggle"
                                                ? "FREE"
                                                : `+${formatNaira(addOn.priceKobo)}`}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Right: Delivery zones */}
                    <div className="lg:col-span-7">
                        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-ink/70">
                            Delivery Zones — Lagos
                        </p>
                        <div className="mt-4 divide-y divide-espresso/20 border-y border-espresso/20">
                            {DELIVERY_ZONES.map((zone) => (
                                <div
                                    key={zone.id}
                                    className="flex items-start justify-between gap-4 py-4"
                                >
                                    <div>
                                        <p className="text-[15px] font-medium text-ink">
                                            {zone.label}
                                        </p>
                                        <p className="mt-0.5 text-[13px] text-ink/70">
                                            {zone.areas}
                                        </p>
                                        {zone.pricingType === "quote" && (
                                            <p className="mt-1 text-[12px] italic text-ink/70">
                                                {zone.quoteNote}
                                            </p>
                                        )}
                                    </div>
                                    <span className="shrink-0 text-right font-mono text-[13px] font-bold [font-variant-numeric:tabular-nums]">
                                        {zone.pricingType === "fixed"
                                            ? zone.feeKobo === 0
                                                ? "₦0"
                                                : formatNaira(zone.feeKobo)
                                            : "QUOTE"}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* FAQ strip */}
                <div
                    id="faq"
                    className="scroll-mt-24 mt-16 border-t border-espresso/20 pt-12 md:mt-24"
                >
                    <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-ink/70">
                        FAQ
                    </p>
                    <div className="mt-6 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
                        {FAQS.map((item) => (
                            <div key={item.q}>
                                <h3 className="font-display text-xl font-medium leading-snug text-ink">
                                    {item.q}
                                </h3>
                                <p className="mt-2 text-[14px] leading-relaxed text-ink/75">
                                    {item.a}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}