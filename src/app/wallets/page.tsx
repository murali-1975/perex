'use client';

import { useState, useEffect } from 'react';
import { getExpenseModes, createExpenseMode, deleteExpenseMode } from '@/app/actions';
import { Plus, Trash2, Wallet, Loader2 } from 'lucide-react';

type Mode = {
    id: string;
    name: string;
    _count: { expenses: number };
};

export default function WalletsPage() {
    const [modes, setModes] = useState<Mode[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    useEffect(() => {
        loadModes();
    }, []);

    const loadModes = async () => {
        setIsLoading(true);
        const data = await getExpenseModes();
        setModes(data);
        setIsLoading(false);
    };

    const handleCreateMode = async (formData: FormData) => {
        await createExpenseMode(formData);
        setIsAddModalOpen(false);
        loadModes();
    };

    const handleDeleteMode = async (id: string, count: number) => {
        if (count > 0) {
            alert('Cannot delete payment mode with associated expenses.');
            return;
        }
        if (confirm('Delete this payment mode?')) {
            await deleteExpenseMode(id);
            loadModes();
        }
    };

    if (isLoading) {
        return <div className="flex h-screen items-center justify-center text-[#ff3366]"><Loader2 className="w-8 h-8 animate-spin" /></div>;
    }

    return (
        <div className="space-y-8 p-8 max-w-5xl mx-auto">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Wallets & Modes</h1>
                    <p className="text-gray-500 text-sm">Manage your payment methods (Cash, Card, UPI, etc.)</p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="bg-[#ff3366] text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:shadow-lg transition-all"
                >
                    <Plus className="w-5 h-5" />
                    <span>Add Mode</span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {modes.map((mode) => (
                    <div key={mode.id} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex items-center justify-between group">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-500">
                                <Wallet className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-800 text-lg">{mode.name}</h3>
                                <p className="text-sm text-gray-400">{mode._count.expenses} transactions</p>
                            </div>
                        </div>

                        <button
                            onClick={() => handleDeleteMode(mode.id, mode._count.expenses)}
                            className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                            title="Delete"
                        >
                            <Trash2 className="w-5 h-5" />
                        </button>
                    </div>
                ))}
            </div>

            {isAddModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-sm animate-in zoom-in duration-200">
                        <h3 className="font-bold text-lg mb-4">Add Payment Mode</h3>
                        <form action={handleCreateMode} className="space-y-4">
                            <input
                                name="name"
                                placeholder="Mode Name (e.g. UPI, Cash)"
                                required
                                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#ff3366]/20"
                            />
                            <div className="flex gap-2 justify-end">
                                <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-xl">Cancel</button>
                                <button type="submit" className="px-4 py-2 bg-[#ff3366] text-white rounded-xl font-bold hover:bg-[#ff3366]/90">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
