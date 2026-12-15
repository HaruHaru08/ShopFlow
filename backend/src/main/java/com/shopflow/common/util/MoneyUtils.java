package com.shopflow.common.util;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.text.NumberFormat;
import java.util.Locale;

/**
 * Money utilities for VND (Vietnamese Dong).
 * VND has no decimal places - stored as integer (cents/đồng).
 * All calculations done in integer to avoid floating point issues.
 */
public class MoneyUtils {

    private static final Locale VIETNAM_LOCALE = new Locale("vi", "VN");
    private static final NumberFormat VND_FORMAT = NumberFormat.getCurrencyInstance(VIETNAM_LOCALE);
    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);

    static {
        VND_FORMAT.setMaximumFractionDigits(0);
        VND_FORMAT.setMinimumFractionDigits(0);
    }

    private MoneyUtils() {}

    /**
     * Format VND amount (stored as integer) to display string.
     * e.g., 150000 -> "150.000 ₫"
     */
    public static String formatVnd(long amount) {
        return VND_FORMAT.format(amount);
    }

    /**
     * Format VND amount from BigDecimal to display string.
     */
    public static String formatVnd(BigDecimal amount) {
        return VND_FORMAT.format(amount.longValue());
    }

    /**
     * Parse display string to VND integer.
     * e.g., "150.000" -> 150000
     */
    public static long parseVnd(String display) {
        String numeric = display.replaceAll("[^\\d]", "");
        return Long.parseLong(numeric);
    }

    /**
     * Calculate percentage of amount (rounded to nearest VND).
     * Uses integer arithmetic to avoid precision loss.
     *
     * @param amount base amount in VND
     * @param percent percentage (e.g., 10 for 10%)
     * @return calculated amount in VND
     */
    public static long calculatePercent(long amount, double percent) {
        return Math.round(amount * percent / 100.0);
    }

    /**
     * Calculate percentage using BigDecimal for precision.
     *
     * @param amount base amount in VND
     * @param percent percentage as BigDecimal (e.g., "10.5" for 10.5%)
     * @return calculated amount in VND
     */
    public static long calculatePercent(BigDecimal amount, BigDecimal percent) {
        return amount.multiply(percent)
                .divide(HUNDRED, 0, RoundingMode.HALF_UP)
                .longValue();
    }

    /**
     * Weighted Average Cost (WAC) calculation for inventory.
     * Formula: (currentQty * currentCost + newQty * newCost) / (currentQty + newCost)
     * Rounded to nearest VND (no decimals).
     *
     * @param currentQty current quantity on hand
     * @param currentCost current weighted average cost per unit
     * @param newQty incoming quantity
     * @param newCost incoming cost per unit
     * @return new weighted average cost per unit
     */
    public static long calculateWac(long currentQty, long currentCost, long newQty, long newCost) {
        if (currentQty + newQty == 0) {
            return 0;
        }
        BigDecimal totalValue = BigDecimal.valueOf(currentQty).multiply(BigDecimal.valueOf(currentCost))
                .add(BigDecimal.valueOf(newQty).multiply(BigDecimal.valueOf(newCost)));
        BigDecimal totalQty = BigDecimal.valueOf(currentQty + newQty);
        return totalValue.divide(totalQty, 0, RoundingMode.HALF_UP).longValue();
    }

    /**
     * Prorate amount proportionally across items.
     * Used for platform voucher distribution (F59).
     * Ensures sum of prorated amounts equals total amount (no rounding loss).
     *
     * @param totalAmount total amount to distribute
     * @param itemSubtotals list of subtotals for each item
     * @return list of prorated amounts (same order as input)
     */
    public static java.util.List<Long> prorate(long totalAmount, java.util.List<Long> itemSubtotals) {
        long sumSubtotals = itemSubtotals.stream().mapToLong(Long::longValue).sum();
        if (sumSubtotals == 0) {
            return itemSubtotals.stream().map(i -> 0L).toList();
        }

        int n = itemSubtotals.size();
        long[] results = new long[n];
        long allocated = 0;

        for (int i = 0; i < n - 1; i++) {
            long subtotal = itemSubtotals.get(i);
            long prorated = BigDecimal.valueOf(totalAmount)
                    .multiply(BigDecimal.valueOf(subtotal))
                    .divide(BigDecimal.valueOf(sumSubtotals), 0, RoundingMode.HALF_UP)
                    .longValue();
            results[i] = prorated;
            allocated += prorated;
        }

        // Last item gets remainder to ensure exact total
        results[n - 1] = totalAmount - allocated;

        return java.util.Arrays.stream(results).boxed().toList();
    }

    /**
     * Safe addition with overflow check.
     */
    public static long safeAdd(long a, long b) {
        long result = a + b;
        if ((a ^ result) < 0 && (a ^ b) >= 0) {
            throw new ArithmeticException("Long overflow in addition");
        }
        return result;
    }

    /**
     * Safe multiplication with overflow check.
     */
    public static long safeMultiply(long a, long b) {
        if (a > 0 && b > 0 && a > Long.MAX_VALUE / b) {
            throw new ArithmeticException("Long overflow in multiplication");
        }
        if (a < 0 && b < 0 && a < Long.MAX_VALUE / b) {
            throw new ArithmeticException("Long overflow in multiplication");
        }
        if (a > 0 && b < 0 && b < Long.MIN_VALUE / a) {
            throw new ArithmeticException("Long overflow in multiplication");
        }
        if (a < 0 && b > 0 && a < Long.MIN_VALUE / b) {
            throw new ArithmeticException("Long overflow in multiplication");
        }
        return a * b;
    }
}