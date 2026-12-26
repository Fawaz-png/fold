export function toKobo(nairaAmount: number, allowNegative = false): number {
    if (typeof nairaAmount !== "number" || !Number.isFinite(nairaAmount)) {
        throw new TypeError("Amount must be a finite number");
    }

    if (!allowNegative && nairaAmount < 0) {
        throw new RangeError("Amount cannot be negative");
    }

    // Math.round prevents IEEE-754 float drift like 19.99 * 100 === 1998.9999999999998
    const kobo = Math.round(nairaAmount * 100);

    if (!Number.isSafeInteger(kobo)) {
        throw new RangeError("Amount exceeds safe integer limits");
    }

    return kobo;
}

export function formatNaira(kobo: number): string {
    if (!Number.isInteger(kobo) || !Number.isSafeInteger(kobo)) {
        throw new TypeError("Kobo amount must be a safe integer");
    }

    const isNegative = kobo < 0;
    const naira = Math.abs(kobo) / 100;
    const hasKobo = Math.abs(kobo) % 100 !== 0;

    const formatted = naira.toLocaleString("en-NG", {
        minimumFractionDigits: hasKobo ? 2 : 0,
        maximumFractionDigits: hasKobo ? 2 : 0,
    });

    // Explicit ₦ prefix guarantees consistent rendering across older Android WebViews
    // that otherwise fall back to "NGN 5,500".
    return `${isNegative ? "-" : ""}₦${formatted}`;
}