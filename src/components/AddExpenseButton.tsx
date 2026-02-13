'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { ExpenseFormModal } from './ExpenseFormModal';

type AddExpenseButtonProps = {
    categories: any[];
    modes: any[];
};

export function AddExpenseButton({ categories, modes }: AddExpenseButtonProps) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-8 right-8 bg-[#ff3366] text-white p-4 rounded-full shadow-lg hover:shadow-xl transition-all z-50 flex items-center gap-2"
            >
                <Plus className="w-6 h-6" />
                <span className="font-semibold pr-1">Add Expense</span>
            </button>

            <ExpenseFormModal
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
                categories={categories}
                modes={modes}
            />
        </>
    );
}
