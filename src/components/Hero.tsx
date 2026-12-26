"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { BATCH_DROP, FLAVORS } from "@/app/data/menu";
import { CREAM_SPRING, FOLD_EASE } from "@/app/lib/motion";

export function Hero() {
    const heroFlavor = FLAVORS[0];
    const sectionRef = useRef<HTMLElement | null>(null);

    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ["start start", "end start"],
    });
    const smooth = useSpring(scrollYProgress, CREAM_SPRING);

    const copyY = useTransform(smooth, [0, 1], [0, -28]);
    const imageY = useTransform(smooth, [0, 1], ["-4%", "7%"]);
    const imageScale = useTransform(smooth, [0, 1], [1.0, 1.05]);

    if (!heroFlavor) return null;

    return (
        <section
            ref={sectionRef}
            id="top"
            className="relative overflow-x-clip bg-cream px-5 pb-10 pt-6 md:px-10 md:py-12 lg:px-16 lg:py-14"
        >
            <div className="mx-auto grid max-w-[1440px] gap-6 md:grid-cols-12 md:items-center md:gap-12">
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, ease: FOLD_EASE }}
                    style={{ y: copyY }}
                    className="flex flex-col will-change-transform md:col-span-6 md:max-w-[540px]"
                >
                    <p
                        aria-hidden="true"
                        className="font-display text-[clamp(4.5rem,25vw,6.5rem)] font-medium leading-[0.86] tracking-[-0.02em] text-ink md:hidden"
                    >
                        FOLD
                    </p>

                    <p className="mt-4 hidden text-[11px] font-medium uppercase tracking-[0.2em] text-ink/70 md:mt-0 md:block">
                        {BATCH_DROP.code} · {BATCH_DROP.dropDay} drop
                    </p>

                    <h1 className="mt-2 font-display text-[clamp(2.1rem,4.6vw,4.4rem)] font-medium leading-[1.0] tracking-[-0.02em] text-ink md:mt-5">
                        Greek yogurt parfaits,
                        <br />
                        <span className="italic">made for the weekend.</span>
                    </h1>

                    <p className="mt-3 text-[15px] leading-relaxed text-ink/80 md:mt-6 md:max-w-[44ch] md:text-base">
                        <span className="md:hidden">
                            Strained yogurt, fruit compote, granola packed on the side.
                        </span>
                        <span className="hidden md:inline">
                            Strained yogurt, fruit compote, and granola sealed in its own
                            pouch so it stays crunchy until you eat it. Orders close{" "}
                            {BATCH_DROP.cutoff}.
                        </span>
                    </p>

                    <div className="mt-7 hidden flex-col items-start gap-3 md:flex">
                        <a
                            href="#menu"
                            className="inline-flex h-12 items-center justify-center bg-espresso px-7 text-[12px] font-medium uppercase tracking-[0.14em] text-cream transition-[opacity,transform] duration-150 hover:opacity-90 active:scale-[0.98]"
                        >
                            See This Week&apos;s Menu →
                        </a>
                        <p className="text-[12px] text-ink/65">
                            {BATCH_DROP.dropDay} delivery · Pickup {BATCH_DROP.pickupHub}
                        </p>
                    </div>
                </motion.div>

                <div className="md:col-span-6">
                    <div className="relative mx-auto aspect-[4/5] w-full max-w-[480px] overflow-hidden border border-ink/75 bg-linen md:ml-auto md:mr-0 md:aspect-[5/4] md:max-w-[540px]">
                        <motion.div
                            style={{ y: imageY, scale: imageScale }}
                            className="absolute inset-x-0 -top-[10%] h-[120%] will-change-transform"
                        >
                            <Image
                                src={heroFlavor.image}
                                alt={`${heroFlavor.name} Greek yogurt parfait in a clear straight-sided glass`}
                                fill
                                priority
                                sizes="(min-width: 1024px) 540px, (min-width: 768px) 45vw, 92vw"
                                className="object-cover md:object-[50%_80%]"
                            />
                        </motion.div>
                    </div>
                </div>

                <div className="md:hidden">
                    <a
                        href="#menu"
                        className="flex h-12 w-full items-center justify-center bg-espresso text-[12px] font-medium uppercase tracking-[0.16em] text-cream transition-transform duration-150 active:scale-[0.98]"
                    >
                        Order {BATCH_DROP.dropDay} Drop
                    </a>
                    <p className="mt-2.5 text-center text-[12px] text-ink/65">
                        {BATCH_DROP.dropDay} delivery · Pickup {BATCH_DROP.pickupHub}
                    </p>
                </div>
            </div>
        </section>
    );
}