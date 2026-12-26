import { BATCH_DROP } from "@/app/data/menu";

export function BatchBar() {
    return (
        <div className="sticky top-0 z-50 flex h-8 w-full items-center justify-center bg-espresso px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-cream">
            <p className="truncate">
                {BATCH_DROP.code} · {BATCH_DROP.dropDay.slice(0, 3).toUpperCase()} DROP
                <span className="hidden sm:inline">
                    {" "}
                    · CLOSES {BATCH_DROP.cutoff.toUpperCase()}
                </span>
            </p>
        </div>
    );
}