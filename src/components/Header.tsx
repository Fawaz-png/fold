import { BagButton } from "./BagButton";

interface HeaderProps {
    /** Kept static at 0 in Step 5; wired to live cart count in Step 6. */
    bagCount?: number;
}

export function Header() {
    return (
        <header className="sticky top-8 z-40 h-14 w-full border-b border-espresso/25 bg-cream">
            <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-5 md:px-10 lg:px-16">
                <a
                    href="#top"
                    className="font-display text-2xl font-bold tracking-[0.02em] text-ink"
                >
                    FOLD
                </a>

                <nav
                    aria-label="Primary"
                    className="hidden items-center gap-4 text-[11px] font-medium uppercase tracking-[0.18em] text-ink md:flex"
                >
                    <a href="#menu" className="hover:opacity-65">
                        Menu
                    </a>
                    <span aria-hidden="true" className="text-ink/40">
                        ·
                    </span>
                    <a href="#drops" className="hover:opacity-65">
                        Drops
                    </a>
                    <span aria-hidden="true" className="text-ink/40">
                        ·
                    </span>
                    <a href="#faq" className="hover:opacity-65">
                        FAQ
                    </a>
                </nav>

                <BagButton />
            </div>
        </header>
    );
}