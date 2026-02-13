'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, Tooltip
} from 'recharts';

type BiggestSpendData = {
    subCategoryName: string;
    categoryName: string;
    amount: number;
    color: string;
};

type BiggestSpendChartProps = {
    data: BiggestSpendData[];
    initialTimeframe?: string;
};

export function BiggestSpendChart({ data, initialTimeframe = 'month' }: BiggestSpendChartProps) {
    const router = useRouter();
    const [timeframe, setTimeframe] = useState(initialTimeframe);

    const handleTimeframeChange = (newTimeframe: string) => {
        setTimeframe(newTimeframe);
        router.push(`/?timeframe=${newTimeframe}`);
    };

    // Format data for horizontal bar chart
    const chartData = data.map(item => ({
        name: `${item.subCategoryName} (${item.categoryName})`,
        amount: item.amount,
        color: item.color,
    }));

    const timeframeOptions = [
        { value: 'month', label: 'This Month' },
        { value: 'week', label: 'Last 7 Days' },
        { value: 'month30', label: 'Last 30 Days' },
        { value: 'quarter', label: 'Last 3 Months' },
    ];

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 h-[300px]">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-gray-800 dark:text-gray-100">Biggest Spend</h3>
                <select
                    value={timeframe}
                    onChange={(e) => handleTimeframeChange(e.target.value)}
                    className="text-xs border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-1.5 text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-700 outline-none cursor-pointer hover:border-[#ff3366] transition-colors"
                >
                    {timeframeOptions.map(option => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            </div>

            {data.length === 0 ? (
                <div className="h-[220px] flex items-center justify-center">
                    <p className="text-gray-400 dark:text-gray-500 text-sm">No expense data available for this period</p>
                </div>
            ) : (
                <ResponsiveContainer width="100%" height={220}>
                    <BarChart
                        data={chartData}
                        layout="vertical"
                        margin={{
                            top: 5,
                            right: 30,
                            left: 5,
                            bottom: 5,
                        }}
                    >
                        <XAxis
                            type="number"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#9ca3af', fontSize: 11 }}
                            tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}K`}
                        />
                        <YAxis
                            type="category"
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#6b7280', fontSize: 11 }}
                            width={150}
                        />
                        <Tooltip
                            formatter={(value: any) => [`₹${Number(value).toLocaleString('en-IN')}`, 'Amount']}
                            contentStyle={{
                                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                border: '1px solid #e5e7eb',
                                borderRadius: '8px',
                                fontSize: '12px',
                            }}
                        />
                        <Bar dataKey="amount" radius={[0, 8, 8, 0]}>
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            )}
        </div>
    );
}
