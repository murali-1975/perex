import { Wallet, TrendingUp, TrendingDown, Target } from 'lucide-react';

interface BudgetSummaryProps {
    summary: {
        totalBudget: number;
        totalActual: number;
        totalRemaining: number;
        percentageUsed: number;
    };
    budgetCount: number;
}

export function BudgetSummary({ summary, budgetCount }: BudgetSummaryProps) {
    const isOverBudget = summary.totalRemaining < 0;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-3">
                    <div className="p-3 bg-blue-50 rounded-xl">
                        <Target className="w-6 h-6 text-blue-600" />
                    </div>
                </div>
                <p className="text-sm text-gray-600 mb-1">Total Budget</p>
                <p className="text-2xl font-bold text-gray-800">₹{summary.totalBudget.toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-2">{budgetCount} budget{budgetCount !== 1 ? 's' : ''} set</p>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-3">
                    <div className="p-3 bg-purple-50 rounded-xl">
                        <Wallet className="w-6 h-6 text-purple-600" />
                    </div>
                </div>
                <p className="text-sm text-gray-600 mb-1">Total Spent</p>
                <p className="text-2xl font-bold text-gray-800">₹{summary.totalActual.toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-2">{summary.percentageUsed.toFixed(1)}% of budget</p>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-3">
                    <div className={`p-3 rounded-xl ${isOverBudget ? 'bg-red-50' : 'bg-green-50'}`}>
                        {isOverBudget ? (
                            <TrendingDown className="w-6 h-6 text-red-600" />
                        ) : (
                            <TrendingUp className="w-6 h-6 text-green-600" />
                        )}
                    </div>
                </div>
                <p className="text-sm text-gray-600 mb-1">{isOverBudget ? 'Over Budget' : 'Remaining'}</p>
                <p className={`text-2xl font-bold ${isOverBudget ? 'text-red-600' : 'text-green-600'}`}>
                    ₹{Math.abs(summary.totalRemaining).toLocaleString()}
                </p>
                <p className="text-xs text-gray-500 mt-2">
                    {isOverBudget ? 'Exceeded by' : 'Available to spend'}
                </p>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-3">
                    <div className={`p-3 rounded-xl ${summary.percentageUsed >= 100 ? 'bg-red-50' :
                            summary.percentageUsed >= 80 ? 'bg-yellow-50' : 'bg-green-50'
                        }`}>
                        <div className={`w-6 h-6 rounded-full border-4 ${summary.percentageUsed >= 100 ? 'border-red-600' :
                                summary.percentageUsed >= 80 ? 'border-yellow-600' : 'border-green-600'
                            }`} />
                    </div>
                </div>
                <p className="text-sm text-gray-600 mb-1">Budget Health</p>
                <p className={`text-2xl font-bold ${summary.percentageUsed >= 100 ? 'text-red-600' :
                        summary.percentageUsed >= 80 ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                    {summary.percentageUsed >= 100 ? 'Critical' :
                        summary.percentageUsed >= 80 ? 'Warning' : 'Good'}
                </p>
                <p className="text-xs text-gray-500 mt-2">
                    {summary.percentageUsed >= 100 ? 'Review spending' :
                        summary.percentageUsed >= 80 ? 'Approaching limit' : 'On track'}
                </p>
            </div>
        </div>
    );
}
