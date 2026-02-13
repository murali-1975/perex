// Timeframe options and configurations

export const TIMEFRAME_OPTIONS = [
    {
        value: 'week' as const,
        label: 'Last 7 Days',
        days: 7
    },
    {
        value: 'month' as const,
        label: 'This Month',
        days: null // Calculated from start of month
    },
    {
        value: 'month30' as const,
        label: 'Last 30 Days',
        days: 30
    },
    {
        value: 'quarter' as const,
        label: 'Last 3 Months',
        days: 90
    },
] as const;

export type TimeframeOption = typeof TIMEFRAME_OPTIONS[number];
