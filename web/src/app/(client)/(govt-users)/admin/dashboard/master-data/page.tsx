'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Trash2, Plus, Search, Filter, ConstructionIcon } from 'lucide-react';
import { FertilizersGradeType } from '@prisma/client';
import {
    findAllFertilizersCategories,
    createFertilizersSubcategory,
    findAllFertilizersSubcategories,
    deleteFertilizersSubcategory,
    createFertilizersGrade,
    findAllFertilizersGrades,
    updateFertilizersGrade,
    deleteFertilizersGrade,
    getGradesBySubCategoryId,
    getSubCategoriesByCategoryIdForMasterAdmin,
    getCategoryHierarchyWithCounts,
} from '@/actions/fertilizers/products/fertilizersProducts';
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';
import { useApiErrorHandler } from '@/components/utils/error-handles';
interface FertilizersCategory {
    id: string;
    name: string;
    section: string;
    FertilizersSubcategories: FertilizersSubcategory[];
}

interface FertilizersSubcategory {
    id: string;
    name: string;
    categoryId: string;
    grades: FertilizersGrade[];
    category?: FertilizersCategory;
}

interface FertilizersGrade {
    id: string;
    name: string;
    type: FertilizersGradeType;
    subcategoryId: string;
    subcategory?: FertilizersSubcategory;
}

export default function MasterDataComponent() {
    const [selectedCategory, setSelectedCategory] = useState<FertilizersCategory | null>(null);
    const [selectedSubcategory, setSelectedSubcategory] = useState<FertilizersSubcategory | null>(null);
    const [categories, setCategories] = useState<any[]>([]);
    const [subcategories, setSubcategories] = useState<any[]>([]);
    const [currentSubcategories, setCurrentSubcategories] = useState<any[]>([]);
    const [currentGrades, setCurrentGrades] = useState<any[]>([]);
    const [masterData, setMasterData] = useState<any[]>([]);
    const [grades, setGrades] = useState<any[]>([]);
    const [filter, setFilter] = useState<'all' | FertilizersGradeType>('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [newSubcategoryName, setNewSubcategoryName] = useState('');
    const [newGradeName, setNewGradeName] = useState('');
    const [newGradeType, setNewGradeType] = useState<FertilizersGradeType>(FertilizersGradeType.NON_NBS);
    const [modalOpen, setModalOpen] = useState(false);
    const [modalType, setModalType] = useState<'categories' | 'subcategories' | 'grades' | 'nbs' | 'non-nbs' | null>(null);
    const [modalSearchTerm, setModalSearchTerm] = useState('');
    const [modalCategoryFilter, setModalCategoryFilter] = useState('All Categories');
    const [open, setOpen] = useState(false);
    const [deleteType, setDeleteType] = useState<'subcategory' | 'grade' | null>(null);
    const [itemToDelete, setItemToDelete] = useState<string | null>(null);
    const handleApiError = useApiErrorHandler();
    const confirmDelete = (id: string, type: 'subcategory' | 'grade') => {
        setItemToDelete(id);
        setDeleteType(type);
        setOpen(true);
    };

    const handleDelete = async () => {
        if (!itemToDelete || !deleteType) return;

        try {
            if (deleteType === 'subcategory') {
                await removeSubcategory(itemToDelete);
                setSubcategories((prev) => prev.filter((s) => s.id !== itemToDelete));
                if (selectedSubcategory?.id === itemToDelete) {
                    setSelectedSubcategory(null);
                    setGrades([]);
                }
            } else if (deleteType === 'grade') {
                await removeGrade(itemToDelete);
                setGrades((prev) => prev.filter((g) => g.id !== itemToDelete));
            }
        } catch (err) {
            console.error('Error deleting:', err);
        }

        setOpen(false);
        setItemToDelete(null);
        setDeleteType(null);
    };

    // Fetch all data on mount
    useEffect(() => {
        (async () => {
            try {
                const [fetchedCategories, fetchedSubcategories, fetchedGrades, fetchedMasterData] = await Promise.all([
                    findAllFertilizersCategories(),
                    findAllFertilizersSubcategories(),
                    findAllFertilizersGrades(),
                    getCategoryHierarchyWithCounts(),
                ]);
                setCategories(fetchedCategories || []);
                setSubcategories(fetchedSubcategories);
                setGrades(fetchedGrades);
                setMasterData(fetchedMasterData);
                console.log(fetchedCategories, 'fetchedCategories');
            } catch (err) {
                console.error('Error fetching data:', err);
            }
        })();
    }, []);

    // Fetch subcategories when selectedCategory changes
    useEffect(() => {
        const fetchSubcategories = async () => {
            try {
                if (selectedCategory?.name !== 'ImportedProducts') {
                    const fetchedSubcategories = await getSubCategoriesByCategoryIdForMasterAdmin(selectedCategory?.id ?? '');
                    console.log('fetchedSubcategories', fetchedSubcategories);
                    setCurrentSubcategories(fetchedSubcategories);
                    setSelectedSubcategory(null);
                } else if (selectedCategory?.name === 'ImportedProducts') {
                    const result = await findAllFertilizersSubcategories();
                    console.log('ImportedProducts subcategories', result);
                    setCurrentSubcategories(result);
                    setSelectedSubcategory(null);
                } else {
                    setCurrentSubcategories([]);
                    setSelectedSubcategory(null);
                }
            } catch (err) {
                console.error('Error fetching subcategories:', err);
                setCurrentSubcategories([]);
                setSelectedSubcategory(null);
            }
        };

        if (selectedCategory) {
            fetchSubcategories();
        } else {
            setCurrentSubcategories([]);
            setSelectedSubcategory(null);
        }
    }, [selectedCategory]);

    useEffect(() => {
        if (selectedSubcategory) {
            fetchGrades();
        } else {
            setCurrentGrades([]); // Clear grades when no subcategory is selected
        }
    }, [selectedSubcategory]);
    const fetchGrades = async () => {
        try {
            const fetchedGrades = await getGradesBySubCategoryId(selectedSubcategory?.id ?? '');
            setCurrentGrades(fetchedGrades || []);
        } catch (err) {
            console.error('Error fetching grades:', err);
            setCurrentGrades([]);
        }
    };
    const addSubcategory = async () => {
        if (!newSubcategoryName.trim() || !selectedCategory) return;
        try {
            const newSubcategory = await createFertilizersSubcategory({
                categoryId: selectedCategory.id,
                name: newSubcategoryName,
            });
            setSubcategories((prev) => [...prev, newSubcategory]);
            setCurrentSubcategories((prev) => [...prev, newSubcategory]);
            setNewSubcategoryName('');
        } catch (err) {
            console.error('Error adding subcategory:', err);
        }
    };

    const removeSubcategory = async (subcategoryId: string) => {
        try {
            await deleteFertilizersSubcategory(subcategoryId);
            setSubcategories((prev) => prev.filter((sub) => sub.id !== subcategoryId));
            setCurrentSubcategories((prev) => prev.filter((sub) => sub.id !== subcategoryId));
            if (selectedSubcategory?.id === subcategoryId) {
                setSelectedSubcategory(null);
            }
        } catch (err) {
            console.error('Error removing subcategory:', err);
        }
    };

    const addGrade = async () => {
        if (!newGradeName.trim() || !selectedSubcategory) return;
        try {
            const newGrade = await createFertilizersGrade({
                subcategoryId: selectedSubcategory.id,
                name: newGradeName,
                type: newGradeType,
            });
            setGrades((prev) => [...prev, newGrade]);
            setNewGradeName('');
            fetchGrades();
        } catch (err) {
            handleApiError(err);
            // console.error('Error adding grade:', err);
        }
    };

    const removeGrade = async (gradeId: string) => {
        try {
            await deleteFertilizersGrade(gradeId);
            setGrades((prev) => prev.filter((grade) => grade.id !== gradeId));
            fetchGrades();
        } catch (err) {
            console.error('Error removing grade:', err);
        }
    };

    const updateGradeType = async (gradeId: string, newType: FertilizersGradeType) => {
        try {
            const updatedGrade = await updateFertilizersGrade(gradeId, { type: newType });
            setGrades((prev) => prev.map((grade) => (grade.id === gradeId ? updatedGrade : grade)));
            fetchGrades();
        } catch (err) {
            console.error('Error updating grade type:', err);
        }
    };

    const handleSummaryCardClick = (type: 'categories' | 'subcategories' | 'grades' | 'nbs' | 'non-nbs') => {
        setModalType(type);
        setModalOpen(true);
        setModalSearchTerm('');
        setModalCategoryFilter('All Categories');
    };

    const getModalData = () => {
        switch (modalType) {
            case 'categories':
                return masterData.map((cat) => ({
                    id: cat.id,
                    name: cat.name,
                    count: cat.subcategoryCount,
                    gradeCount: cat.totalGradesCount,
                    type: 'category',
                }));

            case 'subcategories':
                return masterData.flatMap((cat) =>
                    cat.subcategories.map((sub: any) => ({
                        id: sub.id,
                        name: sub.name,
                        category: cat.name,
                        count: sub.gradeCount,
                    }))
                );

            case 'grades':
                return masterData.flatMap((cat) =>
                    cat.subcategories.flatMap((sub: any) =>
                        sub.grades.map((grade: any) => ({
                            id: grade.id,
                            name: grade.name,
                            type: grade.type,
                            category: cat.name,
                            subcategory: sub.name,
                        }))
                    )
                );

            case 'nbs':
                return masterData.flatMap((cat) =>
                    cat.subcategories.flatMap((sub: any) =>
                        sub.grades
                            .filter((grade: any) => grade && grade.type === FertilizersGradeType.NBS)
                            .map((grade: any) => ({
                                id: grade.id,
                                name: grade.name,
                                type: grade.type,
                                category: cat.name,
                                subcategory: sub.name,
                            }))
                    )
                );

            case 'non-nbs':
                return masterData.flatMap((cat) =>
                    cat.subcategories.flatMap((sub: any) =>
                        sub.grades
                            .filter((grade: any) => grade && grade.type === FertilizersGradeType.NON_NBS)
                            .map((grade: any) => ({
                                id: grade.id,
                                name: grade.name,
                                type: grade.type,
                                category: cat.name,
                                subcategory: sub.name,
                            }))
                    )
                );

            default:
                return [];
        }
    };

    const getFilteredModalData = () => {
        let data = getModalData();

        if (modalSearchTerm) {
            data = data.filter(
                (item: any) =>
                    (item.name?.toLowerCase() || '').includes(modalSearchTerm.toLowerCase()) ||
                    (item.category?.toLowerCase() || '').includes(modalSearchTerm.toLowerCase()) ||
                    (item.subcategory?.toLowerCase() || '').includes(modalSearchTerm.toLowerCase())
            );
        }

        if (modalType !== 'categories' && modalCategoryFilter !== 'All Categories') {
            data = data.filter((item: any) => item.category === modalCategoryFilter);
        }

        return data;
    };

    const getModalTitle = () => {
        switch (modalType) {
            case 'categories':
                return 'All Product Types';
            case 'subcategories':
                return 'All Categories';
            case 'grades':
                return 'All Grades';
            case 'nbs':
                return 'NBS Grades';
            case 'non-nbs':
                return 'Non NBS Grades';
            default:
                return '';
        }
    };

    const getCurrentGrades = () => {
        let filteredGrades = currentGrades;
        if (filter !== 'all') {
            filteredGrades = filteredGrades.filter((grade) => grade.type === filter);
        }
        if (searchTerm) {
            console.log(searchTerm,"search Term");
            console.log(filteredGrades,"filteredGrades")
            filteredGrades = filteredGrades.filter(
                (grade) => grade && grade.label && grade.label.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        return filteredGrades;
    };
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Master Data Management</h1>
                <p className="text-gray-600">Manage fertilizer product types, categories, and grades</p>
            </div>

            {/* Product Type Selection */}
            <Card style={{ backgroundColor: 'white' }}>
                <CardHeader>
                    <CardTitle>Product Type</CardTitle>
                </CardHeader>
                <CardContent>
                    <Select
                        value={selectedCategory?.id || ''}
                        onValueChange={(value: string) => {
                            const selected = categories.find((category) => category.id === value);
                            setSelectedCategory(selected || null);
                        }}
                    >
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select product type" />
                        </SelectTrigger>
                        <SelectContent style={{ backgroundColor: 'white' }}>
                            {categories.map((category) => (
                                <SelectItem key={category.id} value={category.id}>
                                    {category.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </CardContent>
            </Card>

            {/* Summary */}
            <Card style={{ backgroundColor: 'white' }}>
                <CardHeader>
                    <CardTitle>Summary</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <Button
                            variant="ghost"
                            className="h-auto p-4 bg-gray-50 hover:bg-gray-100 border border-gray-200"
                            onClick={() => handleSummaryCardClick('subcategories')}
                        >
                            <div className="text-center w-full">
                                <div className="text-2xl font-bold text-gray-600">{subcategories.length}</div>
                                <div className="text-sm text-gray-600">Total Categories</div>
                            </div>
                        </Button>
                        <Button
                            variant="ghost"
                            className="h-auto p-4 bg-gray-50 hover:bg-gray-100 border border-gray-200"
                            onClick={() => handleSummaryCardClick('grades')}
                        >
                            <div className="text-center w-full">
                                <div className="text-2xl font-bold text-gray-600">{grades.length}</div>
                                <div className="text-sm text-gray-600">Total Grades</div>
                            </div>
                        </Button>
                        <Button
                            variant="ghost"
                            className="h-auto p-4 bg-red-50 hover:bg-red-100 border border-red-200"
                            onClick={() => handleSummaryCardClick('nbs')}
                        >
                            <div className="text-center w-full">
                                <div className="text-2xl font-bold text-red-600">
                                    {grades.filter((grade) => grade && grade.type === FertilizersGradeType.NBS).length}
                                </div>
                                <div className="text-sm text-red-600">NBS Grades</div>
                            </div>
                        </Button>
                        <Button
                            variant="ghost"
                            className="h-auto p-4 bg-green-50 hover:bg-green-100 border border-green-200"
                            onClick={() => handleSummaryCardClick('non-nbs')}
                        >
                            <div className="text-center w-full">
                                <div className="text-2xl font-bold text-green-600">
                                    {grades.filter((grade) => grade && grade.type === FertilizersGradeType.NON_NBS).length}
                                </div>
                                <div className="text-sm text-green-600">Non NBS Grades</div>
                            </div>
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Modal Dialog */}
            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
                    <DialogHeader className="flex flex-row items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Filter className="h-5 w-5" />
                            <DialogTitle>{getModalTitle()}</DialogTitle>
                        </div>
                        <Button variant="ghost" size="sm" onClick={() => setModalOpen(false)}>
                            {/* <X className="h-4 w-4" /> */}
                        </Button>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div className="flex gap-4">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <Input
                                    placeholder={
                                        modalType === 'categories' ? 'Search product types...' : 'Search categories or grades...'
                                    }
                                    value={modalSearchTerm}
                                    onChange={(e) => setModalSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                            {modalType !== 'categories' && (
                                <Select value={modalCategoryFilter} onValueChange={setModalCategoryFilter}>
                                    <SelectTrigger className="w-48">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="All Categories">All Categories</SelectItem>
                                        {categories.map((cat) => (
                                            <SelectItem key={cat.id} value={cat.name}>
                                                {cat.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4 max-h-96 overflow-y-auto p-1">
                            {getFilteredModalData().map((item: any, index: number) => (
                                <Card key={index} className="p-4">
                                    <div className="space-y-2">
                                        <div className="font-medium text-lg">{item.name}</div>
                                        {modalType === 'categories' || modalType === 'subcategories' ? (
                                            <div className="text-sm text-gray-600">
                                                {item.count === 0 ? '0 grades' : `${item.count} grades`}
                                            </div>
                                        ) : (
                                            <div className="space-y-1">
                                                <div className="text-sm text-gray-600">Product Type: {item.category}</div>
                                                <Badge
                                                    className={
                                                        item.type === FertilizersGradeType.NBS
                                                            ? 'bg-red-100 text-red-800 border-red-200'
                                                            : 'bg-green-100 text-green-800 border-green-200'
                                                    }
                                                >
                                                    {item.type}
                                                </Badge>
                                            </div>
                                        )}
                                    </div>
                                </Card>
                            ))}
                            {getFilteredModalData().length === 0 && (
                                <div className="col-span-full text-center py-8 text-gray-500">
                                    No data found matching your search criteria.
                                </div>
                            )}
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Categories Management */}
                <>
                    <Card style={{ backgroundColor: 'white' }}>
                        <CardHeader>
                            <CardTitle>Categories {selectedCategory && `- ${selectedCategory.name}`}</CardTitle>
                        </CardHeader>

                        <CardContent className="space-y-4">
                            {/* Input + Add */}
                            <div className="flex gap-2">
                                <Input
                                    placeholder="Enter new category"
                                    value={newSubcategoryName}
                                    onChange={(e) => setNewSubcategoryName(e.target.value)}
                                    disabled={!selectedCategory}
                                />
                                <Button onClick={addSubcategory} size="sm" disabled={!selectedCategory}>
                                    <Plus className="h-4 w-4" />
                                </Button>
                            </div>

                            {/* Subcategories */}
                            <div className="space-y-2">
                                {currentSubcategories.map((subcategory: any) => (
                                    <div key={subcategory.id} className="flex items-center gap-2">
                                        <Button
                                            onClick={() => setSelectedSubcategory(subcategory)}
                                            className={`
                flex-1 justify-start border rounded-lg p-3
                ${
                    selectedSubcategory?.id === subcategory.id
                        ? 'bg-white hover:bg-gray-200 text-black border-gray-300'
                        : 'bg-white hover:bg-gray-200 text-black border-gray-300'
                }
              `}
                                            variant="ghost"
                                        >
                                            {subcategory.name.replace(/_/g, ' ')}
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => confirmDelete(subcategory.id, 'subcategory')}
                                            className="group border-gray-300 text-gray-600 hover:border-red-500"
                                        >
                                            <Trash2 className="h-4 w-4 cursor-pointer text-gray-600 group-hover:text-red-500" />
                                        </Button>
                                    </div>
                                ))}

                                {/* Empty states */}
                                {currentSubcategories.length === 0 && selectedCategory && (
                                    <p className="text-gray-500 text-center py-8">No categories found for this product type.</p>
                                )}
                                {!selectedCategory && (
                                    <p className="text-gray-500 text-center py-8">Select a product type to view categories.</p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Confirmation Dialog */}
                    <ConfirmDialog
                        open={open}
                        onOpenChange={setOpen}
                        onConfirm={handleDelete}
                        onCancel={() => setOpen(false)}
                        message="Are you sure you want to delete?"
                        confirmText="Yes"
                        cancelText="No"
                    />
                </>

                {/* Grades Management */}
                <Card className="bg-white">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Grades {selectedSubcategory && `- ${selectedSubcategory.name}`}</CardTitle>

                        {/* Filter Buttons */}
                        <div className="flex gap-2">
                            {[
                                { label: 'All', value: 'all', color: 'green' },
                                { label: 'NBS', value: FertilizersGradeType.NBS, color: 'red' },
                                { label: 'Non NBS', value: FertilizersGradeType.NON_NBS, color: 'green' },
                            ].map(({ label, value, color }) => (
                                <Button
                                    key={value}
                                    variant={filter === value ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => setFilter(value)}
                                    className={
                                        filter === value
                                            ? `bg-${color}-500 hover:bg-${color}-600 text-white`
                                            : `text-${color}-500 border-${color}-500`
                                    }
                                >
                                    {label}
                                </Button>
                            ))}
                        </div>
                    </CardHeader>

                    <CardContent className="space-y-4">
                        {selectedSubcategory ? (
                            <>
                                {/* Search */}
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <Input
                                        placeholder="Search grades..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-10"
                                    />
                                </div>

                                {/* Add Grade */}
                                <div className="space-y-2 p-4 border rounded-lg bg-gray-50">
                                    <Label>Add New Grade</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            placeholder="Enter grade name"
                                            value={newGradeName}
                                            onChange={(e) => setNewGradeName(e.target.value)}
                                        />
                                        <Select
                                            value={newGradeType}
                                            onValueChange={(value: FertilizersGradeType) => setNewGradeType(value)}
                                        >
                                            <SelectTrigger className="w-32 h-10">
                                                <SelectValue placeholder="Select" />
                                            </SelectTrigger>
                                            <SelectContent className="bg-white">
                                                <SelectItem value={FertilizersGradeType.NBS}>NBS</SelectItem>
                                                <SelectItem value={FertilizersGradeType.NON_NBS}>Non NBS</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <Button
                                            onClick={addGrade}
                                            size="sm"
                                            className="bg-green-500 hover:bg-green-600 text-white"
                                        >
                                            <Plus className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>

                                {/* Grades List */}
                                <div className="space-y-2 max-h-96 overflow-y-auto">
                                    {getCurrentGrades().map((grade) => (
                                        <div key={grade.key} className="flex items-center justify-between p-3 border rounded-lg">
                                            <div className="flex items-center gap-3">
                                                <span className="font-medium">{grade.label}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Select
                                                    value={grade.type}
                                                    onValueChange={(value: FertilizersGradeType) =>
                                                        updateGradeType(grade.key, value)
                                                    }
                                                >
                                                    <SelectTrigger className="w-32 h-10">
                                                        <SelectValue placeholder="Select type" />
                                                    </SelectTrigger>
                                                    <SelectContent className="bg-white">
                                                        <SelectItem value={FertilizersGradeType.NBS}>NBS</SelectItem>
                                                        <SelectItem value={FertilizersGradeType.NON_NBS}>Non NBS</SelectItem>
                                                    </SelectContent>
                                                </Select>

                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => confirmDelete(grade.key, 'grade')}
                                                    className="group border-gray-300 text-gray-600 hover:border-red-500"
                                                >
                                                    <Trash2 className="h-4 w-4 cursor-pointer text-gray-600 group-hover:text-red-500" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}

                                    {getCurrentGrades().length === 0 && (
                                        <p className="text-gray-500 text-center py-8">No grades found for the current filter.</p>
                                    )}
                                </div>
                            </>
                        ) : (
                            <p className="text-gray-500 text-center py-8">Select a category to manage grades.</p>
                        )}
                    </CardContent>
                </Card>
                <ConfirmDialog
                    open={open}
                    onOpenChange={setOpen}
                    onConfirm={handleDelete}
                    onCancel={() => setOpen(false)}
                    message={
                        deleteType === 'subcategory'
                            ? 'Are you sure you want to delete this Category?'
                            : 'Are you sure you want to delete this Grade?'
                    }
                    confirmText="Yes, Delete"
                    cancelText="Cancel"
                />
            </div>
        </div>
    );
}
