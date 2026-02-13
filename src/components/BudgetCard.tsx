'use client';

import { useState } from 'react';
import { Edit2, Trash2, TrendingUp, TrendingDown } from 'lucide-react';
import { deleteBudget } from '@/app/actions';

interface BudgetCardProps {
    budget: {
        id: string;
        subCategoryId: string;
        subCategoryName: string;
        categoryName: string;
        budgetAmount: number;
        actualAmount: number;
        remaining: number;
        percentageUsed: number;
    };
    onEdit: () => void;
}

export function BudgetCard({ budget, onEdit }: BudgetCardProps) {
    const [isDeleting, setIsDeleting] = useState(false);

    const getStatusColor = () => {
        if (budget.percentageUsed >= 100) return 'text-red-600 bg-red-50';
        if (budget.percentageUsed >= 80) return 'text-yellow-600 bg-yellow-50';
        return 'text-green-600 bg-green-50';
    };

    const getProgressColor = () => {
        if (budget.percentageUsed >= 100) return 'bg-red-500';
        if (budget.percentageUsed >= 80) return 'bg-yellow-500';
        return 'bg-green-500';
    };

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this budget?')) return;

        setIsDeleting(true);
        try {
            await deleteBudget(budget.id);
        } catch (error) {
            alert('Failed to delete budget');
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
                <div>
                    <h3 className="font-bold text-gray-800">{budget.subCategoryName}</h3>
                    <p className="text-sm text-gray-500">{budget.categoryName}</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={onEdit}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        title="Edit budget"
                    >
                        <Edit2 className="w-4 h-4 text-gray-600" />
                    </button>
                    <button
                        onClick={handleDelete}
                        disabled={isDeleting}
                        className="p-2 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                        title="Delete budget"
                    >
                        <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                </div>
            </div>

            <div className="space-y-3">
                <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Budget</span>
                    <span className="font-semibold text-gray-800">₹{budget.budgetAmount.toLocaleString()}</span>
                </div>

                <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Spent</span>
                    <span className="font-semibold text-gray-800">₹{budget.actualAmount.toLocaleString()}</span>
                </div>

                <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Remaining</span>
                    <span className={`font-semibold flex items-center gap-1 ${budget.remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {budget.remaining >= 0 ? (
                            <TrendingUp className="w-4 h-4" />
                        ) : (
                            <TrendingDown className="w-4 h-4" />
                        )}
                        ₹{Math.abs(budget.remaining).toLocaleString()}
                    </span>
                </div>

                {/* Progress Bar */}
                <div className="pt-2">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-xs text-gray-500">Progress</span>
                        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${getStatusColor()}`}>
                            {budget.percentageUsed.toFixed(1)}%
                        </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div
                            className={`h-full ${getProgressColor()} transition-all duration-300`}
                            style={{ width: `${Math.min(budget.percentageUsed, 100)}%` }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
