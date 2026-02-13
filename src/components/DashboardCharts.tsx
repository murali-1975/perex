'use client';

import {
    PieChart, Pie, Cell, ResponsiveContainer,
    AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';

export function CategoryChart({ data }: { data: { name: string; value: number; color: string }[] }) {
    const total = data.reduce((acc, item) => acc + item.value, 0);

    return (
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 h-[300px]">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-gray-800">Category wise Spend</h3>
                <select className="text-xs border rounded px-2 py-1 text-gray-500 outline-none">
                    <option>Total</option>
                </select>
            </div>

            <div className="flex items-center h-[220px]">
                <div className="w-1/2 h-full relative">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={0}
                                dataKey="value"
                            >
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <span className="text-xl font-bold text-gray-800">₹{total.toLocaleString('en-IN')}</span>
                        <span className="text-xs text-gray-500">Expense</span>
                    </div>
                </div>

                <div className="w-1/2 space-y-3 pl-4">
                    {data.map((item) => (
                        <div key={item.name} className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full ring-2 ring-offset-1" style={{ backgroundColor: item.color, '--tw-ring-color': item.color } as React.CSSProperties}></span>
                                <span className="text-gray-600">{item.name}</span>
                            </div>
                            <span className="font-medium text-gray-400">₹{item.value.toLocaleString()}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export function TrendChart({ data }: { data: { name: string; value: number }[] }) {
    return (
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 h-[300px]">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-gray-800">Biggest Spend</h3>
                <span className="text-xs text-gray-500 border rounded px-2 py-1 cursor-pointer">Top 2 Categories</span>
            </div>
            <ResponsiveContainer width="100%" height={220}>
                <AreaChart
                    data={data}
                    margin={{
                        top: 10,
                        right: 30,
                        left: 0,
                        bottom: 0,
                    }}
                >
                    <CartesianGrid vertical={false} stroke="#f0f0f0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                    <Tooltip />
                    <Area type="monotone" dataKey="value" stroke="#ff3366" fill="#fff0f5" strokeWidth={2} />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}
