// Budget-related type definitions

export interface BudgetCreateDTO {
    subCategoryId: string;
    month: number;
    year: number;
    amount: number;
}

export interface BudgetUpdateDTO {
    id: string;
    amount: number;
}

export interface BulkBudgetEntry {
    subCategoryId: string;
    month: number;
    year: number;
    amount: number;
}

export interface SubCategoryWithAverage {
    subCategoryId: string;
    subCategoryName: string;
    categoryName: string;
    sixMonthAverage: number;
    monthsWithData: number;
}

export interface BudgetSuggestion {
    subCategoryId: string;
    subCategoryName: string;
    categoryName: string;
    suggestedAmount: number;
    basedOnMonths: number;
}

export interface BudgetWithRelations {
    id: string;
    amount: number;
    month: number;
    year: number;
    subCategory: {
        id: string;
        name: string;
        category: {
            id: string;
            name: string;
        };
    };
}
