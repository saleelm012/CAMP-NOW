import { useState, useEffect, useCallback } from "react";

import {
    getCategories,
    addCategory,
    editCategory,
    deleteCategory
} from "../services/categoryService";

import { useNotification } from "../../../context/NotificationContext";

const useCategories = () => {

    const { showNotification } = useNotification();

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 0,
        totalCategories: 0,
        limit: 10
    });

    const [refreshKey, setRefreshKey] = useState(0);

    // Fetch categories
    useEffect(() => {

        let ignore = false;

        const fetchCategories = async () => {
            try {

                setLoading(true);
                setError("");

                const data = await getCategories({
                    page,
                    limit: 10,
                    search
                });

                if (ignore) return;

                if (
                    page > 1 &&
                    page > data.pagination.totalPages
                ) {
                    setPage(
                        Math.max(1, data.pagination.totalPages)
                    );
                    return;
                }

                setCategories(data.categories);
                setPagination(data.pagination);

            } catch (error) {

                if (ignore) return;

                setError(
                    error.response?.data?.message ||
                    "Failed to fetch categories"
                );

            } finally {

                if (!ignore) {
                    setLoading(false);
                }
            }
        };

        fetchCategories();

        return () => {
            ignore = true;
        };

    }, [page, search, refreshKey]);


    // Refresh categories
    const refreshCategories = useCallback(() => {
        setRefreshKey(prev => prev + 1);
    }, []);


    // Search categories
    const handleSearch = (value) => {
        setSearch(value);
        setPage(1);
    };


    // Clear search
    const clearSearch = () => {
        setSearch("");
        setPage(1);
    };


    // Add or edit category
    const saveCategory = async (data, id = null) => {

        if (actionLoading) return false;

        try {

            setActionLoading(true);

            if (id) {

                await editCategory(id, data);

                showNotification(
                    "Category updated successfully",
                    "success"
                );

            } else {

                await addCategory(data);

                showNotification(
                    "Category created successfully",
                    "success"
                );

                setPage(1);
                setSearch("");
            }

            refreshCategories();

            return true;

        } catch (error) {

            showNotification(
                error.response?.data?.message ||
                "Failed to save category",
                "error"
            );

            return false;

        } finally {

            setActionLoading(false);
        }
    };


    // Soft delete category
    const removeCategory = async (id) => {

        if (actionLoading) return false;

        try {

            setActionLoading(true);

            await deleteCategory(id);

            showNotification(
                "Category deleted successfully",
                "success"
            );

            refreshCategories();

            return true;

        } catch (error) {

            showNotification(
                error.response?.data?.message ||
                "Failed to delete category",
                "error"
            );

            return false;

        } finally {

            setActionLoading(false);
        }
    };


    return {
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
    };
};

export default useCategories;