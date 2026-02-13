'use client';

import { X, Moon, Sun } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { useEffect, useState } from 'react';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
    const { theme, toggleTheme } = useTheme();
    const [renderKey, setRenderKey] = useState(0);

    // Force re-render when theme changes
    useEffect(() => {
        setRenderKey(prev => prev + 1);
        console.log('SettingsModal: theme changed to', theme, 'render key:', renderKey + 1);
    }, [theme]);

    if (!isOpen) return null;

    const handleToggle = () => {
        console.log('Toggle button clicked, current theme:', theme);
        toggleTheme();
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" key={renderKey}>
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-md">
                <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-700">
                    <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">
                        Settings
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
                    >
                        <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {/* Theme Toggle */}
                    <div>
                        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                            Appearance
                        </h3>
                        <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-2xl">
                            <div className="flex items-center gap-3">
                                {theme === 'light' ? (
                                    <Sun className="w-5 h-5 text-yellow-500" />
                                ) : (
                                    <Moon className="w-5 h-5 text-blue-400" />
                                )}
                                <div>
                                    <p className="font-semibold text-gray-800 dark:text-gray-100">
                                        {theme === 'light' ? 'Light Mode' : 'Dark Mode'}
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        Current: <span className="font-mono font-bold">{theme}</span>
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={handleToggle}
                                type="button"
                                className={`relative w-14 h-7 rounded-full transition-all duration-300 ${theme === 'dark' ? 'bg-[#ff3366]' : 'bg-gray-300'
                                    }`}
                                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                            >
                                <span
                                    className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-300 ${theme === 'dark' ? 'translate-x-7' : 'translate-x-0'
                                        }`}
                                />
                            </button>
                        </div>
                    </div>

                    {/* Additional Settings Placeholder */}
                    <div>
                        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                            Preferences
                        </h3>
                        <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-2xl">
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                More settings coming soon...
                            </p>
                        </div>
                    </div>
                </div>

                <div className="p-6 border-t border-gray-100 dark:border-gray-700">
                    <button
                        onClick={onClose}
                        className="w-full px-4 py-3 bg-[#ff3366] text-white rounded-xl font-semibold hover:bg-[#ff1a4d] transition-colors"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}
