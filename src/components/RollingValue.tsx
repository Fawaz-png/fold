"use client";

import { AnimatePresence, motion } from "motion/react";
import { GRANOLA_SPRING } from "@/app/lib/motion";

interface RollingValueProps {
    value: string | number;
    /** 1 rolls upward (increment), -1 rolls downward (decrement). */
    direction?: 1 | -1;
    className?: string;
}

export function RollingValue({
    value,
    direction = 1,
    className = "",
}: RollingValueProps) {
    const chars = Array.from(String(value));
    const total = chars.length;

    return (
        <span className={`inline-flex items-baseline tabular-nums ${className}`}>
            {chars.map((char, idx) => {
                const slot = total - idx;
                const isDigit = /^\d$/.test(char);

                if (!isDigit) {
                    return (
                        <span key={`sep-${slot}-${char}`} className="inline-block">
                            {char}
                        </span>
                    );
                }

                return (
                    <span
                        key={`slot-${slot}`}
                        className="relative inline-grid overflow-hidden"
                    >
                        <AnimatePresence mode="popLayout" initial={false}>
                            <motion.span
                                key={`${slot}-${char}`}
                                initial={{ y: `${direction * 100}%`, opacity: 0.25 }}
                                animate={{ y: "0%", opacity: 1 }}
                                exit={{ y: `${direction * -100}%`, opacity: 0.25 }}
                                transition={GRANOLA_SPRING}
                                className="col-start-1 row-start-1 inline-block will-change-transform"
                            >
                                {char}
                            </motion.span>
                        </AnimatePresence>
                    </span>
                );
            })}
        </span>
    );
}