import { getMonthlyReport, getQuarterlyReport, getYearlyReport, getDateRangeReport } from '@/app/actions';
import { ReportsClient } from '@/components/ReportsClient';

export default async function ReportsPage(props: {
    searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
    const searchParams = await props.searchParams;
    const now = new Date();

    // Parse view mode, year, quarter, month, and date range from searchParams
    const view = (searchParams?.view as string) || 'month';
    const yearParam = searchParams?.year;
    const quarterParam = searchParams?.quarter;
    const monthParam = searchParams?.month;
    const startDateParam = searchParams?.startDate as string;
    const endDateParam = searchParams?.endDate as string;

    const currentYear = yearParam ? parseInt(yearParam as string) : now.getFullYear();
    const currentQuarter = quarterParam ? parseInt(quarterParam as string) : Math.floor(now.getMonth() / 3) + 1;
    const currentMonth = monthParam ? parseInt(monthParam as string) : now.getMonth();

    // Default date range: last 30 days
    const defaultEndDate = new Date();
    const defaultStartDate = new Date();
    defaultStartDate.setDate(defaultStartDate.getDate() - 30);

    const startDate = startDateParam ? new Date(startDateParam) : defaultStartDate;
    const endDate = endDateParam ? new Date(endDateParam) : defaultEndDate;

    // Fetch data based on view mode
    let data;
    if (view === 'custom') {
        data = await getDateRangeReport(startDate, endDate);
    } else if (view === 'quarter') {
        data = await getQuarterlyReport(currentYear, currentQuarter);
    } else if (view === 'year') {
        data = await getYearlyReport(currentYear);
    } else {
        data = await getMonthlyReport(currentYear, currentMonth);
    }

    return (
        <ReportsClient
            data={data}
            view={view}
            currentMonth={currentMonth}
            currentYear={currentYear}
            currentQuarter={currentQuarter}
            startDate={startDate.toISOString().split('T')[0]}
            endDate={endDate.toISOString().split('T')[0]}
        />
    );
}
