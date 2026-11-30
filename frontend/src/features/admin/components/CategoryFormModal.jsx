import { useState, useRef } from "react";
import { X, Layers, Loader2 } from "lucide-react";

const CategoryFormModal = ({
    category,
    actionLoading,
    onClose,
    onSave
}) => {

    const isEditing = Boolean(category);

    const [formData, setFormData] = useState({
        name: category?.name || "",
        description: category?.description || "",
        isActive: category?.isActive ?? true
    });

    const [errors, setErrors] = useState({});
    const submitting = useRef(false);

    // Handle input changes
    const handleChange = (e) => {

        const { name, value, type, checked } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));

        setErrors(prev => ({
            ...prev,
            [name]: ""
        }));
    };

    // Validate form
    const validateForm = () => {

        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = "Category name is required";
        } else if (formData.name.trim().length < 2) {
            newErrors.name = "Enter at least 2 characters";
        } else if (formData.name.trim().length > 100) {
            newErrors.name = "Maximum 100 characters allowed";
        }

        if (formData.description.trim().length > 500) {
            newErrors.description = "Maximum 500 characters allowed";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    // Submit form
    const handleSubmit = async (e) => {

        e.preventDefault();

        if (actionLoading || submitting.current) return;

        if (!validateForm()) return;

        submitting.current = true;

        try {

            const success = await onSave(
                {
                    name: formData.name.trim(),
                    description: formData.description.trim(),
                    isActive: formData.isActive
                },
                category?._id || null
            );

            if (success) {
                onClose();
            }

        } finally {
            submitting.current = false;
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="category-modal-title"
                className="w-full max-w-lg bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto"
            >

                {/* Header */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-neutral-800/80">

                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#8B1D2C]/20 border border-[#8B1D2C]/30 flex items-center justify-center text-[#E5A8B0]">
                            <Layers size={20} />
                        </div>
                        <div>
                            <h2
                                id="category-modal-title"
                                className="text-lg font-bold text-white tracking-tight"
                            >
                                {isEditing ? "Edit Category" : "Add Category"}
                            </h2>

                            <p className="text-xs text-neutral-400 mt-0.5">
                                {isEditing
                                    ? "Update existing category details"
                                    : "Create a new product category"}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={actionLoading}
                        aria-label="Close modal"
                        className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-800 disabled:opacity-50 transition-colors cursor-pointer"
                    >
                        <X size={18} />
                    </button>

                </div>


                <form onSubmit={handleSubmit} noValidate>

                    <fieldset
                        disabled={actionLoading}
                        className="p-6 space-y-5"
                    >

                        {/* Category name */}
                        <div>

                            <label
                                htmlFor="category-name"
                                className="block text-xs font-bold uppercase tracking-wider text-neutral-300 mb-2"
                            >
                                Category Name <span className="text-[#8B1D2C]">*</span>
                            </label>

                            <input
                                id="category-name"
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="e.g. Football Jerseys"
                                maxLength={100}
                                autoFocus
                                className={`w-full px-4 py-3 bg-neutral-950/70 border rounded-xl text-sm text-neutral-100 placeholder-neutral-500 outline-none transition-colors ${
                                    errors.name
                                        ? "border-red-500 focus:ring-1 focus:ring-red-500"
                                        : "border-neutral-800 focus:border-[#8B1D2C] focus:ring-1 focus:ring-[#8B1D2C]"
                                }`}
                            />

                            {errors.name && (
                                <p className="text-red-400 text-xs mt-1.5">
                                    {errors.name}
                                </p>
                            )}

                        </div>


                        {/* Description */}
                        <div>

                            <label
                                htmlFor="category-description"
                                className="block text-xs font-bold uppercase tracking-wider text-neutral-300 mb-2"
                            >
                                Description
                            </label>

                            <textarea
                                id="category-description"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Enter category description..."
                                rows={4}
                                maxLength={500}
                                className="w-full px-4 py-3 bg-neutral-950/70 border border-neutral-800 rounded-xl text-sm text-neutral-100 placeholder-neutral-500 outline-none resize-none focus:border-[#8B1D2C] focus:ring-1 focus:ring-[#8B1D2C] transition-colors"
                            />

                            <div className="flex justify-between items-center mt-1.5">

                                <p className="text-red-400 text-xs">
                                    {errors.description}
                                </p>

                                <span className="text-xs text-neutral-500 font-mono">
                                    {formData.description.length}/500
                                </span>

                            </div>

                        </div>


                        {/* Active status */}
                        <label className="flex items-center justify-between p-4 bg-neutral-950/60 border border-neutral-800/80 rounded-xl cursor-pointer hover:border-neutral-700/80 transition-colors">

                            <div>

                                <p className="text-sm font-semibold text-white">
                                    Active Category
                                </p>

                                <p className="text-xs text-neutral-400 mt-0.5">
                                    Make this category visible and available to customers
                                </p>

                            </div>

                            <input
                                type="checkbox"
                                name="isActive"
                                checked={formData.isActive}
                                onChange={handleChange}
                                className="w-5 h-5 rounded border-neutral-700 bg-neutral-900 text-[#8B1D2C] focus:ring-[#8B1D2C] accent-[#8B1D2C] cursor-pointer"
                            />

                        </label>

                    </fieldset>


                    {/* Footer */}
                    <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-neutral-800/80 bg-neutral-950/40">

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={actionLoading}
                            className="px-5 py-2.5 rounded-xl border border-neutral-800 bg-neutral-950/70 text-sm font-semibold text-neutral-300 hover:text-white hover:bg-neutral-800/80 disabled:opacity-40 transition-colors cursor-pointer"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={actionLoading}
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#8B1D2C] hover:bg-[#A32335] active:scale-[0.98] text-sm font-bold text-white shadow-md shadow-[#8B1D2C]/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
                        >
                            {actionLoading && <Loader2 size={16} className="animate-spin" />}
                            <span>
                                {actionLoading
                                    ? "Saving..."
                                    : isEditing
                                        ? "Save Changes"
                                        : "Add Category"}
                            </span>
                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
};

export default CategoryFormModal;
