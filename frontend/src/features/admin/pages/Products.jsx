import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Plus,
    Search,
    X,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    AlertCircle,
    Package,
    Trash2
} from "lucide-react";

import useProducts from "../hooks/useProducts";
import ProductTable from "../components/products/ProductTable";
import DeleteProductModal from "../components/products/DeleteProductModal";
import RestoreProductModal from "../components/products/RestoreProductModal";

const Products = () => {

    const navigate = useNavigate();

    const {
        products,
        loading,
        actionLoading,
        error,
        search,
        page,
        pagination,
        showDeleted,
        setPage,
        handleSearch,
        clearSearch,
        handleTabChange,
        refreshProducts,
        removeProduct,
        restoreDeletedProduct
    } = useProducts();

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [restoreTarget, setRestoreTarget] = useState(null);

    const controlsDisabled =
        actionLoading || Boolean(deleteTarget) || Boolean(restoreTarget);


    const handleAdd = () => {
        navigate("/admin/products/add");
    };


    const handleEdit = (product) => {
        navigate(`/admin/products/edit/${product._id}`);
    };


    const firstItem = pagination.totalProducts === 0
        ? 0
        : (pagination.currentPage - 1) * pagination.limit + 1;

    const lastItem = Math.min(
        pagination.currentPage * pagination.limit,
        pagination.totalProducts
    );


    return (
        <div className="space-y-6 sm:space-y-8">

            {/* Page Header Banner */}

            <div className="relative overflow-hidden rounded-2xl bg-neutral-900/90 border border-neutral-800/90 p-6 sm:p-8 shadow-xl">
                <div className="absolute top-0 right-0 -mt-10 -mr-10 w-72 h-72 bg-[#8B1D2C]/15 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">

                    <div>
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#8B1D2C]/20 text-[#E5A8B0] border border-[#8B1D2C]/30 mb-3">
                            <Package size={14} />
                            <span>Inventory Management</span>
                        </div>

                        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
                            Store <span className="text-[#8B1D2C]">Products</span>
                        </h1>

                        <p className="text-neutral-400 text-sm sm:text-base leading-relaxed">
                            Manage your store products, pricing, variants, and inventory.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-3 bg-neutral-950/70 border border-neutral-800/90 px-4 py-3 rounded-xl shadow-inner">
                            <div className="w-10 h-10 rounded-lg bg-[#8B1D2C]/20 border border-[#8B1D2C]/30 flex items-center justify-center text-[#E5A8B0]">
                                {showDeleted ? <Trash2 size={20} /> : <Package size={20} />}
                            </div>
                            <div>
                                <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                                    {showDeleted ? "Deleted Items" : "Total Products"}
                                </p>
                                <p className="text-lg font-extrabold text-white">
                                    {pagination.totalProducts}
                                </p>
                            </div>
                        </div>

                        {!showDeleted && (

                            <button
                                type="button"
                                onClick={handleAdd}
                                disabled={controlsDisabled}
                                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-white bg-[#8B1D2C] hover:bg-[#A32335] active:scale-[0.98] shadow-lg shadow-[#8B1D2C]/30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                            >
                                <Plus size={18} strokeWidth={2.5} />
                                <span>Add Product</span>
                            </button>

                        )}
                    </div>

                </div>
            </div>


            {/* Main Content Card */}

            <div className="bg-neutral-900/90 border border-neutral-800/90 rounded-2xl shadow-sm overflow-hidden">

                {/* Product Tabs */}

                <div className="flex flex-wrap items-center gap-2 px-4 sm:px-6 border-b border-neutral-800/80 bg-neutral-950/40">

                    <button
                        type="button"
                        onClick={() => handleTabChange(false)}
                        disabled={controlsDisabled}
                        aria-pressed={!showDeleted}
                        className={`inline-flex items-center gap-2 border-b-2 px-4 py-3.5 text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer ${
                            !showDeleted
                                ? "border-[#8B1D2C] text-white"
                                : "border-transparent text-neutral-400 hover:text-white"
                        }`}
                    >
                        <Package size={17} className={!showDeleted ? "text-[#E5A8B0]" : ""} />
                        <span>Products</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => handleTabChange(true)}
                        disabled={controlsDisabled}
                        aria-pressed={showDeleted}
                        className={`inline-flex items-center gap-2 border-b-2 px-4 py-3.5 text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer ${
                            showDeleted
                                ? "border-[#8B1D2C] text-white"
                                : "border-transparent text-neutral-400 hover:text-white"
                        }`}
                    >
                        <Trash2 size={17} className={showDeleted ? "text-[#E5A8B0]" : ""} />
                        <span>Deleted Products</span>
                    </button>

                </div>


                {/* Search, Refresh and Count */}

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 sm:p-5 border-b border-neutral-800/80">

                    <div className="flex items-center gap-2.5 flex-1 max-w-lg">

                        <div className="relative flex-1">

                            <Search
                                size={18}
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 pointer-events-none"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(e) => handleSearch(e.target.value)}
                                placeholder={
                                    showDeleted
                                        ? "Search deleted products..."
                                        : "Search products by name..."
                                }
                                aria-label={
                                    showDeleted
                                        ? "Search deleted products"
                                        : "Search products"
                                }
                                disabled={controlsDisabled}
                                maxLength={150}
                                className="w-full bg-neutral-950/70 border border-neutral-800 rounded-xl pl-10 pr-10 py-2.5 text-sm text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-[#8B1D2C] focus:ring-1 focus:ring-[#8B1D2C] transition-colors disabled:opacity-50"
                            />

                            {search && (
                                <button
                                    type="button"
                                    onClick={clearSearch}
                                    disabled={controlsDisabled}
                                    aria-label="Clear search"
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
                                >
                                    <X size={16} />
                                </button>
                            )}

                        </div>

                        <button
                            type="button"
                            onClick={refreshProducts}
                            disabled={loading || controlsDisabled}
                            aria-label="Refresh products"
                            title="Refresh products"
                            className="inline-flex items-center justify-center rounded-xl border border-neutral-800 bg-neutral-950/70 p-2.5 text-neutral-400 hover:text-white hover:bg-neutral-800/80 transition-colors disabled:opacity-50 cursor-pointer"
                        >
                            <RefreshCw
                                size={18}
                                className={loading ? "animate-spin text-[#E5A8B0]" : ""}
                            />
                        </button>

                    </div>

                    {/* Product Count */}

                    {!loading && !error && (
                        <div className="flex items-center gap-2 self-start sm:self-auto">
                            <span className="text-xs font-semibold text-neutral-400 bg-neutral-950/60 border border-neutral-800/80 px-3 py-1.5 rounded-lg">
                                {pagination.totalProducts}{" "}
                                {showDeleted ? "deleted products" : "products"} found
                            </span>
                        </div>
                    )}

                </div>


                {/* Error or Product Table */}

                {error ? (

                    <div className="p-10 sm:p-14 text-center flex flex-col items-center justify-center gap-3">

                        <div className="w-12 h-12 rounded-2xl bg-red-950/60 border border-red-800/60 flex items-center justify-center text-red-400 shadow-inner">
                            <AlertCircle size={24} />
                        </div>

                        <p className="text-sm font-medium text-red-400 max-w-md">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={refreshProducts}
                            disabled={controlsDisabled}
                            className="inline-flex items-center gap-2 px-4 py-2 mt-2 bg-neutral-950/80 hover:bg-neutral-800 border border-neutral-800 rounded-xl text-xs sm:text-sm font-semibold text-neutral-200 transition-colors disabled:opacity-50 cursor-pointer"
                        >
                            <RefreshCw size={15} />
                            <span>Try Again</span>
                        </button>

                    </div>

                ) : (

                    <ProductTable
                        products={products}
                        loading={loading}
                        actionLoading={controlsDisabled}
                        showDeleted={showDeleted}
                        onEdit={handleEdit}
                        onDelete={setDeleteTarget}
                        onRestore={setRestoreTarget}
                    />

                )}


                {/* Pagination */}

                {!loading &&
                    !error &&
                    pagination.totalProducts > 0 && (

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-neutral-800/80 bg-neutral-950/40">

                        <p className="text-xs sm:text-sm text-neutral-400 font-medium">
                            Showing <span className="font-semibold text-white">{firstItem}</span>–<span className="font-semibold text-white">{lastItem}</span> of{" "}
                            <span className="font-semibold text-white">{pagination.totalProducts}</span>{" "}
                            {showDeleted ? "deleted products" : "products"}
                        </p>

                        <div className="flex items-center gap-2">

                            <button
                                type="button"
                                onClick={() => setPage(previous => previous - 1)}
                                disabled={page <= 1 || controlsDisabled}
                                aria-label="Previous page"
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-neutral-800 bg-neutral-950/70 text-neutral-300 hover:text-white hover:bg-neutral-800/80 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                            >
                                <ChevronLeft size={16} />
                                <span>Previous</span>
                            </button>

                            <span className="px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-400 bg-neutral-950/50 rounded-lg border border-neutral-800/60">
                                Page <span className="font-semibold text-white">{pagination.currentPage}</span> of{" "}
                                <span className="font-semibold text-white">{pagination.totalPages || 1}</span>
                            </span>

                            <button
                                type="button"
                                onClick={() => setPage(previous => previous + 1)}
                                disabled={
                                    page >= pagination.totalPages ||
                                    controlsDisabled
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


            {/* Delete Confirmation */}

            {deleteTarget && (

                <DeleteProductModal
                    product={deleteTarget}
                    actionLoading={actionLoading}
                    onClose={() => setDeleteTarget(null)}
                    onConfirm={removeProduct}
                />

            )}


            {/* Restore Confirmation */}

            {restoreTarget && (

                <RestoreProductModal
                    product={restoreTarget}
                    actionLoading={actionLoading}
                    onClose={() => setRestoreTarget(null)}
                    onConfirm={restoreDeletedProduct}
                />

            )}

        </div>
    );
};

export default Products;
