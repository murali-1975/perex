import { Timeframe, DateRange } from '@/lib/types/common.types';

/**
 * Utility class for date range calculations based on timeframe
 */
export class DateRangeCalculator {
    /**
     * Get date range for a given timeframe
     * @param timeframe - The timeframe to calculate range for
     * @returns Object with start and end dates
     */
    static getRange(timeframe: Timeframe): DateRange {
        const now = new Date();
        let start: Date;

        switch (timeframe) {
            case 'week':
                start = this.subtractDays(now, 7);
                break;
            case 'month':
                start = this.getStartOfMonth(now);
                break;
            case 'month30':
                start = this.subtractDays(now, 30);
                break;
            case 'quarter':
                start = this.subtractDays(now, 90);
                break;
            default:
                start = this.getStartOfMonth(now);
        }

        return { start, end: now };
    }

    /**
     * Subtract days from a date
     */
    private static subtractDays(date: Date, days: number): Date {
        const result = new Date(date);
        result.setDate(result.getDate() - days);
        return result;
    }

    /**
     * Get the start of the month for a given date
     */
    private static getStartOfMonth(date: Date): Date {
        return new Date(date.getFullYear(), date.getMonth(), 1);
    }

    /**
     * Get the start of the year for a given date
     */
    static getStartOfYear(date: Date): Date {
        return new Date(date.getFullYear(), 0, 1);
    }

    /**
     * Calculate months ago from current date
     */
    static getMonthsAgo(months: number): Date {
        const now = new Date();
        const result = new Date(now);
        result.setMonth(now.getMonth() - months);
        return result;
    }

    /**
     * Get date range for last N months
     */
    static getLastNMonths(n: number): DateRange {
        const end = new Date();
        const start = this.getMonthsAgo(n);
        return { start, end };
    }
}
