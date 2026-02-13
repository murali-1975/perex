'use client';

import { useState, useEffect } from 'react';
import { createExpense, updateExpense } from '@/app/actions';
import { X } from 'lucide-react';

type ExpenseFormModalProps = {
    categories: any[];
    modes: any[];
    isOpen: boolean;
    onClose: () => void;
    expenseToEdit?: any; // If present, we are in Edit mode
};

export function ExpenseFormModal({ categories, modes, isOpen, onClose, expenseToEdit }: ExpenseFormModalProps) {
    const [isPending, setIsPending] = useState(false);

    // Derived state for form fields - usually controlled is better for edit forms to pre-fill
    // Ideally we use a library or just simple state
    const [selectedCategory, setSelectedCategory] = useState(expenseToEdit?.categoryId || '');

    // Reset state when modal opens/closes or expenseToEdit changes
    useEffect(() => {
        if (isOpen) {
            setSelectedCategory(expenseToEdit?.categoryId || '');
        }
    }, [isOpen, expenseToEdit]);

    if (!isOpen) return null;

    const handleSubmit = async (formData: FormData) => {
        setIsPending(true);
        try {
            if (expenseToEdit) {
                await updateExpense(expenseToEdit.id, formData);
            } else {
                await createExpense(formData);
            }
            onClose();
        } catch (error) {
            console.error("Failed to save expense", error);
            // Handle error UI here ideally
        } finally {
            setIsPending(false);
        }
    };

    const currentCategory = categories.find(c => c.id === selectedCategory);

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl w-full max-w-md p-6 relative animate-in fade-in zoom-in duration-200">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                >
                    <X className="w-5 h-5" />
                </button>

                <h2 className="text-xl font-bold text-gray-800 mb-6">
                    {expenseToEdit ? 'Edit Expense' : 'Add New Expense'}
                </h2>

                <form action={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1">Details</label>
                        <input
                            name="details"
                            type="text"
                            required
                            defaultValue={expenseToEdit?.details}
                            placeholder="What did you spend on?"
                            className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#ff3366]/20 focus:border-[#ff3366]"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1">Amount</label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">₹</span>
                                <input
                                    name="amount"
                                    type="number"
                                    step="0.01"
                                    required
                                    defaultValue={expenseToEdit?.amount}
                                    className="w-full px-4 py-2 pl-7 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#ff3366]/20 focus:border-[#ff3366]"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1">Date</label>
                            <input
                                name="date"
                                type="date"
                                required
                                defaultValue={expenseToEdit ? new Date(expenseToEdit.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]}
                                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#ff3366]/20 focus:border-[#ff3366]"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1">Category</label>
                            <select
                                name="categoryId"
                                required
                                value={selectedCategory}
                                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#ff3366]/20 focus:border-[#ff3366] bg-white"
                                onChange={(e) => setSelectedCategory(e.target.value)}
                            >
                                <option value="">Select Category</option>
                                {categories.map((cat) => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1">Sub Category</label>
                            <select
                                name="subCategoryId"
                                defaultValue={expenseToEdit?.subCategoryId || ''}
                                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#ff3366]/20 focus:border-[#ff3366] bg-white"
                                disabled={!selectedCategory || !currentCategory?.subCategories?.length}
                            >
                                <option value="">Select Sub Category</option>
                                {currentCategory?.subCategories?.map((sub: any) => (
                                    <option key={sub.id} value={sub.id}>{sub.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1">Mode</label>
                        <div className="flex flex-wrap gap-2">
                            {modes.map((mode) => (
                                <label key={mode.id} className="cursor-pointer">
                                    <input
                                        type="radio"
                                        name="modeId"
                                        value={mode.id}
                                        required
                                        defaultChecked={expenseToEdit?.modeId === mode.id}
                                        className="peer sr-only"
                                    />
                                    <span className="px-3 py-1.5 rounded-full border border-gray-200 text-xs font-medium text-gray-600 peer-checked:bg-[#ff3366] peer-checked:text-white peer-checked:border-[#ff3366] transition-colors">
                                        {mode.name}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1">Remarks</label>
                        <textarea
                            name="remarks"
                            rows={3}
                            defaultValue={expenseToEdit?.remarks}
                            placeholder="Add any additional notes (optional)..."
                            className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#ff3366]/20 focus:border-[#ff3366] resize-none"
                        />
                    </div>

                    <div className="flex gap-3 mt-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-200 transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isPending}
                            className="flex-1 bg-[#ff3366] text-white py-3 rounded-xl font-bold hover:shadow-lg hover:shadow-red-200 transition-all disabled:opacity-50"
                        >
                            {isPending ? 'Saving...' : (expenseToEdit ? 'Update Expense' : 'Save Expense')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
