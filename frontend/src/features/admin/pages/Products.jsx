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
        <div className="space-y-6">

            {/* Page Header */}

            <div className="flex flex-wrap items-center justify-between gap-4">

                <div>
                    <h1 className="text-2xl font-semibold text-white">
                        Products
                    </h1>

                    <p className="mt-1 text-sm text-neutral-400">
                        Manage your store products and inventory.
                    </p>
                </div>

                {!showDeleted && (

                    <button
                        type="button"
                        onClick={handleAdd}
                        disabled={controlsDisabled}
                        className="flex items-center gap-2 rounded-lg bg-[#8B1D2C] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#a52536] disabled:opacity-50"
                    >
                        <Plus size={18} />
                        Add Product
                    </button>

                )}

            </div>


            {/* Product Tabs */}

            <div className="flex flex-wrap items-center gap-2 border-b border-neutral-800">

                <button
                    type="button"
                    onClick={() => handleTabChange(false)}
                    disabled={controlsDisabled}
                    aria-pressed={!showDeleted}
                    className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition disabled:opacity-50 ${
                        !showDeleted
                            ? "border-[#8B1D2C] text-white"
                            : "border-transparent text-neutral-400 hover:text-white"
                    }`}
                >
                    <Package size={18} />
                    Products
                </button>

                <button
                    type="button"
                    onClick={() => handleTabChange(true)}
                    disabled={controlsDisabled}
                    aria-pressed={showDeleted}
                    className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition disabled:opacity-50 ${
                        showDeleted
                            ? "border-[#8B1D2C] text-white"
                            : "border-transparent text-neutral-400 hover:text-white"
                    }`}
                >
                    <Trash2 size={18} />
                    Deleted Products
                </button>

            </div>


            {/* Search and Refresh */}

            <div className="flex flex-wrap items-center gap-3">

                <div className="relative w-full max-w-md">

                    <Search
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500"
                    />

                    <input
                        type="text"
                        value={search}
                        onChange={(e) => handleSearch(e.target.value)}
                        placeholder={
                            showDeleted
                                ? "Search deleted products..."
                                : "Search products..."
                        }
                        aria-label={
                            showDeleted
                                ? "Search deleted products"
                                : "Search products"
                        }
                        disabled={controlsDisabled}
                        maxLength={150}
                        className="w-full rounded-lg border border-neutral-800 bg-neutral-900 py-3 pl-10 pr-10 text-sm text-white outline-none placeholder:text-neutral-500 focus:border-[#8B1D2C] disabled:opacity-50"
                    />

                    {search && (
                        <button
                            type="button"
                            onClick={clearSearch}
                            disabled={controlsDisabled}
                            aria-label="Clear search"
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white disabled:opacity-50"
                        >
                            <X size={18} />
                        </button>
                    )}

                </div>

                <button
                    type="button"
                    onClick={refreshProducts}
                    disabled={loading || controlsDisabled}
                    aria-label="Refresh products"
                    title="Refresh products"
                    className="rounded-lg border border-neutral-800 bg-neutral-900 p-3 text-neutral-400 hover:text-white disabled:opacity-50"
                >
                    <RefreshCw
                        size={18}
                        className={loading ? "animate-spin" : ""}
                    />
                </button>

            </div>


            {/* Product Count */}

            {!loading && !error && (
                <p className="text-sm text-neutral-400">
                    {pagination.totalProducts}{" "}
                    {showDeleted ? "deleted products" : "products"} found
                </p>
            )}


            {/* Error or Product Table */}

            {error ? (

                <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-neutral-800 bg-neutral-900 py-16">

                    <AlertCircle
                        size={32}
                        className="text-red-400"
                    />

                    <p className="text-sm text-neutral-300">
                        {error}
                    </p>

                    <button
                        type="button"
                        onClick={refreshProducts}
                        disabled={controlsDisabled}
                        className="rounded-lg bg-[#8B1D2C] px-4 py-2 text-sm text-white disabled:opacity-50"
                    >
                        Try Again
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

                <div className="flex flex-wrap items-center justify-between gap-4">

                    <p className="text-sm text-neutral-400">
                        Showing {firstItem}–{lastItem} of{" "}
                        {pagination.totalProducts}{" "}
                        {showDeleted ? "deleted products" : "products"}
                    </p>

                    <div className="flex items-center gap-2">

                        <button
                            type="button"
                            onClick={() => setPage(previous => previous - 1)}
                            disabled={page <= 1 || controlsDisabled}
                            aria-label="Previous page"
                            className="rounded-lg border border-neutral-800 bg-neutral-900 p-2 text-neutral-300 hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronLeft size={18} />
                        </button>

                        <span className="rounded-lg bg-[#8B1D2C] px-4 py-2 text-sm text-white">
                            {pagination.currentPage} / {pagination.totalPages}
                        </span>

                        <button
                            type="button"
                            onClick={() => setPage(previous => previous + 1)}
                            disabled={
                                page >= pagination.totalPages ||
                                controlsDisabled
                            }
                            aria-label="Next page"
                            className="rounded-lg border border-neutral-800 bg-neutral-900 p-2 text-neutral-300 hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronRight size={18} />
                        </button>

                    </div>

                </div>

            )}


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