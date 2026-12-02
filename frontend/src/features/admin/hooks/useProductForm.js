import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

import { getCategories } from "../services/categoryService";

import {
  addProduct,
  editProduct,
  getProductById,
} from "../services/productService";

import { useNotification } from "../../../context/NotificationContext";
import { validateProduct } from "../utils/productValidation";
import { buildProductFormData } from "../utils/productFormData";

function createEmptyVariant() {
  return {
    id: crypto.randomUUID(),
    color: "",
    colorCode: "",
    size: "",
    stock: "",
    images: [],
  };
}

function createInitialValues() {
  return {
    name: "",
    description: "",
    category: "",
    price: "",
    images: [],
    variants: [createEmptyVariant()],
    highlights: [],
    isPublished: false,
    __v: null,
  };
}

function normalizeProduct(product) {
  return {
    name: product.name || "",
    description: product.description || "",
    category: product.category?._id || product.category || "",
    price: String(product.price ?? ""),
    images: product.images || [],

    variants: (product.variants || []).map((variant) => ({
      ...variant,
      id: variant._id || crypto.randomUUID(),
      originalColor: variant.color,
      originalSize: variant.size,
      colorCode: variant.colorCode || "",
      stock: String(variant.stock ?? ""),
      images: variant.images || [],
    })),

    highlights: product.highlights || [],
    isPublished: Boolean(product.isPublished),
    __v: product.__v,
  };
}

async function fetchActiveCategories() {
  let page = 1;
  let totalPages = 1;

  const allCategories = [];

  do {
    const data = await getCategories({
      page,
      limit: 100,
      search: "",
    });

    allCategories.push(
      ...data.categories.filter(
        (category) =>
          category.isActive && !category.isDeleted
      )
    );

    totalPages = data.pagination.totalPages;
    page++;
  } while (page <= totalPages);

  return allCategories;
}

function useProductForm(productId = null) {
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  const isEditing = Boolean(productId);

  const [values, setValues] = useState(createInitialValues);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const submittingRef = useRef(false);

  // Load categories and existing product
  useEffect(() => {
    let ignore = false;

    const loadFormData = async () => {
      setLoading(true);
      setLoadError("");
      setSubmitError("");
      setErrors({});

      try {
        const [categoryList, productData] =
          await Promise.all([
            fetchActiveCategories(),

            isEditing
              ? getProductById(productId)
              : Promise.resolve(null),
          ]);

        if (ignore) return;

        setCategories(categoryList);

        if (isEditing) {
          setValues(
            normalizeProduct(productData.product)
          );
        } else {
          setValues(createInitialValues());
        }
      } catch (error) {
        if (ignore) return;

        setLoadError(
          error.response?.data?.message ||
            "Failed to load product form."
        );
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadFormData();

    return () => {
      ignore = true;
    };
  }, [productId, isEditing, reloadKey]);

  // Update individual form fields
  const handleChange = (field, value) => {
    if (submittingRef.current) return;

    setValues((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => {
      const updatedErrors = { ...previous };

      Object.keys(updatedErrors).forEach((key) => {
        if (
          key === field ||
          key.startsWith(`${field}.`)
        ) {
          delete updatedErrors[key];
        }
      });

      return updatedErrors;
    });

    setSubmitError("");
  };

  // Reload form data
  const reloadForm = () => {
    if (submittingRef.current) return;

    setReloadKey((previous) => previous + 1);
  };

  // Navigate back to products
  const handleCancel = () => {
    if (submittingRef.current) return;

    navigate("/admin/products");
  };

  // Submit product form
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      submittingRef.current ||
      loading ||
      loadError
    ) {
      return;
    }

    setSubmitError("");

    // Frontend validation
    const validation = validateProduct(values);

    const validationErrors = {
      ...validation.errors,
    };

    // Check selected category availability
    if (
      values.category &&
      !categories.some(
        (category) => category._id === values.category
      )
    ) {
      validationErrors.category =
        "Please select an active category.";
    }

    // Check product version when editing
    if (
      isEditing &&
      (
        !Number.isSafeInteger(values.__v) ||
        values.__v < 0
      )
    ) {
      setSubmitError(
        "Invalid product version. Please reload the form."
      );

      return;
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);

      showNotification(
        "Please correct the highlighted fields.",
        "error"
      );

      return;
    }

    submittingRef.current = true;

    setSubmitting(true);
    setErrors({});

    try {
      const formData = buildProductFormData(
        values,
        isEditing
      );

      const response = isEditing
        ? await editProduct(productId, formData)
        : await addProduct(formData);

      showNotification(
        response.message ||
          (
            isEditing
              ? "Product updated successfully."
              : "Product added successfully."
          ),
        "success"
      );

      navigate("/admin/products", {
        replace: true,
      });
    } catch (error) {
      const status = error.response?.status;

      const responseData = error.response?.data;

      if (status === 409) {
        const message =
          responseData?.message ||
          "Product has changed. Please reload before editing.";

        setSubmitError(message);

        showNotification(message, "error");

        return;
      }

      if (
        responseData?.errors &&
        typeof responseData.errors === "object" &&
        !Array.isArray(responseData.errors)
      ) {
        setErrors(responseData.errors);
      }

      const message =
        responseData?.message ||
        "Failed to save product. Please try again.";

      setSubmitError(message);

      showNotification(message, "error");
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return {
    values,
    categories,
    errors,
    loading,
    submitting,
    loadError,
    submitError,
    isEditing,
    handleChange,
    handleSubmit,
    handleCancel,
    reloadForm,
  };
}

export default useProductForm;