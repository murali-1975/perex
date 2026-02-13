'use client';

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { createBudget, updateBudget } from '@/app/actions';

interface BudgetFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    categories: { id: string; name: string; subCategories: { id: string; name: string }[] }[];
    budget?: {
        id: string;
        subCategoryId: string;
        month: number;
        year: number;
        amount: number;
    };
    suggestions?: {
        subCategoryId: string;
        suggestedAmount: number;
        basedOnMonths: number;
    }[];
}

export function BudgetFormModal({ isOpen, onClose, categories, budget, suggestions = [] }: BudgetFormModalProps) {
    const [selectedCategoryId, setSelectedCategoryId] = useState('');
    const [subCategoryId, setSubCategoryId] = useState(budget?.subCategoryId || '');
    const [month, setMonth] = useState(budget?.month || new Date().getMonth() + 1);
    const [year, setYear] = useState(budget?.year || new Date().getFullYear());
    const [amount, setAmount] = useState(budget?.amount.toString() || '');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [showSuggestion, setShowSuggestion] = useState(false);

    const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 10 }, (_, i) => currentYear - 2 + i);

    const selectedCategory = categories.find(c => c.id === selectedCategoryId);
    const subCategories = selectedCategory?.subCategories || [];

    // Get suggestion for selected subcategory
    const suggestion = suggestions.find(s => s.subCategoryId === subCategoryId);

    useEffect(() => {
        if (budget) {
            const category = categories.find(c =>
                c.subCategories.some(sc => sc.id === budget.subCategoryId)
            );
            if (category) {
                setSelectedCategoryId(category.id);
            }
        }
    }, [budget, categories]);

    // Auto-populate suggested amount when subcategory is selected
    useEffect(() => {
        if (subCategoryId && !budget && suggestion && !amount) {
            setAmount(suggestion.suggestedAmount.toString());
            setShowSuggestion(true);
        }
    }, [subCategoryId, suggestion, budget, amount]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        try {
            const formData = new FormData();
            formData.append('subCategoryId', subCategoryId);
            formData.append('month', month.toString());
            formData.append('year', year.toString());
            formData.append('amount', amount);

            if (budget) {
                await updateBudget(budget.id, formData);
            } else {
                await createBudget(formData);
            }

            onClose();
            // Reset form
            setSelectedCategoryId('');
            setSubCategoryId('');
            setMonth(new Date().getMonth() + 1);
            setYear(new Date().getFullYear());
            setAmount('');
        } catch (err: any) {
            setError(err.message || 'Failed to save budget');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md">
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-800">
                        {budget ? 'Edit Budget' : 'Add New Budget'}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {error && (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
                            {error}
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Month
                            </label>
                            <select
                                value={month}
                                onChange={(e) => setMonth(parseInt(e.target.value))}
                                disabled={!!budget}
                                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ff3366] disabled:bg-gray-100 disabled:cursor-not-allowed"
                                required
                            >
                                {months.map((m, i) => (
                                    <option key={i} value={i + 1}>{m}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Year
                            </label>
                            <select
                                value={year}
                                onChange={(e) => setYear(parseInt(e.target.value))}
                                disabled={!!budget}
                                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ff3366] disabled:bg-gray-100 disabled:cursor-not-allowed"
                                required
                            >
                                {years.map(y => (
                                    <option key={y} value={y}>{y}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Category
                        </label>
                        <select
                            value={selectedCategoryId}
                            onChange={(e) => {
                                setSelectedCategoryId(e.target.value);
                                setSubCategoryId('');
                            }}
                            disabled={!!budget}
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ff3366] disabled:bg-gray-100 disabled:cursor-not-allowed"
                            required
                        >
                            <option value="">Select Category</option>
                            {categories.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Subcategory
                        </label>
                        <select
                            value={subCategoryId}
                            onChange={(e) => setSubCategoryId(e.target.value)}
                            disabled={!selectedCategoryId || !!budget}
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ff3366] disabled:bg-gray-100 disabled:cursor-not-allowed"
                            required
                        >
                            <option value="">Select Subcategory</option>
                            {subCategories.map(sub => (
                                <option key={sub.id} value={sub.id}>{sub.name}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Budget Amount (₹)
                        </label>
                        <input
                            type="number"
                            value={amount}
                            onChange={(e) => {
                                setAmount(e.target.value);
                                setShowSuggestion(false);
                            }}
                            step="0.01"
                            min="0"
                            placeholder="Enter budget amount"
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ff3366]"
                            required
                        />
                        {suggestion && showSuggestion && (
                            <p className="mt-2 text-xs text-blue-600 bg-blue-50 px-3 py-2 rounded-lg">
                                💡 Suggested: ₹{suggestion.suggestedAmount.toLocaleString()}
                                <span className="text-gray-600"> (based on {suggestion.basedOnMonths} month{suggestion.basedOnMonths > 1 ? 's' : ''} average)</span>
                            </p>
                        )}
                    </div>

                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-3 border border-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex-1 px-4 py-3 bg-[#ff3366] text-white rounded-xl font-semibold hover:bg-[#ff1a4d] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? 'Saving...' : budget ? 'Update' : 'Create'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
