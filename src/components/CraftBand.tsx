"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { CREAM_SPRING } from "@/app/lib/motion";

export function CraftBand() {
  const sectionRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const smooth = useSpring(scrollYProgress, CREAM_SPRING);

  const frameClip = useTransform(
    smooth,
    [0.02, 0.42],
    ["inset(12% 5% 12% 5%)", "inset(0% 0% 0% 0%)"]
  );
  const photoY = useTransform(smooth, [0, 1], ["-7%", "7%"]);
  const photoScale = useTransform(smooth, [0, 0.5, 1], [1.05, 1.0, 1.04]);
  const copyY = useTransform(smooth, [0, 1], [28, -28]);

  return (
    <section
      ref={sectionRef}
      className="relative z-10 h-[540px] w-full overflow-hidden border-y border-espresso/15 bg-[#1E1410] sm:h-[620px] md:h-[78vh] md:min-h-[540px] md:max-h-[760px]"
    >
      {/* Expanding pour frame — opens outward to full bleed as band enters */}
      <motion.div
        style={{ clipPath: frameClip }}
        className="pointer-events-none absolute inset-0 will-change-[clip-path]"
      >
        <motion.div
          style={{ y: photoY, scale: photoScale }}
          className="absolute inset-x-0 -top-[10%] h-[120%] will-change-transform"
        >
          <Image
            src="/images/hero-honey-pour.jpeg"
            alt="Honey pouring onto a Berry Riot parfait with strawberries, blueberries, and oat granola"
            fill
            sizes="100vw"
            className="object-cover object-[50%_75%]"
          />
        </motion.div>

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#1E1410]/82 via-[#1E1410]/38 to-[#1E1410]/15 md:bg-[linear-gradient(90deg,rgba(30,20,16,0.78)_0%,rgba(30,20,16,0.48)_42%,rgba(30,20,16,0)_68%)]"
        />
      </motion.div>

      <div className="relative z-10 mx-auto flex h-full max-w-[1440px] items-end px-5 pb-12 md:items-center md:px-10 md:pb-0 lg:px-16">
        <motion.div
          style={{ y: copyY }}
          className="max-w-[44ch] text-[#F7F3EA] will-change-transform"
        >
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#F7F3EA]/80">
            How it&apos;s packed
          </p>
          <h2 className="mt-3 font-display text-[clamp(2.25rem,4.2vw,3.75rem)] font-medium leading-[1.02] tracking-[-0.02em]">
            Layered cold,
            <br />
            <span className="italic">granola packed on the side.</span>
          </h2>
          <p className="mt-4 max-w-[38ch] text-[15px] leading-relaxed text-[#F7F3EA]/88">
            Made in Lekki Phase 1 in weekly batches. The granola comes in a
            separate pouch so it isn&apos;t sitting in yogurt before you open
            the cup.
          </p>
        </motion.div>
      </div>
    </section>
  );
}