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
        <div className="space-y-8">
            {/* Header */}
            <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-pink-50 dark:bg-pink-900/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="relative z-10">
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-3">Bulk Budget Entry</h1>
                    <p className="text-gray-600 dark:text-gray-400 max-w-2xl leading-relaxed">
                        Effortlessly plan ahead by setting budgets for {months.map(m => m.label).join(', ')} at once.
                        We've pre-filled the amounts based on your 6-month spending average to give you a head start.
                    </p>
                </div>
            </div>

            {/* Success/Error Message */}
            {message && (
                <div className={`p-4 rounded-xl flex items-center gap-3 animate-fade-in ${message.type === 'success'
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
                        <thead>
                            <tr className="bg-gray-50/50 dark:bg-gray-900/50 border-b border-gray-100 dark:border-gray-700">
                                <th className="px-6 py-5 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    Sub-Category
                                </th>
                                <th className="px-6 py-5 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    Category
                                </th>
                                <th className="px-6 py-5 text-right text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    6-Mo Avg
                                </th>
                                {months.map(m => (
                                    <th key={`${m.month}-${m.year}`} className="px-6 py-5 text-right text-xs font-bold text-[#ff3366] uppercase tracking-wider bg-pink-50/30 dark:bg-pink-900/10">
                                        {m.label}
                                    </th>
                                ))}
                                <th className="px-6 py-5 text-center text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                            {subCategories.map(sc => (
                                <tr key={sc.subCategoryId} className="group hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="font-semibold text-gray-800 dark:text-gray-100">
                                            {sc.subCategoryName}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200">
                                            {sc.categoryName}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="font-medium text-gray-600 dark:text-gray-300">
                                            ₹{sc.sixMonthAverage.toLocaleString('en-IN')}
                                        </div>
                                        <div className="text-[10px] uppercase tracking-wide text-gray-400 dark:text-gray-500 mt-0.5">
                                            {sc.monthsWithData} Mo Data
                                        </div>
                                    </td>
                                    {months.map(m => {
                                        const key = `${m.month}-${m.year}`;
                                        return (
                                            <td key={key} className="px-6 py-4 bg-pink-50/10 dark:bg-pink-900/5 group-hover:bg-pink-50/20 dark:group-hover:bg-pink-900/10 transition-colors">
                                                <div className="relative">
                                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₹</span>
                                                    <input
                                                        type="number"
                                                        value={budgets[sc.subCategoryId][key]}
                                                        onChange={(e) => handleAmountChange(sc.subCategoryId, key, e.target.value)}
                                                        min="0"
                                                        step="1"
                                                        className="w-full pl-6 pr-3 py-2 text-right font-medium border border-gray-200 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#ff3366] focus:border-transparent transition-all shadow-sm"
                                                    />
                                                </div>
                                            </td>
                                        );
                                    })}
                                    <td className="px-6 py-4 text-center">
                                        <button
                                            onClick={() => copyToAllMonths(sc.subCategoryId)}
                                            className="text-xs font-semibold text-[#ff3366] hover:text-[#ff1a4d] hover:bg-pink-50 dark:hover:bg-pink-900/20 px-3 py-1.5 rounded-lg transition-colors"
                                        >
                                            Copy All
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Save Button */}
            <div className="sticky bottom-6 flex justify-end gap-4 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl p-4 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 z-20">
                <button
                    onClick={() => router.push('/budgets')}
                    className="px-6 py-2.5 text-gray-600 dark:text-gray-300 font-semibold hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
                >
                    Cancel
                </button>
                <button
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="flex items-center gap-2 px-8 py-2.5 bg-[#ff3366] text-white rounded-xl font-bold shadow-lg shadow-pink-500/25 hover:shadow-pink-500/40 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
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
