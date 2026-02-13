import { AppError } from '@/lib/errors';

/**
 * Error response interface
 */
export interface ErrorResponse {
    message: string;
    code?: string;
    statusCode: number;
}

/**
 * Handle errors and return structured error response
 * @param error - Error object
 * @returns Structured error response
 */
export function handleError(error: unknown): ErrorResponse {
    // Handle custom AppError instances
    if (error instanceof AppError) {
        return {
            message: error.message,
            code: error.code,
            statusCode: error.statusCode,
        };
    }

    // Handle standard Error instances
    if (error instanceof Error) {
        return {
            message: error.message,
            statusCode: 500,
        };
    }

    // Handle unknown errors
    return {
        message: 'An unexpected error occurred',
        statusCode: 500,
    };
}

/**
 * Log error for debugging (can be extended with logging service)
 * @param error - Error to log
 * @param context - Additional context
 */
export function logError(error: unknown, context?: Record<string, any>): void {
    console.error('[Error]', {
        error: error instanceof Error ? error.message : error,
        stack: error instanceof Error ? error.stack : undefined,
        context,
        timestamp: new Date().toISOString(),
    });
}

/**
 * Wrap async function with error handling
 * @param fn - Async function to wrap
 * @returns Wrapped function with error handling
 */
export function withErrorHandling<T extends any[], R>(
    fn: (...args: T) => Promise<R>
) {
    return async (...args: T): Promise<{ success: boolean; data?: R; error?: string }> => {
        try {
            const data = await fn(...args);
            return { success: true, data };
        } catch (error) {
            logError(error, { function: fn.name, args });
            const errorResponse = handleError(error);
            return { success: false, error: errorResponse.message };
        }
    };
}
