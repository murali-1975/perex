'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';

export async function getDashboardStats() {
    const session = await auth();
    if (!session?.user?.id) return { totalExpense: 0, categoryChart: [], recentExpenses: [] };
    const userId = session.user.id;

    const totalExpense = await prisma.expense.aggregate({
        where: { userId },
        _sum: {
            amount: true,
        },
    });

    const categoryWise = await prisma.expense.groupBy({
        by: ['categoryId'],
        where: { userId },
        _sum: {
            amount: true,
        },
    });

    const categories = await prisma.category.findMany();
    const categoryMap = new Map(categories.map(c => [c.id, c.name]));

    const chartData = categoryWise.map(item => ({
        name: categoryMap.get(item.categoryId) || 'Unknown',
        value: item._sum.amount || 0,
        // generate random color or pick from palette
        color: '#' + Math.floor(Math.random() * 16777215).toString(16)
    }));

    const recentExpenses = await prisma.expense.findMany({
        where: { userId },
        take: 5,
        orderBy: {
            date: 'desc',
        },
        include: {
            category: true,
            subCategory: true,
            mode: true,
        },
    });

    return {
        totalExpense: totalExpense._sum.amount || 0,
        categoryChart: chartData,
        recentExpenses,
    };
}

export async function getExpenseFormData() {
    const session = await auth();
    if (!session?.user?.id) return { categories: [], modes: [] };
    const userId = session.user.id;

    const categories = await prisma.category.findMany({
        where: { userId },
        include: { subCategories: true }
    });
    const modes = await prisma.expenseMode.findMany({
        where: { userId }
    });
    return { categories, modes };
}

export async function createExpense(formData: FormData) {
    const session = await auth();
    if (!session?.user?.id) throw new Error('Unauthorized');
    const userId = session.user.id;

    const amount = parseFloat(formData.get('amount') as string);
    const details = formData.get('details') as string;
    const date = new Date(formData.get('date') as string);
    const categoryId = formData.get('categoryId') as string;
    const subCategoryId = formData.get('subCategoryId') as string; // Optional?
    const modeId = formData.get('modeId') as string;
    const remarks = formData.get('remarks') as string;

    await prisma.expense.create({
        data: {
            amount,
            details,
            date,
            categoryId,
            // Only add subCategoryId if it exists and is not empty
            ...(subCategoryId && { subCategoryId }),
            modeId,
            remarks,
            userId,
        },
    });

    revalidatePath('/');
}

export async function updateExpense(id: string, formData: FormData) {
    const session = await auth();
    if (!session?.user?.id) throw new Error('Unauthorized');
    const userId = session.user.id;

    const amount = parseFloat(formData.get('amount') as string);
    const details = formData.get('details') as string;
    const date = new Date(formData.get('date') as string);
    const categoryId = formData.get('categoryId') as string;
    const subCategoryId = formData.get('subCategoryId') as string;
    const modeId = formData.get('modeId') as string;
    const remarks = formData.get('remarks') as string;

    await prisma.expense.update({
        where: { id },
        data: {
            amount,
            details,
            date,
            categoryId,
            ...(subCategoryId ? { subCategoryId } : { subCategoryId: null }),
            modeId,
            remarks,
        },
    });

    revalidatePath('/');
}

export async function deleteExpense(id: string) {
    await prisma.expense.delete({
        where: { id },
    });

    revalidatePath('/');
}

// --- Category Actions ---

export async function getCategories() {
    const session = await auth();
    if (!session?.user?.id) return [];

    return await prisma.category.findMany({
        where: { userId: session.user.id },
        include: {
            subCategories: true,
            _count: {
                select: { expenses: true }
            }
        }
    });
}

export async function createCategory(formData: FormData) {
    const session = await auth();
    if (!session?.user?.id) throw new Error('Unauthorized');

    const name = formData.get('name') as string;

    await prisma.category.create({
        data: { name, userId: session.user.id },
    });

    revalidatePath('/categories');
    revalidatePath('/'); // Update dashboard entry too
}

export async function updateCategory(id: string, formData: FormData) {
    const name = formData.get('name') as string;

    await prisma.category.update({
        where: { id },
        data: { name },
    });

    revalidatePath('/categories');
    revalidatePath('/');
}

export async function deleteCategory(id: string) {
    // Check if used? Prisma might throw or cascade depending on schema.
    // Schema has implicit many-to-many or relation? 
    // Expense has `categoryId`. We should probably prevent delete if expenses exist or cascade.
    // For now, let's try delete and let Prisma handle it (or wrap in try/catch in UI).
    // Actually, safest is to check count first or handle error.

    await prisma.category.delete({
        where: { id },
    });

    revalidatePath('/categories');
    revalidatePath('/');
}

export async function createSubCategory(formData: FormData) {
    const name = formData.get('name') as string;
    const categoryId = formData.get('categoryId') as string;

    await prisma.subCategory.create({
        data: { name, categoryId },
    });

    revalidatePath('/categories');
}

export async function updateSubCategory(id: string, formData: FormData) {
    const name = formData.get('name') as string;
    const categoryId = formData.get('categoryId') as string;

    await prisma.subCategory.update({
        where: { id },
        data: { name, categoryId },
    });

    revalidatePath('/categories');
}

export async function deleteSubCategory(id: string) {
    await prisma.subCategory.delete({
        where: { id },
    });

    revalidatePath('/categories');
}

// --- Analytics Actions ---

export async function getMonthlyReport(year?: number, month?: number) {
    const now = new Date();
    const currentYear = year || now.getFullYear();
    const currentMonth = month === undefined ? now.getMonth() : month; // 0-indexed

    const startOfMonth = new Date(currentYear, currentMonth, 1);
    const endOfMonth = new Date(currentYear, currentMonth + 1, 0);

    // 1. Total Expense for Month
    const totalExpense = await prisma.expense.aggregate({
        where: {
            date: {
                gte: startOfMonth,
                lte: endOfMonth,
            },
        },
        _sum: { amount: true },
    });

    // 2. Category-wise Split
    const categoryWise = await prisma.expense.groupBy({
        by: ['categoryId'],
        where: {
            date: {
                gte: startOfMonth,
                lte: endOfMonth,
            },
        },
        _sum: { amount: true },
    });

    const categories = await prisma.category.findMany();
    const categoryMap = new Map(categories.map(c => [c.id, c.name]));

    const categoryData = categoryWise.map(item => ({
        name: categoryMap.get(item.categoryId) || 'Unknown',
        value: item._sum.amount || 0,
        color: '#' + Math.floor(Math.random() * 16777215).toString(16) // Persist colors properly in real app
    })).sort((a, b) => b.value - a.value);

    // 3. Daily Trend
    const expenses = await prisma.expense.findMany({
        where: {
            date: {
                gte: startOfMonth,
                lte: endOfMonth,
            },
        },
        orderBy: { date: 'asc' },
    });

    // Group by day
    const dailyMap = new Map<number, number>();
    const daysInMonth = endOfMonth.getDate();

    // Initialize all days to 0
    for (let i = 1; i <= daysInMonth; i++) {
        dailyMap.set(i, 0);
    }

    expenses.forEach(exp => {
        const day = exp.date.getDate();
        dailyMap.set(day, (dailyMap.get(day) || 0) + exp.amount);
    });

    const dailyTrend = Array.from(dailyMap.entries()).map(([day, amount]) => ({
        name: day.toString(), // Just day number for chart x-axis
        value: amount,
    }));

    return {
        total: totalExpense._sum.amount || 0,
        categoryData,
        dailyTrend,
        monthName: startOfMonth.toLocaleString('default', { month: 'long' }),
    };
}

export async function getQuarterlyReport(year: number, quarter: number) {
    // Quarter: 1=Q1 (Jan-Mar), 2=Q2 (Apr-Jun), 3=Q3 (Jul-Sep), 4=Q4 (Oct-Dec)
    const startMonth = (quarter - 1) * 3; // 0, 3, 6, 9
    const endMonth = startMonth + 2; // 2, 5, 8, 11

    const startOfQuarter = new Date(year, startMonth, 1);
    const endOfQuarter = new Date(year, endMonth + 1, 0);

    // 1. Total Expense for Quarter
    const totalExpense = await prisma.expense.aggregate({
        where: {
            date: {
                gte: startOfQuarter,
                lte: endOfQuarter,
            },
        },
        _sum: { amount: true },
    });

    // 2. Category-wise Split
    const categoryWise = await prisma.expense.groupBy({
        by: ['categoryId'],
        where: {
            date: {
                gte: startOfQuarter,
                lte: endOfQuarter,
            },
        },
        _sum: { amount: true },
    });

    const categories = await prisma.category.findMany();
    const categoryMap = new Map(categories.map(c => [c.id, c.name]));

    const categoryData = categoryWise.map(item => ({
        name: categoryMap.get(item.categoryId) || 'Unknown',
        value: item._sum.amount || 0,
        color: '#' + Math.floor(Math.random() * 16777215).toString(16)
    })).sort((a, b) => b.value - a.value);

    // 3. Weekly Trend (group by week for quarter view)
    const expenses = await prisma.expense.findMany({
        where: {
            date: {
                gte: startOfQuarter,
                lte: endOfQuarter,
            },
        },
        orderBy: { date: 'asc' },
    });

    // Group by week
    const weeklyMap = new Map<string, number>();
    expenses.forEach(exp => {
        const weekNum = Math.ceil(exp.date.getDate() / 7);
        const monthName = exp.date.toLocaleString('default', { month: 'short' });
        const key = `${monthName} W${weekNum}`;
        weeklyMap.set(key, (weeklyMap.get(key) || 0) + exp.amount);
    });

    const weeklyTrend = Array.from(weeklyMap.entries()).map(([week, amount]) => ({
        name: week,
        value: amount,
    }));

    const quarterName = `Q${quarter} ${year}`;

    return {
        total: totalExpense._sum.amount || 0,
        categoryData,
        dailyTrend: weeklyTrend,
        monthName: quarterName,
    };
}

export async function getYearlyReport(year: number) {
    const startOfYear = new Date(year, 0, 1);
    const endOfYear = new Date(year, 11, 31);

    // 1. Total Expense for Year
    const totalExpense = await prisma.expense.aggregate({
        where: {
            date: {
                gte: startOfYear,
                lte: endOfYear,
            },
        },
        _sum: { amount: true },
    });

    // 2. Category-wise Split
    const categoryWise = await prisma.expense.groupBy({
        by: ['categoryId'],
        where: {
            date: {
                gte: startOfYear,
                lte: endOfYear,
            },
        },
        _sum: { amount: true },
    });

    const categories = await prisma.category.findMany();
    const categoryMap = new Map(categories.map(c => [c.id, c.name]));

    const categoryData = categoryWise.map(item => ({
        name: categoryMap.get(item.categoryId) || 'Unknown',
        value: item._sum.amount || 0,
        color: '#' + Math.floor(Math.random() * 16777215).toString(16)
    })).sort((a, b) => b.value - a.value);

    // 3. Monthly Trend
    const expenses = await prisma.expense.findMany({
        where: {
            date: {
                gte: startOfYear,
                lte: endOfYear,
            },
        },
        orderBy: { date: 'asc' },
    });

    // Group by month
    const monthlyMap = new Map<number, number>();

    // Initialize all months to 0
    for (let i = 0; i < 12; i++) {
        monthlyMap.set(i, 0);
    }

    expenses.forEach(exp => {
        const month = exp.date.getMonth();
        monthlyMap.set(month, (monthlyMap.get(month) || 0) + exp.amount);
    });

    const monthlyTrend = Array.from(monthlyMap.entries()).map(([month, amount]) => ({
        name: new Date(year, month).toLocaleString('default', { month: 'short' }),
        value: amount,
    }));

    return {
        total: totalExpense._sum.amount || 0,
        categoryData,
        dailyTrend: monthlyTrend,
        monthName: `${year}`,
    };
}

export async function getDateRangeReport(startDate: Date, endDate: Date) {
    // 1. Total Expense for Date Range
    const totalExpense = await prisma.expense.aggregate({
        where: {
            date: {
                gte: startDate,
                lte: endDate,
            },
        },
        _sum: { amount: true },
    });

    // 2. Category-wise Split
    const categoryWise = await prisma.expense.groupBy({
        by: ['categoryId'],
        where: {
            date: {
                gte: startDate,
                lte: endDate,
            },
        },
        _sum: { amount: true },
    });

    const categories = await prisma.category.findMany();
    const categoryMap = new Map(categories.map(c => [c.id, c.name]));

    const categoryData = categoryWise.map(item => ({
        name: categoryMap.get(item.categoryId) || 'Unknown',
        value: item._sum.amount || 0,
        color: '#' + Math.floor(Math.random() * 16777215).toString(16)
    })).sort((a, b) => b.value - a.value);

    // 3. Daily Trend
    const expenses = await prisma.expense.findMany({
        where: {
            date: {
                gte: startDate,
                lte: endDate,
            },
        },
        orderBy: { date: 'asc' },
    });

    // Calculate number of days in range
    const daysDiff = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    // Group by day
    const dailyMap = new Map<string, number>();

    // Initialize all days in range to 0
    for (let i = 0; i < daysDiff; i++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);
        const key = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        dailyMap.set(key, 0);
    }

    expenses.forEach(exp => {
        const key = exp.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        dailyMap.set(key, (dailyMap.get(key) || 0) + exp.amount);
    });

    const dailyTrend = Array.from(dailyMap.entries()).map(([day, amount]) => ({
        name: day,
        value: amount,
    }));

    const rangeName = `${startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} - ${endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;

    return {
        total: totalExpense._sum.amount || 0,
        categoryData,
        dailyTrend,
        monthName: rangeName,
    };
}

// --- Wallet/Mode Actions ---

export async function getExpenseModes() {
    const session = await auth();
    if (!session?.user?.id) return [];

    return await prisma.expenseMode.findMany({
        where: { userId: session.user.id },
        include: {
            _count: {
                select: { expenses: true }
            }
        }
    });
}

export async function createExpenseMode(formData: FormData) {
    const session = await auth();
    if (!session?.user?.id) throw new Error('Unauthorized');

    const name = formData.get('name') as string;

    await prisma.expenseMode.create({
        data: { name, userId: session.user.id },
    });

    revalidatePath('/wallets');
    revalidatePath('/');
}

export async function deleteExpenseMode(id: string) {
    await prisma.expenseMode.delete({
        where: { id },
    });

    revalidatePath('/wallets');
    revalidatePath('/');
}

// --- Expense List Actions ---

export async function getExpenses({ page = 1, limit = 10, query = '' }: { page?: number; limit?: number; query?: string } = {}) {
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query) {
        where.OR = [
            { details: { contains: query } },
            { remarks: { contains: query } }
        ];
    }

    const [expenses, total] = await Promise.all([
        prisma.expense.findMany({
            where,
            skip,
            take: limit,
            orderBy: { date: 'desc' },
            include: {
                category: true,
                subCategory: true,
                mode: true,
            },
        }),
        prisma.expense.count({ where }),
    ]);

    return {
        expenses,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        totalItems: total,
    };
}

export async function getFinancialYearStats() {
    const session = await auth();
    if (!session?.user?.id) return { living: 0, lifestyle: 0, family: 0 };
    const userId = session.user.id;

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth(); // 0-11

    // Financial Year: April 1st to March 31st
    // If current month is Jan-Mar (0-2), start year is previous year
    const startYear = currentMonth < 3 ? currentYear - 1 : currentYear;
    const endYear = startYear + 1;

    const startDate = new Date(startYear, 3, 1); // April 1st
    const endDate = new Date(endYear, 2, 31, 23, 59, 59); // March 31st

    // Fetch expenses within financial year
    const expenses = await prisma.expense.findMany({
        where: {
            userId,
            date: {
                gte: startDate,
                lte: endDate,
            },
        },
        include: {
            category: true,
        },
    });

    let living = 0;
    let lifestyle = 0;
    let family = 0;

    // Aggregate based on category name (case-insensitive)
    expenses.forEach(exp => {
        const categoryName = exp.category.name.toLowerCase();
        if (categoryName.includes('living')) {
            living += exp.amount;
        } else if (categoryName.includes('lifestyle')) {
            lifestyle += exp.amount;
        } else if (categoryName.includes('family')) {
            family += exp.amount;
        }
    });

    return { living, lifestyle, family };
}

// --- Bulk Upload Action ---
import * as XLSX from 'xlsx';

export async function bulkUploadExpenses(formData: FormData) {
    const session = await auth();
    if (!session?.user?.id) {
        throw new Error('Unauthorized');
    }
    const userId = session.user.id;

    const file = formData.get('file') as File;
    if (!file) {
        throw new Error('No file uploaded');
    }

    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rawData = XLSX.utils.sheet_to_json(sheet);

    // Normalize column headers by trimming spaces
    const jsonData = rawData.map((row: any) => {
        const normalizedRow: any = {};
        for (const key in row) {
            const trimmedKey = key.trim();
            normalizedRow[trimmedKey] = row[key];
        }
        return normalizedRow;
    });

    const categories = await prisma.category.findMany();
    const modes = await prisma.expenseMode.findMany();

    const categoryMap = new Map(categories.map(c => [c.name.toLowerCase(), c.id]));
    const modeMap = new Map(modes.map(m => [m.name.toLowerCase(), m.id]));

    let successCount = 0;
    let failCount = 0;
    const errors: string[] = [];
    let processedRaw = 0;

    // Debug: Check first row keys
    if (jsonData.length > 0) {
        const firstRow = jsonData[0] as any;
        console.log("Upload Debug - First Row Keys:", Object.keys(firstRow));
    }

    for (const row of jsonData as any[]) {
        processedRaw++;
        try {
            // Expected format: 'Date', 'Expense Details', 'Expense Sub Category', 'Expense Category', 'Amount', 'Expense Mode', 'Remarks'
            const dateStr = row['Date'];
            // Handle Excel serial date or string date
            let date = new Date();
            if (typeof dateStr === 'number') {
                date = new Date(Math.round((dateStr - 25569) * 86400 * 1000));
            } else if (dateStr) {
                date = new Date(dateStr);
            }

            const details = row['Expense Details'] || 'Bulk Upload';

            // Debug: Log the first few amounts to see the format
            if (processedRaw <= 3) {
                console.log(`Row ${processedRaw} Amount raw value:`, row['Amount'], 'Type:', typeof row['Amount']);
            }

            // Handle amount - Excel might store it as number or string with currency
            let amount = 0;
            const amountRaw = row['Amount'];
            if (typeof amountRaw === 'number') {
                amount = amountRaw;
            } else if (amountRaw) {
                // Strip currency symbols, commas, and whitespace
                const amountStr = amountRaw.toString().replace(/[₹$,\s]/g, '');
                amount = parseFloat(amountStr) || 0;
            }

            const categoryName = row['Expense Category']?.toString().toLowerCase().trim();
            const subCategoryName = row['Expense Sub Category']?.toString().toLowerCase().trim();
            const modeName = row['Expense Mode']?.toString().toLowerCase().trim();
            const remarks = row['Remarks']?.toString() || '';

            // Debug: Log remarks for first few rows
            if (processedRaw <= 3) {
                console.log(`Row ${processedRaw} Remarks:`, remarks);
            }

            let categoryId = categoryMap.get(categoryName);
            // Create Category if not exists
            if (!categoryId && categoryName) {
                const newCat = await prisma.category.create({ data: { name: row['Expense Category'], userId } });
                categoryId = newCat.id;
                categoryMap.set(categoryName, categoryId);
            }

            // Create SubCategory if not exists (and we have a category)
            let subCategoryId = null;
            if (categoryId && subCategoryName) {
                // We need to check if this subcat exists under this category.
                // For simplicity/performance in bulk, we might just query or assume unique names globally? 
                // schema says SubCategory name is not unique globally, but unique per category generally preferred.
                // Let's Find First or Create.
                const existingSub = await prisma.subCategory.findFirst({
                    where: { name: row['Expense Sub Category'], categoryId } // simplistic check
                    // Ideally we should use lower case check, but sqlite is case sensitive usually.
                });

                if (existingSub) {
                    subCategoryId = existingSub.id;
                } else {
                    const newSub = await prisma.subCategory.create({
                        data: { name: row['Expense Sub Category'], categoryId }
                    });
                    subCategoryId = newSub.id;
                }
            }

            let modeId = modeMap.get(modeName);
            if (!modeId && modeName) {
                const newMode = await prisma.expenseMode.create({ data: { name: row['Expense Mode'], userId } });
                modeId = newMode.id;
                modeMap.set(modeName, modeId);
            }

            if (categoryId && modeId && !isNaN(amount)) {
                await prisma.expense.create({
                    data: {
                        date,
                        details,
                        amount,
                        categoryId,
                        ...(subCategoryId && { subCategoryId }),
                        modeId,
                        remarks,
                        userId,
                    }
                });
                successCount++;
            } else {
                failCount++;
            }
        } catch (e) {
            console.error("Row error", e);
            failCount++;
        }
    }

    revalidatePath('/expenses');
    revalidatePath('/');
    return { success: true, successCount, failCount };
}

// --- Budget Actions ---

export async function getBudgets(month?: number, year?: number) {
    const session = await auth();
    if (!session?.user?.id) {
        throw new Error('Unauthorized');
    }
    const userId = session.user.id;

    const where: any = {
        userId,
    };

    if (month !== undefined && year !== undefined) {
        where.month = month;
        where.year = year;
    }

    const budgets = await prisma.budget.findMany({
        where,
        include: {
            subCategory: {
                include: {
                    category: true,
                },
            },
        },
        orderBy: [
            { year: 'desc' },
            { month: 'desc' },
        ],
    });

    return budgets;
}

export async function createBudget(formData: FormData) {
    const session = await auth();
    if (!session?.user?.id) {
        throw new Error('Unauthorized');
    }
    const userId = session.user.id;

    const subCategoryId = formData.get('subCategoryId') as string;
    const month = parseInt(formData.get('month') as string);
    const year = parseInt(formData.get('year') as string);
    const amount = parseFloat(formData.get('amount') as string);

    // Validation
    if (!subCategoryId || !month || !year || !amount || amount <= 0) {
        throw new Error('Invalid budget data');
    }

    if (month < 1 || month > 12) {
        throw new Error('Month must be between 1 and 12');
    }

    await prisma.budget.create({
        data: {
            userId,
            subCategoryId,
            month,
            year,
            amount,
        },
    });

    revalidatePath('/budgets');
    revalidatePath('/');
}

export async function updateBudget(id: string, formData: FormData) {
    const session = await auth();
    if (!session?.user?.id) {
        throw new Error('Unauthorized');
    }
    const userId = session.user.id;

    const amount = parseFloat(formData.get('amount') as string);

    if (!amount || amount <= 0) {
        throw new Error('Invalid amount');
    }

    // Verify ownership
    const budget = await prisma.budget.findUnique({
        where: { id },
    });

    if (!budget || budget.userId !== userId) {
        throw new Error('Unauthorized');
    }

    await prisma.budget.update({
        where: { id },
        data: { amount },
    });

    revalidatePath('/budgets');
    revalidatePath('/');
}

export async function deleteBudget(id: string) {
    const session = await auth();
    if (!session?.user?.id) {
        throw new Error('Unauthorized');
    }
    const userId = session.user.id;

    // Verify ownership
    const budget = await prisma.budget.findUnique({
        where: { id },
    });

    if (!budget || budget.userId !== userId) {
        throw new Error('Unauthorized');
    }

    await prisma.budget.delete({
        where: { id },
    });

    revalidatePath('/budgets');
    revalidatePath('/');
}

export async function getBudgetVsActual(month: number, year: number) {
    const session = await auth();
    if (!session?.user?.id) {
        throw new Error('Unauthorized');
    }
    const userId = session.user.id;

    // Get all budgets for the month
    const budgets = await prisma.budget.findMany({
        where: {
            userId,
            month,
            year,
        },
        include: {
            subCategory: {
                include: {
                    category: true,
                },
            },
        },
    });

    // Get actual expenses for the month
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const expenses = await prisma.expense.findMany({
        where: {
            userId,
            date: {
                gte: startDate,
                lte: endDate,
            },
        },
    });

    // Calculate actual spending per subcategory
    const actualBySubCategory = expenses.reduce((acc, expense) => {
        if (expense.subCategoryId) {
            acc[expense.subCategoryId] = (acc[expense.subCategoryId] || 0) + expense.amount;
        }
        return acc;
    }, {} as Record<string, number>);

    // Combine budget and actual
    const result = budgets.map(budget => ({
        id: budget.id,
        subCategoryId: budget.subCategoryId,
        subCategoryName: budget.subCategory.name,
        categoryName: budget.subCategory.category.name,
        budgetAmount: budget.amount,
        actualAmount: actualBySubCategory[budget.subCategoryId] || 0,
        remaining: budget.amount - (actualBySubCategory[budget.subCategoryId] || 0),
        percentageUsed: ((actualBySubCategory[budget.subCategoryId] || 0) / budget.amount) * 100,
    }));

    // Calculate totals
    const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
    const totalActual = Object.values(actualBySubCategory).reduce((sum, amount) => sum + amount, 0);

    return {
        budgets: result,
        summary: {
            totalBudget,
            totalActual,
            totalRemaining: totalBudget - totalActual,
            percentageUsed: totalBudget > 0 ? (totalActual / totalBudget) * 100 : 0,
        },
    };
}

export async function getBudgetSuggestions() {
    const session = await auth();
    if (!session?.user?.id) {
        throw new Error('Unauthorized');
    }

    // Get all expenses for the last 3 months
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

    const expenses = await prisma.expense.findMany({
        where: {
            userId: session.user.id,
            date: {
                gte: threeMonthsAgo,
            },
            subCategoryId: {
                not: null,
            },
        },
        include: {
            subCategory: {
                include: {
                    category: true,
                },
            },
        },
    });

    // Group expenses by subcategory and month
    const expensesBySubCategoryMonth: Record<string, Record<string, number>> = {};

    expenses.forEach(expense => {
        if (!expense.subCategoryId) return;

        const monthKey = `${expense.date.getFullYear()}-${expense.date.getMonth() + 1}`;

        if (!expensesBySubCategoryMonth[expense.subCategoryId]) {
            expensesBySubCategoryMonth[expense.subCategoryId] = {};
        }

        if (!expensesBySubCategoryMonth[expense.subCategoryId][monthKey]) {
            expensesBySubCategoryMonth[expense.subCategoryId][monthKey] = 0;
        }

        expensesBySubCategoryMonth[expense.subCategoryId][monthKey] += expense.amount;
    });

    // Calculate average monthly spending per subcategory
    const suggestions = Object.entries(expensesBySubCategoryMonth).map(([subCategoryId, monthlyData]) => {
        const monthlyAmounts = Object.values(monthlyData);
        const average = monthlyAmounts.reduce((sum, amount) => sum + amount, 0) / monthlyAmounts.length;

        const expense = expenses.find(e => e.subCategoryId === subCategoryId);

        return {
            subCategoryId,
            subCategoryName: expense?.subCategory?.name || 'Unknown',
            categoryName: expense?.subCategory?.category?.name || 'Unknown',
            suggestedAmount: Math.round(average),
            basedOnMonths: monthlyAmounts.length,
        };
    });

    // Sort by suggested amount (highest first)
    return suggestions.sort((a, b) => b.suggestedAmount - a.suggestedAmount);
}

export async function getSubCategoriesWithAverages() {
    const session = await auth();
    if (!session?.user?.id) {
        throw new Error('Unauthorized');
    }

    // Get all subcategories with expenses in the last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const expenses = await prisma.expense.findMany({
        where: {
            userId: session.user.id,
            date: {
                gte: sixMonthsAgo,
            },
            subCategoryId: {
                not: null,
            },
        },
        include: {
            subCategory: {
                include: {
                    category: true,
                },
            },
        },
    });

    // Group by subcategory and calculate average
    const subCategoryMap = new Map<string, {
        total: number;
        months: Set<string>;
        subCategoryName: string;
        categoryName: string;
    }>();

    expenses.forEach(expense => {
        if (!expense.subCategoryId || !expense.subCategory) return;

        const monthKey = `${expense.date.getFullYear()}-${expense.date.getMonth()}`;

        if (!subCategoryMap.has(expense.subCategoryId)) {
            subCategoryMap.set(expense.subCategoryId, {
                total: 0,
                months: new Set(),
                subCategoryName: expense.subCategory.name,
                categoryName: expense.subCategory.category.name,
            });
        }

        const data = subCategoryMap.get(expense.subCategoryId)!;
        data.total += expense.amount;
        data.months.add(monthKey);
    });

    // Calculate averages and return
    const result = Array.from(subCategoryMap.entries()).map(([subCategoryId, data]) => ({
        subCategoryId,
        subCategoryName: data.subCategoryName,
        categoryName: data.categoryName,
        sixMonthAverage: Math.round(data.total / data.months.size),
        monthsWithData: data.months.size,
    }));

    // Sort by category name, then subcategory name
    result.sort((a, b) => {
        if (a.categoryName !== b.categoryName) {
            return a.categoryName.localeCompare(b.categoryName);
        }
        return a.subCategoryName.localeCompare(b.subCategoryName);
    });

    return result;
}

export async function createBulkBudgets(budgets: { subCategoryId: string; month: number; year: number; amount: number }[]) {
    const session = await auth();
    if (!session?.user?.id) {
        throw new Error('Unauthorized');
    }
    const userId = session.user.id;

    // Validate inputs
    if (!budgets || budgets.length === 0) {
        throw new Error('No budgets provided');
    }

    // Filter out invalid entries
    const validBudgets = budgets.filter(b => b.amount > 0);

    if (validBudgets.length === 0) {
        throw new Error('No valid budgets to create');
    }

    // Check for existing budgets and prepare data
    const budgetData = await Promise.all(
        validBudgets.map(async (budget) => {
            // Check if budget already exists
            const existing = await prisma.budget.findFirst({
                where: {
                    userId,
                    subCategoryId: budget.subCategoryId,
                    month: budget.month,
                    year: budget.year,
                },
            });

            return {
                budget,
                existing,
            };
        })
    );

    // Create or update budgets
    const results = await Promise.all(
        budgetData.map(async ({ budget, existing }) => {
            if (existing) {
                // Update existing budget
                return await prisma.budget.update({
                    where: { id: existing.id },
                    data: { amount: budget.amount },
                });
            } else {
                // Create new budget
                return await prisma.budget.create({
                    data: {
                        userId,
                        subCategoryId: budget.subCategoryId,
                        month: budget.month,
                        year: budget.year,
                        amount: budget.amount,
                    },
                });
            }
        })
    );

    revalidatePath('/budgets');
    revalidatePath('/budgets');
    revalidatePath('/');

    return {
        created: results.filter((_: any, i: any) => !budgetData[i].existing).length,
        updated: results.filter((_: any, i: any) => budgetData[i].existing).length,
        total: results.length,
    };
}

export async function getTopExpensesBySubCategory(timeframe: string = 'month') {
    const session = await auth();
    if (!session?.user?.id) {
        return [];
    }
    const userId = session.user.id;

    // Calculate date range based on timeframe
    const now = new Date();
    let startDate: Date;

    switch (timeframe) {
        case 'week':
            // Last 7 days
            startDate = new Date(now);
            startDate.setDate(now.getDate() - 7);
            break;
        case 'month':
            // Current month (1st to today)
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            break;
        case 'month30':
            // Last 30 days
            startDate = new Date(now);
            startDate.setDate(now.getDate() - 30);
            break;
        case 'quarter':
            // Last 3 months (90 days)
            startDate = new Date(now);
            startDate.setDate(now.getDate() - 90);
            break;
        default:
            // Default to current month
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    // Fetch expenses within the date range
    const expenses = await prisma.expense.findMany({
        where: {
            userId,
            date: {
                gte: startDate,
                lte: now,
            },
            subCategoryId: {
                not: null,
            },
        },
        include: {
            subCategory: {
                include: {
                    category: true,
                },
            },
        },
    });

    // Group by sub-category and sum amounts
    const subCategoryMap = new Map<string, {
        subCategoryName: string;
        categoryName: string;
        amount: number;
        color: string;
    }>();

    // Color palette for categories
    const colorPalette = [
        '#ff3366', '#3366ff', '#33cc99', '#ffaa33', '#cc66ff',
        '#ff6666', '#66ccff', '#99cc33', '#ff9966', '#9966cc'
    ];

    expenses.forEach(expense => {
        if (!expense.subCategoryId || !expense.subCategory) return;

        if (!subCategoryMap.has(expense.subCategoryId)) {
            // Assign color based on category (consistent coloring)
            const categoryIndex = expense.subCategory.category.id.charCodeAt(0) % colorPalette.length;

            subCategoryMap.set(expense.subCategoryId, {
                subCategoryName: expense.subCategory.name,
                categoryName: expense.subCategory.category.name,
                amount: 0,
                color: colorPalette[categoryIndex],
            });
        }

        const data = subCategoryMap.get(expense.subCategoryId)!;
        data.amount += expense.amount;
    });

    // Convert to array, sort by amount descending, and take top 5
    const result = Array.from(subCategoryMap.values())
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 5);

    return result;
}
