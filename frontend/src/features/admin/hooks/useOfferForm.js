import { useState, useEffect, useRef } from "react";

import { getProducts } from "../services/productService";
import { getCategories } from "../services/categoryService";

import { validateOffer } from "../utils/offerValidation";

import {
  getInitialOfferValues,
  buildOfferPayload,
} from "../utils/offerFormUtils";

// Fetch all available pages

const fetchAllPages = async (fetchFunction, dataKey, params = {}) => {
  let page = 1;
  let totalPages = 1;

  const items = [];

  do {
    const data = await fetchFunction({
      ...params,
      page,
      limit: 100,
      search: "",
    });

    items.push(...data[dataKey]);

    totalPages = data.pagination.totalPages;

    page++;
  } while (page <= totalPages);

  return items;
};

const useOfferForm = ({ offer = null, onSubmit, onClose }) => {
  const isEditing = Boolean(offer);

  const [values, setValues] = useState(() => getInitialOfferValues(offer));

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [errors, setErrors] = useState({});

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const submittingRef = useRef(false);

  // Fetch products and categories

  useEffect(() => {
    let ignore = false;

    const fetchTargets = async () => {
      setLoading(true);
      setLoadError("");

      try {
        const [productData, categoryData] = await Promise.all([
          fetchAllPages(getProducts, "products", { isDeleted: false }),

          fetchAllPages(getCategories, "categories"),
        ]);

        if (ignore) return;

        setProducts(productData.filter((product) => !product.isDeleted));

        setCategories(
          categoryData.filter(
            (category) => category.isActive && !category.isDeleted,
          ),
        );
      } catch (error) {
        if (ignore) return;

        setLoadError(
          error.response?.data?.message ||
            "Failed to load products and categories",
        );
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchTargets();

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  // Retry loading targets

  const reloadTargets = () => {
    setLoading(true);
    setReloadKey((previous) => previous + 1);
  };

  // Handle form changes

  const handleChange = (field, value) => {
    if (submittingRef.current) return;

    setValues((previous) => {
      if (field === "offerType") {
        return {
          ...previous,
          offerType: value,
          productId: "",
          categoryId: "",
        };
      }

      return {
        ...previous,
        [field]: value,
      };
    });

    setErrors((previous) => {
      const updatedErrors = {
        ...previous,
      };

      delete updatedErrors[field];

      if (field === "offerType") {
        delete updatedErrors.productId;
        delete updatedErrors.categoryId;
      }

      if (field === "startDate" || field === "isActive") {
        delete updatedErrors.endDate;
      }

      return updatedErrors;
    });
  };

  // Selected product

  const selectedProduct = products.find(
    (product) => product._id === values.productId,
  );

  // Discounted price preview

  const discount = Number(values.discountPercentage);

  const discountedPrice =
    values.offerType === "product" &&
    selectedProduct &&
    Number.isFinite(discount) &&
    discount >= 1 &&
    discount <= 90
      ? Math.round(selectedProduct.price * (1 - discount / 100) * 100) / 100
      : null;

  // Form submission

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submittingRef.current || loading || loadError) {
      return;
    }

    const validationErrors = validateOffer(values);

    // Validate selected product

    if (
      values.offerType === "product" &&
      !products.some((product) => product._id === values.productId)
    ) {
      validationErrors.productId = "Please select an available product";
    }

    // Validate selected category

    if (
      values.offerType === "category" &&
      !categories.some((category) => category._id === values.categoryId)
    ) {
      validationErrors.categoryId = "Please select an active category";
    }

    // Validate version in edit mode

    if (isEditing && (!Number.isSafeInteger(values.__v) || values.__v < 0)) {
      validationErrors.form = "Invalid offer version. Please reopen the form.";
    }

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);

    try {
      const payload = buildOfferPayload(values, isEditing);

      const success = await onSubmit(payload);

      if (success) {
        onClose();
      }
    } catch {
      setErrors((previous) => ({
        ...previous,
        form: "Failed to submit offer. Please try again.",
      }));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return {
    isEditing,

    values,
    errors,

    products,
    categories,

    loading,
    loadError,
    submitting,

    selectedProduct,
    discountedPrice,

    handleChange,
    handleSubmit,
    reloadTargets,
  };
};

export default useOfferForm;
