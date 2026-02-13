import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { StatsCard } from "@/components/StatsCard";
import { CategoryChart } from "@/components/DashboardCharts";
import { BiggestSpendChart } from "@/components/BiggestSpendChart";
import { ActivityFeed } from "@/components/ActivityFeed";
import { AddExpenseButton } from "@/components/AddExpenseButton";
import { Wallet, PieChart } from 'lucide-react';
import { getDashboardStats, getExpenseFormData, getTopExpensesBySubCategory } from "@/app/actions";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  // Check authentication
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  const params = await searchParams;
  const timeframe = (params.timeframe as string) || 'month';

  const [
    { totalExpense, categoryChart, recentExpenses },
    { categories, modes },
    topExpenses
  ] = await Promise.all([
    getDashboardStats(),
    getExpenseFormData(),
    getTopExpensesBySubCategory(timeframe)
  ]);

  return (
    <div className="space-y-8 relative">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Expense"
          value={`₹${totalExpense.toLocaleString()}`}
          icon={Wallet}
        />
        <StatsCard
          title="Monthly Budget"
          value="₹60,000"
          icon={PieChart}
        />
        <StatsCard
          title="Remaining"
          value={`₹${(60000 - totalExpense).toLocaleString()}`}
          icon={Wallet}
        />
        <StatsCard
          title="Categories"
          value={categoryChart.length.toString()}
          icon={PieChart}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CategoryChart data={categoryChart} />
        <BiggestSpendChart data={topExpenses} initialTimeframe={timeframe} />
      </div>

      {/* Recent Activity */}
      <ActivityFeed expenses={recentExpenses} categories={categories} modes={modes} />

      {/* Floating Action Button */}
      <AddExpenseButton categories={categories} modes={modes} />
    </div>
  );
}
