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
        <div className="space-y-8">
            {/* Month Navigation */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-gray-800 p-2 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="flex items-center bg-gray-50 dark:bg-gray-700/50 p-1 rounded-xl">
                    <button
                        onClick={handlePreviousMonth}
                        className="p-2 hover:bg-white dark:hover:bg-gray-600 rounded-lg shadow-sm transition-all text-gray-600 dark:text-gray-300"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <span className="px-6 py-1 font-bold text-gray-800 dark:text-gray-100 min-w-[140px] text-center">
                        {months[currentMonth - 1]} {currentYear}
                    </span>
                    <button
                        onClick={handleNextMonth}
                        className="p-2 hover:bg-white dark:hover:bg-gray-600 rounded-lg shadow-sm transition-all text-gray-600 dark:text-gray-300"
                    >
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 px-5 py-2.5 bg-[#ff3366] text-white rounded-xl font-semibold shadow-lg shadow-pink-500/20 hover:shadow-pink-500/30 hover:-translate-y-0.5 transition-all text-sm"
                    >
                        <Plus className="w-4 h-4" />
                        Add Budget
                    </button>
                </div>
            </div>

            {/* Summary Cards */}
            <BudgetSummary
                summary={initialData.summary}
                budgetCount={initialData.budgets.length}
            />

            {/* Budget List */}
            <div className="space-y-4">
                <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                    <span className="w-1 h-6 bg-[#ff3366] rounded-full"></span>
                    Budget Breakdown
                </h3>

                {initialData.budgets.length === 0 ? (
                    <div className="bg-white dark:bg-gray-800 p-12 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 text-center relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-br from-pink-50/50 via-transparent to-transparent dark:from-pink-900/10 opacity-0 group-hover:opacity-100 transition-opacity" />

                        <div className="relative z-10 max-w-md mx-auto">
                            <div className="w-20 h-20 bg-pink-50 dark:bg-pink-900/20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                                <Plus className="w-8 h-8 text-[#ff3366]" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">Start Budgeting Today</h3>
                            <p className="text-gray-500 dark:text-gray-400 mb-8 leading-relaxed">
                                Take control of your finances by setting spending limits for your categories. It's the first step to financial freedom!
                            </p>
                            <button
                                onClick={() => setIsModalOpen(true)}
                                className="px-8 py-3 bg-[#ff3366] text-white rounded-xl font-bold shadow-lg shadow-pink-500/25 hover:shadow-pink-500/40 hover:-translate-y-1 transition-all"
                            >
                                Create First Budget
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
            </div>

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
