"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FLAVORS } from "@/app/data/menu";
import { GRANOLA_SPRING } from "@/app/lib/motion";

export function MenuLayerRail() {
    const mobileFillsRef = useRef<(HTMLSpanElement | null)[]>([]);
    const desktopFillsRef = useRef<(HTMLSpanElement | null)[]>([]);
    const [activeIndex, setActiveIndex] = useState<number>(-1);
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

    useEffect(() => {
        let rafId = 0;

        const measure = () => {
            rafId = 0;
            const menuEl = document.getElementById("menu");
            if (!menuEl) return;

            const scrollY = window.scrollY;
            const probe = scrollY + Math.round(window.innerHeight * 0.5);

            const anchors = FLAVORS.map((flavor) => {
                const el = document.getElementById(`flavor-${flavor.id}`);
                return el ? el.getBoundingClientRect().top + scrollY : null;
            });
            const menuBottom = menuEl.getBoundingClientRect().bottom + scrollY;

            let nextActive = -1;

            FLAVORS.forEach((_, idx) => {
                const start = anchors[idx];
                const nextAnchor = anchors[idx + 1];
                const end =
                    nextAnchor !== null && nextAnchor !== undefined
                        ? nextAnchor
                        : menuBottom;

                if (start === null) return;

                const raw = (probe - start) / Math.max(1, end - start);
                const progress = Math.max(0, Math.min(1, raw));

                const mobileFill = mobileFillsRef.current[idx];
                if (mobileFill) mobileFill.style.transform = `scaleX(${progress})`;

                const desktopFill = desktopFillsRef.current[idx];
                if (desktopFill) desktopFill.style.transform = `scaleY(${progress})`;

                if (probe >= start && probe < end) {
                    nextActive = idx;
                }
            });

            setActiveIndex((prev) => (prev === nextActive ? prev : nextActive));
        };

        const schedule = () => {
            if (rafId) return;
            rafId = window.requestAnimationFrame(measure);
        };

        measure();
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);

        const menuEl = document.getElementById("menu");
        const ro = menuEl ? new ResizeObserver(schedule) : null;
        if (menuEl && ro) ro.observe(menuEl);

        return () => {
            if (rafId) window.cancelAnimationFrame(rafId);
            window.removeEventListener("scroll", schedule);
            window.removeEventListener("resize", schedule);
            ro?.disconnect();
        };
    }, []);

    const jumpToFlavor = (id: string) => {
        const target = document.getElementById(`flavor-${id}`);
        target?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const labelIndex = hoveredIndex ?? (activeIndex >= 0 ? activeIndex : null);

    return (
        <>
            {/* Mobile: 5-segment layered progress strip along the top edge */}
            <nav
                aria-label="Flavor menu progress"
                className="fixed inset-x-0 top-0 z-50 flex h-[6px] gap-[2px] bg-[#1E1410]/90 p-[1px] md:hidden"
            >
                {FLAVORS.map((flavor, idx) => (
                    <button
                        key={flavor.id}
                        type="button"
                        onClick={() => jumpToFlavor(flavor.id)}
                        aria-label={`Jump to ${flavor.name}`}
                        className="relative h-full flex-1 overflow-hidden bg-white/15"
                    >
                        <span
                            ref={(node) => {
                                mobileFillsRef.current[idx] = node;
                            }}
                            style={{
                                backgroundColor: flavor.blockColor,
                                transform: "scaleX(0)",
                            }}
                            className="block h-full w-full origin-left will-change-transform"
                        />
                    </button>
                ))}
            </nav>

            {/* Desktop: dark-housed parfait cross-section jump rail */}
            <nav
                aria-label="Flavor menu layers"
                className="fixed right-3 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-1.5 md:flex"
            >
                <div className="flex flex-col items-end gap-1.5 rounded-sm border border-[#F8F5EE]/20 bg-[#1E1410]/45 p-1.5 backdrop-blur-sm">
                    {FLAVORS.map((flavor, idx) => {
                        const isLit = labelIndex === idx;
                        const isActive = activeIndex === idx;

                        return (
                            <button
                                key={flavor.id}
                                type="button"
                                onClick={() => jumpToFlavor(flavor.id)}
                                onMouseEnter={() => setHoveredIndex(idx)}
                                onMouseLeave={() => setHoveredIndex(null)}
                                onFocus={() => setHoveredIndex(idx)}
                                onBlur={() => setHoveredIndex(null)}
                                aria-label={`Jump to ${flavor.name}`}
                                className="group relative flex items-center focus:outline-none"
                            >
                                <AnimatePresence>
                                    {isLit && (
                                        <motion.span
                                            initial={{ opacity: 0, x: 8 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: 8 }}
                                            transition={GRANOLA_SPRING}
                                            className="pointer-events-none absolute right-6 whitespace-nowrap border border-[#1E1410]/20 bg-[#F8F5EE]/95 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#2B1B17] backdrop-blur-sm"
                                        >
                                            {flavor.index} · {flavor.name}
                                        </motion.span>
                                    )}
                                </AnimatePresence>

                                <span
                                    className={`relative block h-7 w-[8px] overflow-hidden bg-[#F8F5EE]/15 transition-all duration-150 group-hover:scale-x-125 ${isActive
                                            ? "ring-1 ring-[#F8F5EE] ring-offset-1 ring-offset-[#1E1410]/50"
                                            : "border border-[#F8F5EE]/25"
                                        }`}
                                >
                                    <span
                                        ref={(node) => {
                                            desktopFillsRef.current[idx] = node;
                                        }}
                                        style={{
                                            backgroundColor: flavor.blockColor,
                                            transform: "scaleY(0)",
                                        }}
                                        className="block h-full w-full origin-top will-change-transform"
                                    />
                                </span>
                            </button>
                        );
                    })}
                </div>
            </nav>
        </>
    );
}