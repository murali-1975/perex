// Expense-related type definitions

export interface ExpenseCreateDTO {
    amount: number;
    details: string;
    date: string;
    categoryId: string;
    subCategoryId?: string | null;
    modeId: string;
    remarks?: string | null;
}

export interface ExpenseUpdateDTO extends Partial<ExpenseCreateDTO> {
    id: string;
}

export interface ExpenseWithRelations {
    id: string;
    amount: number;
    details: string;
    date: Date;
    remarks: string | null;
    category: {
        id: string;
        name: string;
    };
    subCategory: {
        id: string;
        name: string;
    } | null;
    mode: {
        id: string;
        name: string;
    };
}

export interface TopExpenseBySubCategory {
    subCategoryName: string;
    categoryName: string;
    amount: number;
    color: string;
}

export interface ExpenseFilters {
    categoryId?: string;
    subCategoryId?: string;
    modeId?: string;
    startDate?: Date;
    endDate?: Date;
    minAmount?: number;
    maxAmount?: number;
}
