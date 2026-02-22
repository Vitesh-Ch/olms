export interface categoryName {
    id: string;
    categoryId: string;
    name: string;
}

export interface FertilizersCategoryAndGrade {
    id: string;
    name: string;
    FertilizersSubcategories: categoryName[];
    section: string;
}