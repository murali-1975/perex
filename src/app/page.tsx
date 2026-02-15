import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { StatsCard } from "@/components/StatsCard";
import { CategoryChart } from "@/components/DashboardCharts";
import { BiggestSpendChart } from "@/components/BiggestSpendChart";
import { ActivityFeed } from "@/components/ActivityFeed";
import { AddExpenseButton } from "@/components/AddExpenseButton";
import { Wallet, PieChart, Home as HomeIcon, Heart, Users } from 'lucide-react';
import { getDashboardStats, getExpenseFormData, getTopExpensesBySubCategory, getFinancialYearStats } from "@/app/actions";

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
    topExpenses,
    fyStats
  ] = await Promise.all([
    getDashboardStats(),
    getExpenseFormData(),
    getTopExpensesBySubCategory(timeframe),
    getFinancialYearStats()
  ]);

  return (
    <div className="space-y-8 relative">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Living Expense (FY)"
          value={`₹${fyStats.living.toLocaleString()}`}
          icon={HomeIcon}
          className="bg-blue-50/50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-800"
        />
        <StatsCard
          title="Lifestyle Expense (FY)"
          value={`₹${fyStats.lifestyle.toLocaleString()}`}
          icon={Heart}
          className="bg-pink-50/50 dark:bg-pink-900/10 border-pink-100 dark:border-pink-800"
        />
        <StatsCard
          title="Family Expense (FY)"
          value={`₹${fyStats.family.toLocaleString()}`}
          icon={Users}
          className="bg-green-50/50 dark:bg-green-900/10 border-green-100 dark:border-green-800"
        />
        <StatsCard
          title="Total Expense"
          value={`₹${totalExpense.toLocaleString()}`}
          icon={Wallet}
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
