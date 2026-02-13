import { LucideIcon } from 'lucide-react';
import clsx from 'clsx';

interface StatsCardProps {
    title: string;
    value: string;
    icon?: LucideIcon;
    className?: string;
}

export function StatsCard({ title, value, icon: Icon, className }: StatsCardProps) {
    return (
        <div className={clsx("bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between h-32", className)}>
            <div className="flex justify-between items-start">
                <h3 className="text-gray-500 font-medium">{title}</h3>
                {Icon && <Icon className="w-5 h-5 text-gray-400" />}
            </div>
            <p className="text-2xl font-bold text-gray-800">{value}</p>
        </div>
    );
}
