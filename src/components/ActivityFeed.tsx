'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ShoppingCart, Coffee, Car, Home, MoreVertical, Edit2, Trash2 } from 'lucide-react';
import { deleteExpense } from '@/app/actions';
import { ExpenseFormModal } from './ExpenseFormModal';

const icons = {
    Grocery: ShoppingCart,
    Food: Coffee,
    Travel: Car,
    Housing: Home,
};

type Expense = {
    id: string;
    details: string;
    category: { name: string; id: string; subCategories?: any[] }; // Updated type
    categoryId: string; // Needed for edit
    subCategoryId?: string | null;
    modeId: string;
    amount: number;
    date: Date;
    mode: { id: string; name: string };
};

type ActivityFeedProps = {
    expenses: Expense[];
    categories: any[];
    modes: any[];
};

export function ActivityFeed({ expenses, categories, modes }: ActivityFeedProps) {
    const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
    const [isDeleting, setIsDeleting] = useState<string | null>(null);

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this expense?')) {
            setIsDeleting(id);
            await deleteExpense(id);
            setIsDeleting(null);
        }
    };

    return (
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-gray-800">Activity</h3>
                <button className="text-gray-400 hover:text-gray-600">...</button>
            </div>

            <div className="space-y-6">
                {expenses.map((expense) => {
                    const catName = expense.category.name;
                    const Icon = icons[catName as keyof typeof icons] || ShoppingCart;

                    return (
                        <div key={expense.id} className="flex items-center gap-4 group">
                            <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center shrink-0">
                                <Icon className="w-5 h-5 text-[#ff3366]" />
                            </div>

                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-gray-800 truncate">{expense.details}</p>
                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                    <span>{new Date(expense.date).toLocaleDateString()}</span>
                                    <span>•</span>
                                    <span>{catName}</span>
                                    <span className="bg-gray-100 px-1.5 py-0.5 rounded text-[10px] uppercase tracking-wide">
                                        {expense.mode.name}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <div className="font-bold text-gray-800 text-sm">
                                    ₹{expense.amount.toLocaleString()}
                                </div>

                                {/* Actions - visible on hover or mobile */}
                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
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
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="mt-8 text-center">
                <Link href="/expenses" className="inline-block bg-[#ff3366] text-white px-8 py-3 rounded-full text-sm font-semibold shadow-lg shadow-red-200 hover:shadow-xl transition-shadow">
                    View All
                </Link>
            </div>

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
