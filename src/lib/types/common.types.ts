// Common types used across the application

export type Timeframe = 'week' | 'month' | 'month30' | 'quarter';

export interface DateRange {
    start: Date;
    end: Date;
}

export interface PaginationParams {
    page: number;
    limit: number;
}

export interface PaginatedResponse<T> {
    data: T[];
    pagination: {
        currentPage: number;
        totalPages: number;
        totalItems: number;
        itemsPerPage: number;
    };
}

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
}

export interface ChartDataPoint {
    name: string;
    value: number;
    color: string;
}
