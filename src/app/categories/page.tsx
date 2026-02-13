
import { CategoryList } from '@/components/CategoryList';
import { getCategories } from '@/app/actions';

// Force dynamic because of DB calls
export const dynamic = 'force-dynamic';

export default async function CategoriesPage() {
    const categories = await getCategories();

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Categories</h1>
                    <p className="text-gray-500 text-sm">Organize your expenses with categories and sub-categories</p>
                </div>
            </div>

            <CategoryList categories={categories} />
        </div>
    );
}
