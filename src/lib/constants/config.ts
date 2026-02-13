// Application configuration constants

export const APP_CONFIG = {
    PAGINATION: {
        DEFAULT_PAGE_SIZE: 10,
        MAX_PAGE_SIZE: 100,
    },
    LIMITS: {
        TOP_EXPENSES: 5,
        RECENT_ACTIVITIES: 5,
        MONTHS_FOR_AVERAGE: 6,
        SUGGESTION_MONTHS: 3,
    },
    DEFAULTS: {
        TIMEFRAME: 'month' as const,
        CURRENCY: 'INR',
        LOCALE: 'en-IN',
        MONTHLY_BUDGET: 60000,
    },
} as const;

export type AppConfig = typeof APP_CONFIG;
