import { Suspense } from 'react';
import { ExpenseTable } from '@/components/ExpenseTable';
import { BulkUpload } from '@/components/BulkUpload';
import { AddExpenseButton } from '@/components/AddExpenseButton';
import { getExpenses, getExpenseFormData } from '@/app/actions';
import { Loader2 } from 'lucide-react';

// Force dynamic since we use searchParams
export const dynamic = 'force-dynamic';

export default async function ExpensesPage({
    searchParams,
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const params = await searchParams;
    const page = Number(params.page) || 1;
    const query = params.query?.toString() || '';

    // Parallel data fetching
    const [
        { expenses, totalPages, currentPage, totalItems },
        { categories, modes }
    ] = await Promise.all([
        getExpenses({ page, limit: 10, query }),
        getExpenseFormData()
    ]);

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <Suspense fallback={<div className="h-64 flex items-center justify-center bg-white dark:bg-gray-800 rounded-3xl"><Loader2 className="animate-spin text-gray-400" /></div>}>
                        <ExpenseTable
                            expenses={expenses}
                            totalPages={totalPages}
                            currentPage={currentPage}
                            totalItems={totalItems}
                            categories={categories}
                            modes={modes}
                        />
                    </Suspense>
                </div>

                <div className="space-y-6">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-4">Quick Actions</h3>
                        <div className="space-y-4">
                            <BulkUpload />

                            <hr className="border-gray-100 dark:border-gray-700 my-4" />

                            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                                <h4 className="font-semibold text-blue-800 dark:text-blue-300 text-sm mb-1">Export Data</h4>
                                <p className="text-xs text-blue-600 dark:text-blue-400 mb-3">Download your expenses as CSV or Excel.</p>
                                <button className="w-full py-2 bg-blue-100 dark:bg-blue-800 text-blue-700 dark:text-blue-200 rounded-lg text-sm font-semibold hover:bg-blue-200 dark:hover:bg-blue-700 transition-colors">
                                    Download CSV
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Floating Add Expense Button */}
            <AddExpenseButton categories={categories} modes={modes} />
        </div>
    );
}
