import { BATCH_DROP } from "@/app/data/menu";

export function Footer() {
    return (
        <footer className="bg-espresso px-5 pb-10 pt-14 text-cream md:px-10 md:pt-20 lg:px-16">
            <div className="mx-auto max-w-[1440px]">
                <div className="flex flex-col gap-8 border-b border-cream/20 pb-10 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-cream/70">
                            {BATCH_DROP.code} · {BATCH_DROP.pickupHub}
                        </p>
                        <p className="mt-2 max-w-[36ch] text-[14px] leading-relaxed text-cream/80">
                            Small-batch Lagos parfaits made cold for Wed / Fri / Sun drops.
                            Dairy and tree nuts handled in one kitchen.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-6 text-[11px] font-medium uppercase tracking-[0.18em]">
                        <a href="#menu" className="hover:opacity-70">
                            Menu
                        </a>
                        <a href="#drops" className="hover:opacity-70">
                            Drops
                        </a>
                        <a href="#faq" className="hover:opacity-70">
                            FAQ
                        </a>
                    </div>
                </div>

                <p
                    aria-hidden="true"
                    className="mt-8 font-display text-[clamp(4.5rem,20vw,15rem)] font-medium leading-[0.82] tracking-[-0.03em] text-cream"
                >
                    FOLD
                </p>

                <div className="mt-6 flex flex-col gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-cream/60 sm:flex-row sm:justify-between">
                    <span>© 2026 FOLD Lagos</span>
                    <span>Orders confirmed on WhatsApp</span>
                </div>
            </div>
        </footer>
    );
}