'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import {
    LayoutDashboard,
    Layers,
    FileText,
    Wallet,
    CreditCard,
    LifeBuoy,
    LogOut,
    User
} from 'lucide-react';
import clsx from 'clsx';

const navItems = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Expenses', href: '/expenses', icon: FileText },
    { name: 'Categories', href: '/categories', icon: Layers },
    { name: 'Reports', href: '/reports', icon: FileText },
    { name: 'Budgets', href: '/budgets', icon: Wallet },
    { name: 'Wallets', href: '/wallets', icon: CreditCard },
    { name: 'Support', href: '/support', icon: LifeBuoy },
];

export function Sidebar() {
    const pathname = usePathname();
    const { data: session } = useSession();

    const handleLogout = async () => {
        await signOut({ callbackUrl: '/login' });
    };

    return (
        <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-100 dark:border-gray-700 flex flex-col transition-colors">
            {/* Logo */}
            <div className="h-20 px-6 flex items-center border-b border-gray-100 dark:border-gray-700">
                <h1 className="text-2xl font-bold text-[#ff3366]">PerEx</h1>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 overflow-y-auto">
                <ul className="space-y-1">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        const Icon = item.icon;

                        return (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    className={clsx(
                                        'flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium',
                                        isActive
                                            ? 'bg-[#ff3366] text-white shadow-lg shadow-[#ff3366]/20'
                                            : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                                    )}
                                >
                                    <Icon className="w-5 h-5" />
                                    <span>{item.name}</span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            {/* User Profile */}
            <div className="p-4 border-t border-gray-100 dark:border-gray-700">
                {session?.user ? (
                    <div className="space-y-3">
                        <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                            <div className="w-10 h-10 bg-[#ff3366] rounded-full flex items-center justify-center text-white font-bold">
                                {session.user.name?.charAt(0).toUpperCase() || session.user.email?.charAt(0).toUpperCase() || 'U'}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="font-semibold text-gray-800 dark:text-gray-100 truncate text-sm">
                                    {session.user.name || 'User'}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                    {session.user.email}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center justify-center gap-2 px-4 py-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors font-medium"
                        >
                            <LogOut className="w-4 h-4" />
                            Logout
                        </button>
                    </div>
                ) : (
                    <div className="px-4 py-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                        <p className="text-sm text-gray-600 dark:text-gray-400">Not logged in</p>
                    </div>
                )}
            </div>
        </aside>
    );
}
