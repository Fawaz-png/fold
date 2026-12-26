"use client";

import { useEffect, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PRINTER_SPRING } from "@/app/lib/motion";

interface ReceiptSheetProps {
    open: boolean;
    onClose: () => void;
    title?: string;
    children: ReactNode;
    className?: string;
}

export function ReceiptSheet({
    open,
    onClose,
    title = "Your bag receipt",
    children,
    className = "",
}: ReceiptSheetProps) {
    useEffect(() => {
        if (!open) return;

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKeyDown);

        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [open, onClose]);

    return (
        <AnimatePresence>
            {open && (
                <div
                    className="fixed inset-0 z-50 flex items-end justify-center md:justify-end md:pr-6"
                    role="dialog"
                    aria-modal="true"
                    aria-label={title}
                >
                    {/* Dimmed backdrop */}
                    <motion.button
                        type="button"
                        aria-label="Close receipt"
                        onClick={onClose}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="absolute inset-0 cursor-default bg-[#1E1410]/60 backdrop-blur-[2px]"
                    />

                    {/* Thermal paper slip */}
                    <motion.div
                        initial={{ y: "105%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "108%" }}
                        transition={PRINTER_SPRING}
                        style={{ "--receipt-bg": "#F8F5EE" } as React.CSSProperties}
                        className={`receipt-perforated-top relative z-10 max-h-[88svh] w-full max-w-lg overflow-y-auto bg-[#F8F5EE] px-5 pb-6 pt-6 text-[#2B1B17] shadow-2xl will-change-transform md:w-[420px] ${className}`}
                    >
                        {children}
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}

interface ReceiptItemRowProps {
    index: number;
    children: ReactNode;
    className?: string;
}

export function ReceiptItemRow({
    index,
    children,
    className = "",
}: ReceiptItemRowProps) {
    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.14 } }}
            transition={{
                duration: 0.24,
                delay: 0.08 + index * 0.04,
                ease: [0.22, 1, 0.36, 1],
            }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

export function ReceiptTearLine({ className = "" }: { className?: string }) {
    return (
        <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.35, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className={`my-4 h-px w-full origin-left border-t border-dashed border-[#2B1B17]/30 ${className}`}
        />
    );
}