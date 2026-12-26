"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
    motion,
    useReducedMotion,
    useScroll,
    useSpring,
    useTransform,
} from "motion/react";
import { type Flavor } from "@/app/data/menu";
import { FlavorOrderControls } from "@/components/FlavorOrderControls";
import { CREAM_SPRING } from "@/app/lib/motion";

const LIVING_FLAVOR_ID = "pistachio-milk";
const LIVING_VIDEO_SRC = "/images/pistachio-milk.mp4";

// Pace knobs:
// - Current (~1,500–1,600px per flavor on desktop): "h-[80svh] md:h-[110svh]"
// - Slower showcase feel: "h-[110svh] md:h-[150svh]"
// - Faster: "h-[60svh] md:h-[80svh]"
const HOLD_RUNWAY_CLASS = "h-[80svh] md:h-[110svh]";
const LAST_HOLD_RUNWAY_CLASS = "h-[65svh] md:h-[90svh]";

interface FlavorSlabProps {
    flavor: Flavor;
    isFeatured?: boolean;
    orderIndex: number;
    isLast?: boolean;
}

interface FlavorMediaProps {
    flavor: Flavor;
    sizes: string;
    shouldPlayVideo: boolean;
    onVideoError: () => void;
}

function getHeaderElement(): HTMLElement | null {
    const explicit = document.querySelector<HTMLElement>("[data-site-header]");
    if (explicit) return explicit;

    const header = document.querySelector<HTMLElement>("header");
    if (!header) return null;

    const headerPos = getComputedStyle(header).position;
    if (headerPos === "sticky" || headerPos === "fixed") return header;

    let curr: HTMLElement | null = header.parentElement;
    while (curr && curr !== document.body && curr !== document.documentElement) {
        const pos = getComputedStyle(curr).position;
        if (pos === "sticky" || pos === "fixed") return curr;
        curr = curr.parentElement;
    }

    return header;
}

function getHeaderHeight(headerEl: HTMLElement | null): number {
    if (!headerEl) return 104;

    const rectHeight = headerEl.getBoundingClientRect().height;
    const style = getComputedStyle(headerEl);
    const computedTop = Number.parseFloat(style.top);
    const topOffset =
        (style.position === "sticky" || style.position === "fixed") &&
            Number.isFinite(computedTop) &&
            computedTop > 0
            ? computedTop
            : 0;

    return Math.round(rectHeight + topOffset);
}

function FlavorMedia({
    flavor,
    sizes,
    shouldPlayVideo,
    onVideoError,
}: FlavorMediaProps) {
    const soldOutClass = flavor.soldOut ? "opacity-60 grayscale" : "";

    if (shouldPlayVideo) {
        return (
            <video
                src={LIVING_VIDEO_SRC}
                poster={flavor.image}
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                aria-label={`${flavor.name} parfait in a clear straight-sided glass`}
                onError={onVideoError}
                className={`h-full w-full object-cover ${soldOutClass}`}
            />
        );
    }

    return (
        <Image
            src={flavor.image}
            alt={`${flavor.name} parfait in a clear straight-sided glass`}
            fill
            sizes={sizes}
            className={`object-cover ${soldOutClass}`}
        />
    );
}

export function FlavorSlab({
    flavor,
    isFeatured = false,
    orderIndex,
    isLast = false,
}: FlavorSlabProps) {
    const reverseOnDesktop = orderIndex % 2 === 1;
    const slabRef = useRef<HTMLElement | null>(null);
    const holdRef = useRef<HTMLDivElement | null>(null);
    const [headerHeight, setHeaderHeight] = useState(104);
    const [stickyTop, setStickyTop] = useState(104);
    const [videoFailed, setVideoFailed] = useState(false);
    const prefersReducedMotion = useReducedMotion();

    const shouldPlayVideo =
        flavor.id === LIVING_FLAVOR_ID && !videoFailed && !prefersReducedMotion;

    useEffect(() => {
        const el = slabRef.current;
        if (!el) return;

        const headerEl = getHeaderElement();

        const updateOffsets = () => {
            const nextHeader = getHeaderHeight(headerEl);
            const nextTop = Math.min(
                nextHeader,
                Math.round(window.innerHeight - el.offsetHeight)
            );

            setHeaderHeight((prev) => (prev === nextHeader ? prev : nextHeader));
            setStickyTop((prev) => (prev === nextTop ? prev : nextTop));
        };

        updateOffsets();
        const ro = new ResizeObserver(updateOffsets);
        ro.observe(el);
        if (headerEl) ro.observe(headerEl);
        window.addEventListener("resize", updateOffsets);

        return () => {
            ro.disconnect();
            window.removeEventListener("resize", updateOffsets);
        };
    }, []);

    // 1. Entry & pass parallax
    const { scrollYProgress } = useScroll({
        target: slabRef,
        offset: ["start end", "end start"],
    });
    const smooth = useSpring(scrollYProgress, CREAM_SPRING);

    const indexY = useTransform(smooth, [0, 1], [65, -65]);
    const copyY = useTransform(smooth, [0, 1], [28, -28]);
    const photoY = useTransform(smooth, [0, 1], ["-6%", "6%"]);
    const photoScale = useTransform(smooth, [0, 0.5, 1], [1.05, 1.0, 1.04]);

    // 2. Pinned hold progression — visibly responds to every scroll tick
    const { scrollYProgress: holdProgress } = useScroll({
        target: holdRef,
        offset: ["start end", "end end"],
    });
    const smoothHold = useSpring(holdProgress, CREAM_SPRING);

    const holdPhotoScale = useTransform(smoothHold, [0, 1], [1, 1.08]);
    const holdIndexY = useTransform(smoothHold, [0, 1], [0, 44]);
    const dwellScaleX = useTransform(smoothHold, [0, 1], [0, 1]);

    // 3. Fold exit — starts only after the hold runway finishes
    const { scrollYProgress: exitProgress } = useScroll({
        target: holdRef,
        offset: ["end end", "end start"],
    });
    const smoothExit = useSpring(exitProgress, CREAM_SPRING);

    const exitScale = useTransform(smoothExit, [0, 1], [1, isLast ? 1 : 0.93]);
    const exitY = useTransform(smoothExit, [0, 1], [0, isLast ? 0 : 28]);
    const dimOpacity = useTransform(smoothExit, [0, 1], [0, isLast ? 0 : 0.34]);

    return (
        <>
            <div
                id={`flavor-${flavor.id}`}
                aria-hidden="true"
                style={{ scrollMarginTop: `${headerHeight}px` }}
                className="pointer-events-none h-0 w-full"
            />

            <article
                ref={slabRef}
                style={{
                    top: `${stickyTop}px`,
                    zIndex: orderIndex + 1,
                    backgroundColor: "#1E1410",
                }}
                className="sticky w-full overflow-hidden"
            >
                <motion.div
                    style={{
                        backgroundColor: flavor.blockColor,
                        color: flavor.inkColor,
                        scale: exitScale,
                        y: exitY,
                        minHeight: `calc(100dvh - ${headerHeight}px)`,
                    }}
                    className={`relative flex w-full origin-center items-center px-5 py-12 will-change-transform md:px-10 md:py-10 lg:px-16 lg:py-12 ${orderIndex > 0 ? "border-t border-black/10" : ""
                        }`}
                >
                    {/* Espresso scrim darkens this slab as the next flavor folds over it */}
                    <motion.div
                        aria-hidden="true"
                        style={{ opacity: dimOpacity }}
                        className="pointer-events-none absolute inset-0 z-20 bg-[#1E1410]"
                    />

                    {/* Hairline dwell progress along the bottom edge during the hold */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[3px]"
                    >
                        <span
                            style={{ backgroundColor: flavor.inkColor }}
                            className="block h-full w-full opacity-[0.14]"
                        />
                        <motion.span
                            style={{ scaleX: dwellScaleX, backgroundColor: flavor.inkColor }}
                            className="absolute inset-0 block h-full w-full origin-left opacity-55 will-change-transform"
                        />
                    </div>

                    {/* Oversized counter-parallax index — clears the header and drifts down gently on hold */}
                    <motion.span
                        aria-hidden="true"
                        style={{ y: indexY }}
                        className={`pointer-events-none absolute right-3 top-3 select-none font-display text-[7.5rem] font-medium leading-none opacity-[0.12] will-change-transform md:top-6 md:text-[clamp(8rem,22vw,18rem)] md:opacity-[0.09] ${reverseOnDesktop ? "md:left-8 md:right-auto" : "md:right-8"
                            }`}
                    >
                        <motion.span
                            style={{ y: holdIndexY }}
                            className="block will-change-transform"
                        >
                            {flavor.index}
                        </motion.span>
                    </motion.span>

                    <div className="relative z-10 mx-auto grid w-full max-w-[1440px] gap-8 md:grid-cols-12 md:items-center md:gap-12">
                        <motion.div
                            style={{ y: copyY }}
                            className={`flex flex-col items-center text-center will-change-transform md:col-span-6 md:items-start md:text-left ${reverseOnDesktop ? "md:order-2" : "md:order-1"
                                }`}
                        >
                            <p className="text-[11px] font-medium uppercase tracking-[0.2em] opacity-85">
                                {isFeatured ? "First up" : "Flavor"} · {flavor.index}
                            </p>

                            <h2 className="mt-2 font-display text-[clamp(2.5rem,4.5vw,3.75rem)] font-medium italic leading-[0.98] tracking-[-0.02em] md:not-italic md:uppercase">
                                {flavor.name}
                            </h2>

                            <p className="mt-3 max-w-[40ch] text-[15px] leading-relaxed opacity-90">
                                {flavor.description}
                            </p>

                            {/* Mobile scrubbed photo / living cup */}
                            <div
                                style={{ borderColor: flavor.borderColor }}
                                className="relative mt-7 aspect-[4/5] w-full max-w-[360px] overflow-hidden border md:hidden"
                            >
                                <motion.div
                                    style={{ y: photoY, scale: photoScale }}
                                    className="absolute inset-x-0 -top-[10%] h-[120%] will-change-transform"
                                >
                                    <motion.div
                                        style={{ scale: holdPhotoScale }}
                                        className="relative h-full w-full will-change-transform"
                                    >
                                        <FlavorMedia
                                            flavor={flavor}
                                            sizes="90vw"
                                            shouldPlayVideo={shouldPlayVideo}
                                            onVideoError={() => setVideoFailed(true)}
                                        />
                                    </motion.div>
                                </motion.div>
                            </div>

                            <FlavorOrderControls flavor={flavor} />
                        </motion.div>

                        {/* Desktop scrubbed photo / living cup */}
                        <div
                            className={`hidden md:col-span-6 md:block ${reverseOnDesktop ? "md:order-1" : "md:order-2"
                                }`}
                        >
                            <div
                                style={{
                                    borderColor: flavor.borderColor,
                                    maxWidth: `clamp(220px, calc((100dvh - ${headerHeight + 96}px) * 0.8), 460px)`,
                                }}
                                className="relative mx-auto aspect-[4/5] w-full overflow-hidden border"
                            >
                                <motion.div
                                    style={{ y: photoY, scale: photoScale }}
                                    className="absolute inset-x-0 -top-[10%] h-[120%] will-change-transform"
                                >
                                    <motion.div
                                        style={{ scale: holdPhotoScale }}
                                        className="relative h-full w-full will-change-transform"
                                    >
                                        <FlavorMedia
                                            flavor={flavor}
                                            sizes="(min-width: 1024px) 460px, 42vw"
                                            shouldPlayVideo={shouldPlayVideo}
                                            onVideoError={() => setVideoFailed(true)}
                                        />
                                    </motion.div>
                                </motion.div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </article>

            {/* Hold runway + fold trigger */}
            <div
                ref={holdRef}
                aria-hidden="true"
                className={`pointer-events-none w-full ${isLast ? LAST_HOLD_RUNWAY_CLASS : HOLD_RUNWAY_CLASS
                    }`}
            />
        </>
    );
}