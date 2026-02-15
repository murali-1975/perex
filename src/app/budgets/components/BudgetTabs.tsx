'use client';

import { useRouter } from 'next/navigation';
import { Calendar, Table } from 'lucide-react';
import { motion } from 'framer-motion';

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
];

export function BudgetTabs({ activeTab }: BudgetTabsProps) {
    const router = useRouter();

    const handleTabChange = (tabId: string) => {
        router.push(`/budgets?tab=${tabId}`);
    };

    return (
        <div className="flex justify-center mb-8">
            <div className="bg-gray-100 dark:bg-gray-800 p-1.5 rounded-2xl flex items-center gap-1 shadow-inner">
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;

                    return (
                        <button
                            key={tab.id}
                            onClick={() => handleTabChange(tab.id)}
                            className={`
                                relative flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium text-sm transition-all duration-200
                                ${isActive
                                    ? 'text-gray-900 dark:text-gray-100 shadow-sm'
                                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                                }
                            `}
                        >
                            {isActive && (
                                <motion.div
                                    layoutId="active-tab"
                                    className="absolute inset-0 bg-white dark:bg-gray-700 rounded-xl"
                                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                />
                            )}
                            <span className="relative z-10 flex items-center gap-2">
                                <Icon className="w-4 h-4" />
                                {tab.label}
                            </span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
