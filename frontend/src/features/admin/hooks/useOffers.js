import { useState, useEffect, useRef } from "react";

import {
    getOffers,
    addOffer,
    editOffer,
    updateOfferStatus,
    deleteOffer
} from "../services/offerService";

import { useNotification } from "../../../context/NotificationContext";


const LIMIT = 10;

const initialPagination = {
    currentPage: 1,
    totalPages: 0,
    totalOffers: 0,
    limit: LIMIT
};


const useOffers = () => {

    const { showNotification } = useNotification();

    const [offers, setOffers] = useState([]);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    const [pagination, setPagination] = useState(
        initialPagination
    );

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [actionLoading, setActionLoading] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    const actionRef = useRef(false);


    // Fetch offers

    useEffect(() => {

        let ignore = false;

        const fetchOffers = async () => {

            setLoading(true);
            setError("");

            try {

                const data = await getOffers({
                    page,
                    limit: LIMIT,
                    search: search.trim()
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

                setOffers(data.offers);
                setPagination(data.pagination);

            } catch (error) {

                if (ignore) return;

                setOffers([]);
                setPagination(initialPagination);

                setError(
                    error.response?.data?.message ||
                    "Failed to load offers"
                );

            } finally {

                if (!ignore) {
                    setLoading(false);
                }
            }
        };

        fetchOffers();

        return () => {
            ignore = true;
        };

    }, [page, search, refreshKey]);


    // Refresh offers

    const refreshOffers = () => {
        setLoading(true);
        setRefreshKey(previous => previous + 1);
    };


    // Search offers

    const handleSearchChange = (value) => {

        if (actionRef.current || value === search) return;

        setLoading(true);
        setSearch(value);
        setPage(1);
    };


    // Clear search

    const clearSearch = () => {
        handleSearchChange("");
    };


    // Pagination

    const handlePageChange = (newPage) => {

        if (actionRef.current || loading) return;

        if (
            !Number.isInteger(newPage) ||
            newPage < 1 ||
            newPage > pagination.totalPages ||
            newPage === page
        ) {
            return;
        }

        setLoading(true);
        setPage(newPage);
    };


    // Common mutation handler

    const executeAction = async (
        action,
        successMessage
    ) => {

        if (actionRef.current) return false;

        actionRef.current = true;
        setActionLoading(true);

        try {

            const data = await action();

            showNotification(
                data.message || successMessage,
                "success"
            );

            refreshOffers();

            return true;

        } catch (error) {

            const message =
                error.response?.data?.message ||
                "Something went wrong. Please try again.";

            showNotification(message, "error");

            if (error.response?.status === 409) {
                refreshOffers();
            }

            return false;

        } finally {

            actionRef.current = false;
            setActionLoading(false);
        }
    };


    // Create offer

    const createOffer = async (offerData) => {

        return executeAction(
            () => addOffer(offerData),
            "Offer created successfully"
        );
    };


    // Edit offer

    const saveOffer = async (id, offerData) => {

        return executeAction(
            () => editOffer(id, offerData),
            "Offer updated successfully"
        );
    };


    // Activate or deactivate offer

    const changeOfferStatus = async (
        id,
        isActive,
        version
    ) => {

        return executeAction(
            () => updateOfferStatus(
                id,
                isActive,
                version
            ),
            isActive
                ? "Offer activated successfully"
                : "Offer deactivated successfully"
        );
    };


    // Soft delete offer

    const removeOffer = async (id, version) => {

        return executeAction(
            () => deleteOffer(id, version),
            "Offer deleted successfully"
        );
    };


    return {

        offers,
        search,
        page,
        pagination,

        loading,
        error,
        actionLoading,

        handleSearchChange,
        clearSearch,
        handlePageChange,
        refreshOffers,

        createOffer,
        saveOffer,
        changeOfferStatus,
        removeOffer
    };
};

export default useOffers;