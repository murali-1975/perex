import { redirect } from 'next/navigation';

export default function AddBudgetsPage() {
    // Redirect to budgets page with bulk tab
    redirect('/budgets?tab=bulk');
}
