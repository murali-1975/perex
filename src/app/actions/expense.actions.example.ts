'use server';

/**
 * Example refactored expense actions using clean architecture
 * This demonstrates how to use the new utility functions and middleware
 */

import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/lib/middleware/auth.middleware';
import { handleError, withErrorHandling } from '@/lib/middleware/error.middleware';
import { Validator } from '@/lib/utils/validation.utils';
import { DateRangeCalculator } from '@/lib/utils/date.utils';
import { ColorGenerator } from '@/lib/utils/color.utils';
import { ExpenseCreateDTO, TopExpenseBySubCategory } from '@/lib/types/expense.types';
import { Timeframe, ApiResponse } from '@/lib/types/common.types';
import { APP_CONFIG } from '@/lib/constants/config';
import { prisma } from '@/lib/prisma';

/**
 * Create a new expense (refactored version)
 */
export async function createExpenseRefactored(
    data: ExpenseCreateDTO
): Promise<ApiResponse<{ id: string }>> {
    try {
        // Get authenticated user
        const { userId } = await requireAuth();

        // Validate input
        Validator.validateExpenseCreate(data);

        // Create expense
        const expense = await prisma.expense.create({
            data: {
                userId,
                amount: data.amount,
                details: data.details,
                date: new Date(data.date),
                categoryId: data.categoryId,
                subCategoryId: data.subCategoryId || null,
                modeId: data.modeId,
                remarks: data.remarks || null,
            },
        });

        // Revalidate paths
        revalidatePath('/');
        revalidatePath('/expenses');

        return {
            success: true,
            data: { id: expense.id },
        };
    } catch (error) {
        const errorResponse = handleError(error);
        return {
            success: false,
            error: errorResponse.message,
        };
    }
}

/**
 * Get top expenses by sub-category (refactored version)
 */
export async function getTopExpensesRefactored(
    timeframe: Timeframe = 'month'
): Promise<ApiResponse<TopExpenseBySubCategory[]>> {
    try {
        // Get authenticated user
        const { userId } = await requireAuth();

        // Calculate date range using utility
        const dateRange = DateRangeCalculator.getRange(timeframe);

        // Fetch expenses
        const expenses = await prisma.expense.findMany({
            where: {
                userId,
                date: {
                    gte: dateRange.start,
                    lte: dateRange.end,
                },
                subCategoryId: {
                    not: null,
                },
            },
            include: {
                subCategory: {
                    include: {
                        category: true,
                    },
                },
            },
        });

        // Group by sub-category
        const subCategoryMap = new Map<string, {
            subCategoryName: string;
            categoryName: string;
            categoryId: string;
            amount: number;
        }>();

        expenses.forEach(expense => {
            if (!expense.subCategoryId || !expense.subCategory) return;

            if (!subCategoryMap.has(expense.subCategoryId)) {
                subCategoryMap.set(expense.subCategoryId, {
                    subCategoryName: expense.subCategory.name,
                    categoryName: expense.subCategory.category.name,
                    categoryId: expense.subCategory.category.id,
                    amount: 0,
                });
            }

            const data = subCategoryMap.get(expense.subCategoryId)!;
            data.amount += expense.amount;
        });

        // Convert to array, sort, and take top N
        const result = Array.from(subCategoryMap.values())
            .sort((a, b) => b.amount - a.amount)
            .slice(0, APP_CONFIG.LIMITS.TOP_EXPENSES)
            .map(item => ({
                subCategoryName: item.subCategoryName,
                categoryName: item.categoryName,
                amount: item.amount,
                color: ColorGenerator.getColorForCategory(item.categoryId),
            }));

        return {
            success: true,
            data: result,
        };
    } catch (error) {
        const errorResponse = handleError(error);
        return {
            success: false,
            error: errorResponse.message,
        };
    }
}

/**
 * Delete expense (refactored version with proper authorization)
 */
export async function deleteExpenseRefactored(
    expenseId: string
): Promise<ApiResponse<void>> {
    try {
        // Get authenticated user
        const { userId } = await requireAuth();

        // Validate ID
        Validator.validateId(expenseId, 'Expense ID');

        // Verify ownership before deletion
        const expense = await prisma.expense.findUnique({
            where: { id: expenseId },
        });

        if (!expense) {
            return {
                success: false,
                error: 'Expense not found',
            };
        }

        if (expense.userId !== userId) {
            return {
                success: false,
                error: 'Unauthorized to delete this expense',
            };
        }

        // Delete expense
        await prisma.expense.delete({
            where: { id: expenseId },
        });

        // Revalidate paths
        revalidatePath('/');
        revalidatePath('/expenses');

        return {
            success: true,
        };
    } catch (error) {
        const errorResponse = handleError(error);
        return {
            success: false,
            error: errorResponse.message,
        };
    }
}
