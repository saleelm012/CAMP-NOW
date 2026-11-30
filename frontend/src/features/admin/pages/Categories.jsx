import { useState } from "react";

import {
    Plus,
    Search,
    X,
    ChevronLeft,
    ChevronRight,
    RefreshCw,
    Layers,
    AlertTriangle
} from "lucide-react";

import useCategories from "../hooks/useCategories";
import CategoryTable from "../components/CategoryTable";
import CategoryFormModal from "../components/CategoryFormModal";
import DeleteCategoryModal from "../components/DeleteCategoryModal";

const Categories = () => {

    const {
        categories,
        loading,
        actionLoading,
        error,
        search,
        page,
        pagination,
        setPage,
        handleSearch,
        clearSearch,
        refreshCategories,
        saveCategory,
        removeCategory
    } = useCategories();

    const [formOpen, setFormOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);

    // Open add category modal
    const handleAdd = () => {
        setSelectedCategory(null);
        setFormOpen(true);
    };

    // Open edit category modal
    const handleEdit = (category) => {
        setSelectedCategory(category);
        setFormOpen(true);
    };

    // Close form modal
    const closeForm = () => {
        setFormOpen(false);
        setSelectedCategory(null);
    };

    const firstItem = pagination.totalCategories === 0
        ? 0
        : (pagination.currentPage - 1) * pagination.limit + 1;

    const lastItem = Math.min(
        pagination.currentPage * pagination.limit,
        pagination.totalCategories
    );

    return (
        <div className="space-y-6 sm:space-y-8">

            {/* Page Header Banner */}
            <div className="relative overflow-hidden rounded-2xl bg-neutral-900/90 border border-neutral-800/90 p-6 sm:p-8 shadow-xl">
                <div className="absolute top-0 right-0 -mt-10 -mr-10 w-72 h-72 bg-[#8B1D2C]/15 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#8B1D2C]/20 text-[#E5A8B0] border border-[#8B1D2C]/30 mb-3">
                            <Layers size={14} />
                            <span>Catalog Management</span>
                        </div>

                        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
                            Product <span className="text-[#8B1D2C]">Categories</span>
                        </h1>

                        <p className="text-neutral-400 text-sm sm:text-base leading-relaxed">
                            Organize and structure your store catalog with custom product categories.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-3 bg-neutral-950/70 border border-neutral-800/90 px-4 py-3 rounded-xl shadow-inner">
                            <div className="w-10 h-10 rounded-lg bg-[#8B1D2C]/20 border border-[#8B1D2C]/30 flex items-center justify-center text-[#E5A8B0]">
                                <Layers size={20} />
                            </div>
                            <div>
                                <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">Total Categories</p>
                                <p className="text-lg font-extrabold text-white">{pagination.totalCategories}</p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleAdd}
                            disabled={actionLoading}
                            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-white bg-[#8B1D2C] hover:bg-[#A32335] active:scale-[0.98] shadow-lg shadow-[#8B1D2C]/30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                        >
                            <Plus size={18} strokeWidth={2.5} />
                            <span>Add Category</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Content Card */}
            <div className="bg-neutral-900/90 border border-neutral-800/90 rounded-2xl shadow-sm overflow-hidden">

                {/* Search & Stats Bar */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 sm:p-5 border-b border-neutral-800/80">
                    <div className="relative flex-1 max-w-md">
                        <Search
                            size={18}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 pointer-events-none"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => handleSearch(e.target.value)}
                            placeholder="Search categories by name..."
                            aria-label="Search categories"
                            maxLength={100}
                            className="w-full bg-neutral-950/70 border border-neutral-800 rounded-xl pl-10 pr-10 py-2.5 text-sm text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-[#8B1D2C] focus:ring-1 focus:ring-[#8B1D2C] transition-colors"
                        />

                        {search && (
                            <button
                                type="button"
                                onClick={clearSearch}
                                aria-label="Clear search"
                                title="Clear search"
                                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white transition-colors cursor-pointer"
                            >
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto">
                        <span className="text-xs font-semibold text-neutral-400 bg-neutral-950/60 border border-neutral-800/80 px-3 py-1.5 rounded-lg">
                            {pagination.totalCategories} {pagination.totalCategories === 1 ? "category" : "categories"} found
                        </span>
                    </div>
                </div>

                {/* Error Banner or Category Table */}
                {error ? (
                    <div className="p-10 sm:p-14 text-center flex flex-col items-center justify-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-red-950/60 border border-red-800/60 flex items-center justify-center text-red-400 shadow-inner">
                            <AlertTriangle size={24} />
                        </div>

                        <p className="text-sm font-medium text-red-400 max-w-md">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={refreshCategories}
                            className="inline-flex items-center gap-2 px-4 py-2 mt-2 bg-neutral-950/80 hover:bg-neutral-800 border border-neutral-800 rounded-xl text-xs sm:text-sm font-semibold text-neutral-200 transition-colors cursor-pointer"
                        >
                            <RefreshCw size={15} />
                            <span>Try Again</span>
                        </button>
                    </div>
                ) : (
                    <CategoryTable
                        categories={categories}
                        loading={loading}
                        actionLoading={actionLoading}
                        onEdit={handleEdit}
                        onDelete={setDeleteTarget}
                    />
                )}

                {/* Pagination */}
                {!loading && !error && pagination.totalCategories > 0 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-neutral-800/80 bg-neutral-950/40">
                        <p className="text-xs sm:text-sm text-neutral-400 font-medium">
                            Showing <span className="font-semibold text-white">{firstItem}</span>–<span className="font-semibold text-white">{lastItem}</span> of{" "}
                            <span className="font-semibold text-white">{pagination.totalCategories}</span> categories
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setPage(prev => prev - 1)}
                                disabled={page <= 1 || actionLoading}
                                aria-label="Previous page"
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-neutral-800 bg-neutral-950/70 text-neutral-300 hover:text-white hover:bg-neutral-800/80 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                            >
                                <ChevronLeft size={16} />
                                <span>Previous</span>
                            </button>

                            <span className="px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-400 bg-neutral-950/50 rounded-lg border border-neutral-800/60">
                                Page <span className="font-semibold text-white">{page}</span> of{" "}
                                <span className="font-semibold text-white">{pagination.totalPages || 1}</span>
                            </span>

                            <button
                                type="button"
                                onClick={() => setPage(prev => prev + 1)}
                                disabled={
                                    page >= pagination.totalPages ||
                                    actionLoading
                                }
                                aria-label="Next page"
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-neutral-800 bg-neutral-950/70 text-neutral-300 hover:text-white hover:bg-neutral-800/80 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                            >
                                <span>Next</span>
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                )}

            </div>

            {/* Add / Edit modal */}
            {formOpen && (
                <CategoryFormModal
                    category={selectedCategory}
                    actionLoading={actionLoading}
                    onClose={closeForm}
                    onSave={saveCategory}
                />
            )}

            {/* Delete confirmation modal */}
            {deleteTarget && (
                <DeleteCategoryModal
                    category={deleteTarget}
                    actionLoading={actionLoading}
                    onClose={() => setDeleteTarget(null)}
                    onConfirm={removeCategory}
                />
            )}

        </div>
    );
};

export default Categories;
