import { ExpenseCreateDTO, ExpenseUpdateDTO } from '@/lib/types/expense.types';
import { BudgetCreateDTO } from '@/lib/types/budget.types';
import { ValidationError } from '@/lib/errors';

/**
 * Validation utility class
 */
export class Validator {
    /**
     * Validate expense creation data
     */
    static validateExpenseCreate(data: ExpenseCreateDTO): void {
        if (!data.amount || data.amount <= 0) {
            throw new ValidationError('Amount must be greater than 0');
        }

        if (!data.details || data.details.trim().length === 0) {
            throw new ValidationError('Details are required');
        }

        if (!data.categoryId) {
            throw new ValidationError('Category is required');
        }

        if (!data.modeId) {
            throw new ValidationError('Payment mode is required');
        }

        if (!data.date) {
            throw new ValidationError('Date is required');
        }

        // Validate date is not in future
        const expenseDate = new Date(data.date);
        const today = new Date();
        today.setHours(23, 59, 59, 999);

        if (expenseDate > today) {
            throw new ValidationError('Expense date cannot be in the future');
        }
    }

    /**
     * Validate budget creation data
     */
    static validateBudgetCreate(data: BudgetCreateDTO): void {
        if (!data.amount || data.amount <= 0) {
            throw new ValidationError('Budget amount must be greater than 0');
        }

        if (!data.subCategoryId) {
            throw new ValidationError('Sub-category is required');
        }

        if (!data.month || data.month < 1 || data.month > 12) {
            throw new ValidationError('Invalid month');
        }

        if (!data.year || data.year < 2000) {
            throw new ValidationError('Invalid year');
        }
    }

    /**
     * Validate pagination parameters
     */
    static validatePagination(page: number, limit: number): void {
        if (page < 1) {
            throw new ValidationError('Page must be greater than 0');
        }

        if (limit < 1 || limit > 100) {
            throw new ValidationError('Limit must be between 1 and 100');
        }
    }

    /**
     * Validate ID format
     */
    static validateId(id: string, fieldName: string = 'ID'): void {
        if (!id || id.trim().length === 0) {
            throw new ValidationError(`${fieldName} is required`);
        }
    }
}
