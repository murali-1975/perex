import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { getBudgetVsActual, getExpenseFormData, getBudgetSuggestions, getSubCategoriesWithAverages } from '@/app/actions';
import { BudgetTabs } from './components/BudgetTabs';
import { MonthlyView } from './components/MonthlyView';
import { BulkBudgetEntry } from '@/components/BulkBudgetEntry';

export default async function BudgetsPage({
    searchParams,
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const session = await auth();
    if (!session?.user) {
        redirect('/login');
    }

    const params = await searchParams;
    const activeTab = (params.tab as string) || 'monthly';

    // For monthly view
    const currentDate = new Date();
    const month = params.month ? parseInt(params.month as string) : currentDate.getMonth() + 1;
    const year = params.year ? parseInt(params.year as string) : currentDate.getFullYear();

    // Fetch data based on active tab
    if (activeTab === 'bulk') {
        // Fetch data for bulk entry
        const subCategoriesWithAverages = await getSubCategoriesWithAverages();

        // Calculate months (current + next 3)
        const months = [];
        for (let i = 0; i < 4; i++) {
            const date = new Date(currentDate);
            date.setMonth(currentDate.getMonth() + i);
            months.push({
                month: date.getMonth() + 1,
                year: date.getFullYear(),
                label: date.toLocaleString('default', { month: 'short', year: 'numeric' }),
            });
        }

        return (
            <div>
                <BudgetTabs activeTab={activeTab} />
                <BulkBudgetEntry
                    subCategories={subCategoriesWithAverages}
                    months={months}
                />
            </div>
        );
    }

    // Default: Monthly view
    const [budgetData, { categories }, suggestions] = await Promise.all([
        getBudgetVsActual(month, year),
        getExpenseFormData(),
        getBudgetSuggestions(),
    ]);

    // Transform categories to include subcategories
    const categoriesWithSubs = categories.map(cat => ({
        id: cat.id,
        name: cat.name,
        subCategories: cat.subCategories || [],
    }));

    return (
        <div>
            <BudgetTabs activeTab={activeTab} />
            <MonthlyView
                initialData={budgetData}
                categories={categoriesWithSubs}
                suggestions={suggestions}
            />
        </div>
    );
}
