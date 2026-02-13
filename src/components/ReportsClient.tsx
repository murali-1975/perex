'use client';

import { useRouter } from 'next/navigation';
import { CategoryChart, TrendChart } from '@/components/DashboardCharts';
import { ChevronLeft, ChevronRight, Download, Calendar } from 'lucide-react';
import { useState } from 'react';

type ReportsClientProps = {
    data: {
        total: number;
        categoryData: any[];
        dailyTrend: any[];
        monthName: string;
    };
    view: string;
    currentMonth: number;
    currentYear: number;
    currentQuarter: number;
    startDate: string;
    endDate: string;
};

export function ReportsClient({ data, view, currentMonth, currentYear, currentQuarter, startDate, endDate }: ReportsClientProps) {
    const router = useRouter();
    const [localStartDate, setLocalStartDate] = useState(startDate);
    const [localEndDate, setLocalEndDate] = useState(endDate);

    const changeMonth = (offset: number) => {
        let newMonth = currentMonth + offset;
        let newYear = currentYear;

        if (newMonth < 0) {
            newMonth = 11;
            newYear -= 1;
        } else if (newMonth > 11) {
            newMonth = 0;
            newYear += 1;
        }

        router.push(`/reports?view=month&month=${newMonth}&year=${newYear}`);
    };

    const changeView = (newView: string) => {
        if (newView === 'month') {
            router.push(`/reports?view=month&month=${currentMonth}&year=${currentYear}`);
        } else if (newView === 'quarter') {
            router.push(`/reports?view=quarter&quarter=${currentQuarter}&year=${currentYear}`);
        } else if (newView === 'year') {
            router.push(`/reports?view=year&year=${currentYear}`);
        } else if (newView === 'custom') {
            router.push(`/reports?view=custom&startDate=${localStartDate}&endDate=${localEndDate}`);
        }
    };

    const changeYear = (newYear: number) => {
        if (view === 'month') {
            router.push(`/reports?view=month&month=${currentMonth}&year=${newYear}`);
        } else if (view === 'quarter') {
            router.push(`/reports?view=quarter&quarter=${currentQuarter}&year=${newYear}`);
        } else {
            router.push(`/reports?view=year&year=${newYear}`);
        }
    };

    const changeQuarter = (newQuarter: number) => {
        router.push(`/reports?view=quarter&quarter=${newQuarter}&year=${currentYear}`);
    };

    const applyDateRange = () => {
        if (localStartDate && localEndDate && new Date(localStartDate) <= new Date(localEndDate)) {
            router.push(`/reports?view=custom&startDate=${localStartDate}&endDate=${localEndDate}`);
        }
    };

    // Generate year options (2020-2030)
    const yearOptions = Array.from({ length: 11 }, (_, i) => 2020 + i);
    const quarterOptions = [1, 2, 3, 4];

    return (
        <div className="space-y-8 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Financial Reports</h1>
                    <p className="text-gray-500 dark:text-gray-400 text-sm">Analyze your spending patterns over time</p>
                </div>

                <button className="flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-100 text-sm font-medium px-4 py-2 hover:bg-white dark:hover:bg-gray-800 rounded-xl transition-all">
                    <Download className="w-4 h-4" />
                    Export
                </button>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-4">
                {/* View Mode Selector */}
                <div className="flex items-center gap-2 bg-white dark:bg-gray-800 p-1 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <button
                        onClick={() => changeView('month')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${view === 'month'
                                ? 'bg-[#ff3366] text-white shadow-md'
                                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                            }`}
                    >
                        Month
                    </button>
                    <button
                        onClick={() => changeView('quarter')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${view === 'quarter'
                                ? 'bg-[#ff3366] text-white shadow-md'
                                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                            }`}
                    >
                        Quarter
                    </button>
                    <button
                        onClick={() => changeView('year')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${view === 'year'
                                ? 'bg-[#ff3366] text-white shadow-md'
                                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                            }`}
                    >
                        Year
                    </button>
                    <button
                        onClick={() => changeView('custom')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${view === 'custom'
                                ? 'bg-[#ff3366] text-white shadow-md'
                                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                            }`}
                    >
                        Custom
                    </button>
                </div>

                {/* Filters for non-custom views */}
                {view !== 'custom' && (
                    <>
                        {/* Year Selector */}
                        <select
                            value={currentYear}
                            onChange={(e) => changeYear(parseInt(e.target.value))}
                            className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl text-gray-800 dark:text-gray-100 font-medium text-sm focus:outline-none focus:ring-2 focus:ring-[#ff3366] transition-all"
                        >
                            {yearOptions.map(year => (
                                <option key={year} value={year}>{year}</option>
                            ))}
                        </select>

                        {/* Quarter Selector (only for quarter view) */}
                        {view === 'quarter' && (
                            <select
                                value={currentQuarter}
                                onChange={(e) => changeQuarter(parseInt(e.target.value))}
                                className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl text-gray-800 dark:text-gray-100 font-medium text-sm focus:outline-none focus:ring-2 focus:ring-[#ff3366] transition-all"
                            >
                                {quarterOptions.map(q => (
                                    <option key={q} value={q}>Q{q}</option>
                                ))}
                            </select>
                        )}

                        {/* Month Navigation (only for month view) */}
                        {view === 'month' && (
                            <div className="flex items-center gap-2 bg-white dark:bg-gray-800 p-2 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                                <button
                                    onClick={() => changeMonth(-1)}
                                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors text-gray-600 dark:text-gray-300"
                                >
                                    <ChevronLeft className="w-5 h-5" />
                                </button>

                                <div className="flex items-center gap-2 px-4 min-w-[140px] justify-center font-bold text-gray-800 dark:text-gray-100">
                                    <Calendar className="w-5 h-5 text-[#ff3366]" />
                                    <span>{data.monthName}</span>
                                </div>

                                <button
                                    onClick={() => changeMonth(1)}
                                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors text-gray-600 dark:text-gray-300"
                                >
                                    <ChevronRight className="w-5 h-5" />
                                </button>
                            </div>
                        )}

                        {/* Period Display (for quarter and year views) */}
                        {view !== 'month' && (
                            <div className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                                <Calendar className="w-5 h-5 text-[#ff3366]" />
                                <span className="font-bold text-gray-800 dark:text-gray-100">{data.monthName}</span>
                            </div>
                        )}
                    </>
                )}

                {/* Date Range Inputs (only for custom view) */}
                {view === 'custom' && (
                    <>
                        <div className="flex items-center gap-2">
                            <label className="text-sm font-medium text-gray-600 dark:text-gray-300">From:</label>
                            <input
                                type="date"
                                value={localStartDate}
                                onChange={(e) => setLocalStartDate(e.target.value)}
                                className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl text-gray-800 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#ff3366] transition-all"
                            />
                        </div>

                        <div className="flex items-center gap-2">
                            <label className="text-sm font-medium text-gray-600 dark:text-gray-300">To:</label>
                            <input
                                type="date"
                                value={localEndDate}
                                onChange={(e) => setLocalEndDate(e.target.value)}
                                className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl text-gray-800 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#ff3366] transition-all"
                            />
                        </div>

                        <button
                            onClick={applyDateRange}
                            className="px-6 py-2 bg-[#ff3366] text-white rounded-xl font-medium text-sm hover:bg-[#ff1a4d] transition-colors shadow-md"
                        >
                            Apply
                        </button>

                        {/* Period Display */}
                        <div className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                            <Calendar className="w-5 h-5 text-[#ff3366]" />
                            <span className="font-bold text-gray-800 dark:text-gray-100 text-sm">{data.monthName}</span>
                        </div>
                    </>
                )}
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-[#ff3366] text-white p-6 rounded-3xl shadow-lg shadow-red-200 dark:shadow-red-900/20">
                    <p className="text-white/80 text-sm mb-1">Total Spent</p>
                    <h2 className="text-3xl font-bold">₹{data.total.toLocaleString('en-IN')}</h2>
                </div>

                <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <p className="text-gray-500 dark:text-gray-400 text-sm mb-1">Top Category</p>
                    <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 truncate">
                        {data.categoryData.length > 0 ? data.categoryData[0].name : 'N/A'}
                    </h2>
                    <p className="text-sm text-gray-400 dark:text-gray-500">
                        {data.categoryData.length > 0 ? `₹${data.categoryData[0].value.toLocaleString('en-IN')}` : '-'}
                    </p>
                </div>

                <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <p className="text-gray-500 dark:text-gray-400 text-sm mb-1">
                        {view === 'month' ? 'Daily Average' : view === 'quarter' ? 'Weekly Average' : view === 'year' ? 'Monthly Average' : 'Daily Average'}
                    </p>
                    <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">
                        ₹{Math.round(
                            view === 'month'
                                ? data.total / new Date(currentYear, currentMonth + 1, 0).getDate()
                                : view === 'quarter'
                                    ? data.total / 13
                                    : view === 'year'
                                        ? data.total / 12
                                        : data.total / Math.max(1, Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1)
                        ).toLocaleString('en-IN')}
                    </h2>
                </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="h-[400px]">
                    <CategoryChart data={data.categoryData} />
                </div>
                <div className="h-[400px]">
                    <TrendChart data={data.dailyTrend} />
                </div>
            </div>
        </div>
    );
}
