'use client';

import { useState } from 'react';
import { createBulkBudgets } from '@/app/actions';
import { useRouter } from 'next/navigation';
import { Save, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

type SubCategory = {
    subCategoryId: string;
    subCategoryName: string;
    categoryName: string;
    sixMonthAverage: number;
    monthsWithData: number;
};

type Month = {
    month: number;
    year: number;
    label: string;
};

type BulkBudgetEntryProps = {
    subCategories: SubCategory[];
    months: Month[];
};

export function BulkBudgetEntry({ subCategories, months }: BulkBudgetEntryProps) {
    const router = useRouter();
    const [budgets, setBudgets] = useState<Record<string, Record<string, number>>>(() => {
        // Initialize with 6-month averages
        const initial: Record<string, Record<string, number>> = {};
        subCategories.forEach(sc => {
            initial[sc.subCategoryId] = {};
            months.forEach(m => {
                const key = `${m.month}-${m.year}`;
                initial[sc.subCategoryId][key] = sc.sixMonthAverage;
            });
        });
        return initial;
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const handleAmountChange = (subCategoryId: string, monthKey: string, value: string) => {
        const amount = parseFloat(value) || 0;
        setBudgets(prev => ({
            ...prev,
            [subCategoryId]: {
                ...prev[subCategoryId],
                [monthKey]: amount,
            },
        }));
    };

    const copyToAllMonths = (subCategoryId: string) => {
        const firstMonthKey = `${months[0].month}-${months[0].year}`;
        const amount = budgets[subCategoryId][firstMonthKey];

        setBudgets(prev => ({
            ...prev,
            [subCategoryId]: months.reduce((acc, m) => {
                const key = `${m.month}-${m.year}`;
                acc[key] = amount;
                return acc;
            }, {} as Record<string, number>),
        }));
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        setMessage(null);

        try {
            // Convert budgets to array format
            const budgetArray: { subCategoryId: string; month: number; year: number; amount: number }[] = [];

            Object.entries(budgets).forEach(([subCategoryId, monthlyBudgets]) => {
                Object.entries(monthlyBudgets).forEach(([monthKey, amount]) => {
                    if (amount > 0) {
                        const [month, year] = monthKey.split('-').map(Number);
                        budgetArray.push({
                            subCategoryId,
                            month,
                            year,
                            amount,
                        });
                    }
                });
            });

            const result = await createBulkBudgets(budgetArray);
            setMessage({
                type: 'success',
                text: `Successfully saved ${result.total} budgets (${result.created} created, ${result.updated} updated)`,
            });

            // Redirect to budgets page after 2 seconds
            setTimeout(() => {
                router.push('/budgets');
            }, 2000);
        } catch (error: any) {
            setMessage({
                type: 'error',
                text: error.message || 'Failed to save budgets',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    if (subCategories.length === 0) {
        return (
            <div className="bg-white dark:bg-gray-800 p-12 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 text-center">
                <div className="max-w-md mx-auto">
                    <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                        <AlertCircle className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-2">No Expense Data</h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                        No sub-categories with expense history found. Start adding expenses to see budget suggestions.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">Add Budgets for Multiple Months</h1>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                    Set budgets for {months.map(m => m.label).join(', ')}. Amounts are pre-filled with 6-month averages.
                </p>
            </div>

            {/* Success/Error Message */}
            {message && (
                <div className={`p-4 rounded-xl flex items-center gap-3 ${message.type === 'success'
                        ? 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300 border border-green-200 dark:border-green-800'
                        : 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-800'
                    }`}>
                    {message.type === 'success' ? (
                        <CheckCircle2 className="w-5 h-5" />
                    ) : (
                        <AlertCircle className="w-5 h-5" />
                    )}
                    <span className="font-medium">{message.text}</span>
                </div>
            )}

            {/* Table */}
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-100 dark:border-gray-700">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                                    Sub-Category
                                </th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                                    Category
                                </th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                                    6-Mo Avg
                                </th>
                                {months.map(m => (
                                    <th key={`${m.month}-${m.year}`} className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                                        {m.label}
                                    </th>
                                ))}
                                <th className="px-6 py-4 text-center text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                            {subCategories.map(sc => (
                                <tr key={sc.subCategoryId} className="hover:bg-gray-50 dark:hover:bg-gray-900/30 transition-colors">
                                    <td className="px-6 py-4 text-sm font-medium text-gray-800 dark:text-gray-100">
                                        {sc.subCategoryName}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                                        {sc.categoryName}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-right text-gray-600 dark:text-gray-400">
                                        <div>
                                            ₹{sc.sixMonthAverage.toLocaleString('en-IN')}
                                        </div>
                                        <div className="text-xs text-gray-400 dark:text-gray-500">
                                            ({sc.monthsWithData} month{sc.monthsWithData > 1 ? 's' : ''})
                                        </div>
                                    </td>
                                    {months.map(m => {
                                        const key = `${m.month}-${m.year}`;
                                        return (
                                            <td key={key} className="px-6 py-4">
                                                <input
                                                    type="number"
                                                    value={budgets[sc.subCategoryId][key]}
                                                    onChange={(e) => handleAmountChange(sc.subCategoryId, key, e.target.value)}
                                                    min="0"
                                                    step="1"
                                                    className="w-full px-3 py-2 text-right border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#ff3366] text-sm"
                                                />
                                            </td>
                                        );
                                    })}
                                    <td className="px-6 py-4 text-center">
                                        <button
                                            onClick={() => copyToAllMonths(sc.subCategoryId)}
                                            className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium"
                                        >
                                            Copy to All
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end gap-4">
                <button
                    onClick={() => router.push('/budgets')}
                    className="px-6 py-3 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                    Cancel
                </button>
                <button
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="flex items-center gap-2 px-6 py-3 bg-[#ff3366] text-white rounded-xl font-semibold hover:bg-[#ff1a4d] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isSubmitting ? (
                        <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            Saving...
                        </>
                    ) : (
                        <>
                            <Save className="w-5 h-5" />
                            Save All Budgets
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}
