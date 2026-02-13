'use client';

import { useState } from 'react';
import { Edit2, Trash2, Search, ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import { deleteExpense } from '@/app/actions';
import { ExpenseFormModal } from './ExpenseFormModal';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';

type Expense = {
    id: string;
    details: string;
    amount: number;
    date: Date;
    category: { id: string; name: string };
    subCategory: { id: string; name: string } | null; // Allow null
    mode: { id: string; name: string };
    remarks: string | null;
    categoryId: string;
    subCategoryId: string | null;
    modeId: string;
};

type ExpenseTableProps = {
    expenses: Expense[];
    totalPages: number;
    currentPage: number;
    totalItems: number;
    categories: any[];
    modes: any[];
};

export function ExpenseTable({ expenses, totalPages, currentPage, totalItems, categories, modes }: ExpenseTableProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
    const [isDeleting, setIsDeleting] = useState<string | null>(null);

    const handleSearch = (term: string) => {
        const params = new URLSearchParams(searchParams);
        if (term) {
            params.set('query', term);
        } else {
            params.delete('query');
        }
        params.set('page', '1');
        router.replace(`${pathname}?${params.toString()}`);
    };

    const handlePageChange = (page: number) => {
        const params = new URLSearchParams(searchParams);
        params.set('page', page.toString());
        router.push(`${pathname}?${params.toString()}`);
    };

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this expense?')) {
            setIsDeleting(id);
            await deleteExpense(id);
            setIsDeleting(null);
            router.refresh(); // Refresh list
        }
    };

    return (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Header / Toolbar */}
            <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row justify-between gap-4 items-center">
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search expenses by details or remarks..."
                        className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#ff3366]/20 focus:border-[#ff3366]"
                        onChange={(e) => handleSearch(e.target.value)}
                        defaultValue={searchParams.get('query')?.toString()}
                    />
                </div>
                <div className="text-sm text-gray-500">
                    Total: <span className="font-semibold text-gray-800">{totalItems}</span> records
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-100">
                        <tr>
                            <th className="px-6 py-4">Date</th>
                            <th className="px-6 py-4">Details</th>
                            <th className="px-6 py-4">Category</th>
                            <th className="px-6 py-4">Mode</th>
                            <th className="px-6 py-4">Amount</th>
                            <th className="px-6 py-4">Remarks</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {expenses.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                                    No expenses found.
                                </td>
                            </tr>
                        ) : (
                            expenses.map((expense) => (
                                <tr key={expense.id} className="hover:bg-gray-50/50 transition-colors group">
                                    <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                                        {new Date(expense.date).toLocaleDateString('en-GB', {
                                            day: '2-digit',
                                            month: '2-digit',
                                            year: 'numeric'
                                        })}
                                    </td>
                                    <td className="px-6 py-4 font-medium text-gray-800">
                                        {expense.details}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col">
                                            <span className="text-gray-800">{expense.category.name}</span>
                                            {expense.subCategory && (
                                                <span className="text-xs text-gray-400">{expense.subCategory.name}</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="px-2 py-1 rounded bg-gray-100 text-xs text-gray-600 uppercase">
                                            {expense.mode.name}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-bold text-gray-800">
                                        ₹{expense.amount.toLocaleString()}
                                    </td>
                                    <td className="px-6 py-4 text-gray-500 max-w-xs truncate">
                                        {expense.remarks || '-'}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => setEditingExpense(expense)}
                                                className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                                                title="Edit"
                                            >
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(expense.id)}
                                                disabled={isDeleting === expense.id}
                                                className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                                                title="Delete"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="p-6 border-t border-gray-100 flex justify-center items-center gap-4">
                    <button
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage <= 1}
                        className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-sm text-gray-600 font-medium">
                        Page {currentPage} of {totalPages}
                    </span>
                    <button
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage >= totalPages}
                        className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Edit Modal */}
            {editingExpense && (
                <ExpenseFormModal
                    isOpen={true}
                    onClose={() => setEditingExpense(null)}
                    categories={categories}
                    modes={modes}
                    expenseToEdit={editingExpense}
                />
            )}
        </div>
    );
}
