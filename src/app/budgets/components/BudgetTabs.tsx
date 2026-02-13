'use client';

import { useRouter } from 'next/navigation';
import { Calendar, Table, TrendingUp } from 'lucide-react';

interface Tab {
    id: string;
    label: string;
    icon: typeof Calendar;
}

interface BudgetTabsProps {
    activeTab: string;
}

const tabs: Tab[] = [
    { id: 'monthly', label: 'Monthly View', icon: Calendar },
    { id: 'bulk', label: 'Bulk Entry', icon: Table },
    // { id: 'analytics', label: 'Analytics', icon: TrendingUp }, // Future feature
];

export function BudgetTabs({ activeTab }: BudgetTabsProps) {
    const router = useRouter();

    const handleTabChange = (tabId: string) => {
        router.push(`/budgets?tab=${tabId}`);
    };

    return (
        <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
            <nav className="flex space-x-8" aria-label="Budget tabs">
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;

                    return (
                        <button
                            key={tab.id}
                            onClick={() => handleTabChange(tab.id)}
                            className={`
                flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors
                ${isActive
                                    ? 'border-[#ff3366] text-[#ff3366] dark:text-[#ff3366]'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                                }
              `}
                            aria-current={isActive ? 'page' : undefined}
                        >
                            <Icon className="w-5 h-5" />
                            {tab.label}
                        </button>
                    );
                })}
            </nav>
        </div>
    );
}
