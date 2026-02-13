'use client';

import { useState } from 'react';
import { Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { BudgetSummary } from '@/components/BudgetSummary';
import { BudgetCard } from '@/components/BudgetCard';
import { BudgetFormModal } from '@/components/BudgetFormModal';

interface MonthlyViewProps {
    initialData: {
        budgets: any[];
        summary: any;
    };
    categories: any[];
    suggestions: any[];
}

export function MonthlyView({ initialData, categories, suggestions }: MonthlyViewProps) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBudget, setEditingBudget] = useState<any>(null);
    const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

    const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const handlePreviousMonth = () => {
        if (currentMonth === 1) {
            setCurrentMonth(12);
            setCurrentYear(currentYear - 1);
        } else {
            setCurrentMonth(currentMonth - 1);
        }
        window.location.href = `/budgets?month=${currentMonth === 1 ? 12 : currentMonth - 1}&year=${currentMonth === 1 ? currentYear - 1 : currentYear}`;
    };

    const handleNextMonth = () => {
        if (currentMonth === 12) {
            setCurrentMonth(1);
            setCurrentYear(currentYear + 1);
        } else {
            setCurrentMonth(currentMonth + 1);
        }
        window.location.href = `/budgets?month=${currentMonth === 12 ? 1 : currentMonth + 1}&year=${currentMonth === 12 ? currentYear + 1 : currentYear}`;
    };

    const handleEdit = (budget: any) => {
        setEditingBudget(budget);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingBudget(null);
    };

    return (
        <div className="space-y-6">
            {/* Month Navigation */}
            <div className="bg-white dark:bg-gray-800 p-4 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center justify-between">
                <button
                    onClick={handlePreviousMonth}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                    <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                </button>

                <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">
                    {months[currentMonth - 1]} {currentYear}
                </h2>

                <button
                    onClick={handleNextMonth}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                    <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                </button>
            </div>

            {/* Summary Cards */}
            <BudgetSummary
                summary={initialData.summary}
                budgetCount={initialData.budgets.length}
            />

            {/* Add Budget Button */}
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">Budget Breakdown</h3>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-[#ff3366] text-white rounded-xl font-semibold hover:bg-[#ff1a4d] transition-colors"
                >
                    <Plus className="w-5 h-5" />
                    Add Budget
                </button>
            </div>

            {/* Budget List */}
            {initialData.budgets.length === 0 ? (
                <div className="bg-white dark:bg-gray-800 p-12 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 text-center">
                    <div className="max-w-md mx-auto">
                        <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Plus className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-2">No Budgets Set</h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-6">
                            Start managing your finances by setting budgets for your subcategories.
                        </p>
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="px-6 py-3 bg-[#ff3366] text-white rounded-xl font-semibold hover:bg-[#ff1a4d] transition-colors"
                        >
                            Create Your First Budget
                        </button>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {initialData.budgets.map((budget) => (
                        <BudgetCard
                            key={budget.id}
                            budget={budget}
                            onEdit={() => handleEdit(budget)}
                        />
                    ))}
                </div>
            )}

            {/* Budget Form Modal */}
            <BudgetFormModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                categories={categories}
                budget={editingBudget}
                suggestions={suggestions}
            />
        </div>
    );
}
