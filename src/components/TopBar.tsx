'use client';

import { usePathname } from 'next/navigation';
import { Search, Bell, Settings, User } from 'lucide-react';
import { useState } from 'react';
import { SettingsModal } from './SettingsModal';

const pageTitles: Record<string, string> = {
    '/': 'Dashboard',
    '/expenses': 'Expenses',
    '/categories': 'Categories',
    '/reports': 'Reports',
    '/budgets': 'Budgets',
    '/wallets': 'Wallets',
};

export function TopBar() {
    const pathname = usePathname();
    const pageTitle = pageTitles[pathname] || 'PerEx';
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);

    return (
        <>
            <header className="h-20 bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 px-8 flex items-center justify-between sticky top-0 z-30 transition-colors">
                <div className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                    {pageTitle}
                </div>

                <div className="flex items-center gap-6">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                        <input
                            type="text"
                            placeholder="Search..."
                            className="pl-10 pr-4 py-2 rounded-full border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 focus:outline-none focus:border-[#ff3366] focus:ring-1 focus:ring-[#ff3366] w-64 text-sm"
                        />
                    </div>

                    <button className="p-2 text-gray-500 dark:text-gray-400 hover:text-[#ff3366] transition-colors relative">
                        <Bell className="w-5 h-5" />
                        <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-white dark:border-gray-800"></span>
                    </button>

                    <button
                        onClick={() => setIsSettingsOpen(true)}
                        className="p-2 text-gray-500 dark:text-gray-400 hover:text-[#ff3366] transition-colors"
                    >
                        <Settings className="w-5 h-5" />
                    </button>

                    <div className="flex items-center gap-3 border-l border-gray-200 dark:border-gray-700 pl-6">
                        <div className="text-right hidden md:block">
                            <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">John Doe</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Admin</p>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center overflow-hidden border border-gray-200 dark:border-gray-600">
                            <User className="w-6 h-6 text-gray-400 dark:text-gray-500" />
                        </div>
                    </div>
                </div>
            </header>

            <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
        </>
    );
}
