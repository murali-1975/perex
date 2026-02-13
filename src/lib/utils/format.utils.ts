import { APP_CONFIG } from '@/lib/constants/config';

/**
 * Utility class for currency formatting
 */
export class CurrencyFormatter {
    private static readonly LOCALE = APP_CONFIG.DEFAULTS.LOCALE;
    private static readonly CURRENCY = APP_CONFIG.DEFAULTS.CURRENCY;

    /**
     * Format amount as currency with locale
     * @param amount - Amount to format
     * @param locale - Optional locale override
     * @returns Formatted currency string
     */
    static format(amount: number, locale: string = this.LOCALE): string {
        return `₹${amount.toLocaleString(locale)}`;
    }

    /**
     * Format amount in compact notation (K, L)
     * @param amount - Amount to format
     * @returns Compact formatted string
     */
    static formatCompact(amount: number): string {
        if (amount >= 10000000) {
            return `₹${(amount / 10000000).toFixed(1)}Cr`;
        }
        if (amount >= 100000) {
            return `₹${(amount / 100000).toFixed(1)}L`;
        }
        if (amount >= 1000) {
            return `₹${(amount / 1000).toFixed(1)}K`;
        }
        return `₹${amount}`;
    }

    /**
     * Format for chart display
     * @param amount - Amount to format
     * @returns Chart-friendly formatted string
     */
    static formatForChart(amount: number): string {
        if (amount >= 1000) {
            return `₹${(amount / 1000).toFixed(0)}K`;
        }
        return `₹${amount}`;
    }
}

/**
 * Utility class for number formatting
 */
export class NumberFormatter {
    /**
     * Format number with thousands separator
     */
    static format(value: number, locale: string = APP_CONFIG.DEFAULTS.LOCALE): string {
        return value.toLocaleString(locale);
    }

    /**
     * Round to specified decimal places
     */
    static round(value: number, decimals: number = 2): number {
        return Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals);
    }
}
