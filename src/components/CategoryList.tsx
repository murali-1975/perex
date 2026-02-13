'use client';

import { useState } from 'react';
import { Plus, Edit2, Trash2, FolderOpen, ChevronRight, ChevronDown } from 'lucide-react';
import { deleteCategory, deleteSubCategory } from '@/app/actions';
import { CategoryFormModal } from './CategoryFormModal';

type Category = {
    id: string;
    name: string;
    subCategories: SubCategory[];
    _count?: { expenses: number };
};

type SubCategory = {
    id: string;
    name: string;
    categoryId: string;
};

export function CategoryList({ categories }: { categories: Category[] }) {
    const [expanded, setExpanded] = useState<Set<string>>(new Set());
    const [modalConfig, setModalConfig] = useState<{
        isOpen: boolean;
        type: 'category' | 'subcategory';
        item?: any;
        parentId?: string;
    }>({ isOpen: false, type: 'category' });

    const handleDeleteCategory = async (id: string) => {
        if (confirm('Delete this category? This might fail if it has related expenses.')) {
            await deleteCategory(id);
        }
    };

    const handleDeleteSubCategory = async (id: string) => {
        if (confirm('Delete this sub-category?')) {
            await deleteSubCategory(id);
        }
    };

    const openModal = (type: 'category' | 'subcategory', item?: any, parentId?: string) => {
        setModalConfig({ isOpen: true, type, item, parentId });
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-800">All Categories</h2>
                <button
                    onClick={() => openModal('category')}
                    className="flex items-center gap-2 px-4 py-2 bg-[#ff3366] text-white rounded-xl text-sm font-bold shadow-lg shadow-red-200 hover:shadow-xl transition-all"
                >
                    <Plus className="w-4 h-4" />
                    <span>Add Category</span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {categories.map((category) => (
                    <div key={category.id} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col h-full">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-500">
                                    <FolderOpen className="w-5 h-5" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h3 className="font-bold text-gray-800 truncate" title={category.name}>{category.name}</h3>
                                    <p className="text-xs text-gray-500">{category.subCategories.length} Sub-categories</p>
                                </div>
                            </div>
                            <div className="flex gap-1 shrink-0">
                                <button
                                    onClick={() => openModal('category', category)}
                                    className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                                >
                                    <Edit2 className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => handleDeleteCategory(category.id)}
                                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 bg-gray-50 rounded-2xl p-4 space-y-2">
                            {category.subCategories.length === 0 ? (
                                <p className="text-xs text-center text-gray-400 py-4">No sub-categories</p>
                            ) : (
                                category.subCategories.map((sub) => (
                                    <div key={sub.id} className="flex justify-between items-center group">
                                        <div className="flex items-center gap-2 min-w-0">
                                            <div className="w-1.5 h-1.5 rounded-full bg-gray-300 shrink-0"></div>
                                            <span className="text-sm text-gray-600 truncate">{sub.name}</span>
                                        </div>
                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                                            <button
                                                onClick={() => openModal('subcategory', sub, category.id)}
                                                className="p-1 text-gray-400 hover:text-blue-500"
                                            >
                                                <Edit2 className="w-3 h-3" />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteSubCategory(sub.id)}
                                                className="p-1 text-gray-400 hover:text-red-500"
                                            >
                                                <Trash2 className="w-3 h-3" />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        <button
                            onClick={() => openModal('subcategory', undefined, category.id)}
                            className="mt-4 w-full py-2 flex items-center justify-center gap-2 text-sm font-semibold text-gray-500 hover:text-[#ff3366] hover:bg-red-50 rounded-xl transition-colors border border-dashed border-gray-200 hover:border-red-200"
                        >
                            <Plus className="w-4 h-4" />
                            Add Sub-category
                        </button>
                    </div>
                ))}
            </div>

            <CategoryFormModal
                isOpen={modalConfig.isOpen}
                onClose={() => setModalConfig({ ...modalConfig, isOpen: false })}
                type={modalConfig.type}
                itemToEdit={modalConfig.item}
                parentId={modalConfig.parentId}
                categories={categories}
            />
        </div>
    );
}
