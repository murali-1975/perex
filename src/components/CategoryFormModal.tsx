'use client';

import { useState, useEffect } from 'react';
import { createCategory, updateCategory, createSubCategory, updateSubCategory } from '@/app/actions';
import { X } from 'lucide-react';

type ItemType = 'category' | 'subcategory';

type CategoryFormModalProps = {
    isOpen: boolean;
    onClose: () => void;
    type: ItemType;
    itemToEdit?: any;
    parentId?: string; // For subcategory creation
    categories?: any[]; // For subcategory parent selection if needed, or we just pass parentId
};

export function CategoryFormModal({ isOpen, onClose, type, itemToEdit, parentId, categories }: CategoryFormModalProps) {
    const [isPending, setIsPending] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (formData: FormData) => {
        setIsPending(true);
        try {
            if (type === 'category') {
                if (itemToEdit) {
                    await updateCategory(itemToEdit.id, formData);
                } else {
                    await createCategory(formData);
                }
            } else {
                // Subcategory
                // If creating, we need parentId. If editing, we update name (and maybe parent?)
                if (itemToEdit) {
                    // Start: Append parentId to formData if not present? 
                    // Actually updateSubCategory takes id and formData
                    // We need to ensure categoryId is passed if we allow moving subcats. 
                    // For now, let's assume we just rename.
                    // But our server action expects categoryId. Let's fix that or pass it.
                    if (!formData.get('categoryId') && itemToEdit.categoryId) {
                        formData.append('categoryId', itemToEdit.categoryId);
                    }
                    await updateSubCategory(itemToEdit.id, formData);
                } else {
                    if (parentId) {
                        formData.append('categoryId', parentId);
                    }
                    await createSubCategory(formData);
                }
            }
            onClose();
        } catch (error) {
            console.error(error);
        } finally {
            setIsPending(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl w-full max-w-sm p-6 relative animate-in fade-in zoom-in duration-200">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                >
                    <X className="w-5 h-5" />
                </button>

                <h2 className="text-xl font-bold text-gray-800 mb-6 capitalize">
                    {itemToEdit ? `Edit ${type}` : `Add New ${type}`}
                </h2>

                <form action={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1">Name</label>
                        <input
                            name="name"
                            type="text"
                            required
                            defaultValue={itemToEdit?.name}
                            placeholder={`Enter ${type} name`}
                            className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#ff3366]/20 focus:border-[#ff3366]"
                        />
                    </div>

                    <div className="flex gap-3 mt-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-200 transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isPending}
                            className="flex-1 bg-[#ff3366] text-white py-3 rounded-xl font-bold hover:shadow-lg hover:shadow-red-200 transition-all disabled:opacity-50"
                        >
                            {isPending ? 'Saving...' : 'Save'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
