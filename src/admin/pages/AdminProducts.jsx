
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
    fetchProducts,
    createProduct,
    editProduct,
    removeProduct
} from "../../redux/slices/productSlice";

import "../css/AdminPages.css";

// Convert uploaded image into Base64
const readImage = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Image upload failed"));

        reader.readAsDataURL(file);
    });
};

const initialFormData = {
    title: "",
    brand: "",
    price: "",
    discount: "0",
    category: "",
    description: "",
    stock: "",
    imageUrls: ""
};

// Suggested specifications for each category
const categorySpecifications = {
    Mobile: [
        "Display",
        "Processor",
        "RAM",
        "Storage",
        "Camera",
        "Battery",
        "Operating System"
    ],
    Laptop: [
        "Processor",
        "RAM",
        "Storage",
        "Graphics",
        "Display",
        "Operating System"
    ],
    Accessories: [
        "Type",
        "Connectivity",
        "Compatibility",
        "Warranty"
    ]
};

const AdminProducts = () => {
    const dispatch = useDispatch();

    const { products = [], loading, error } = useSelector(
        (state) => state.products
    );

    const [showForm, setShowForm] = useState(false);
    // Product search
    const [searchTerm, setSearchTerm] = useState("");

    // Low stock filter
    const [showLowStockOnly, setShowLowStockOnly] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [formData, setFormData] = useState(initialFormData);

    // Stock entry states
    const [stockProductId, setStockProductId] = useState("");
    const [stockAmount, setStockAmount] = useState("");
    const [stockSaving, setStockSaving] = useState(false);
    const [showStockForm, setShowStockForm] = useState(false);

    const [imageFiles, setImageFiles] = useState([]);
    const [imageUrls, setImageUrls] = useState([""]);
    const [customBrands, setCustomBrands] = useState([]);
    const [customCategories, setCustomCategories] = useState([]);

    const [isNewBrand, setIsNewBrand] = useState(false);
    const [isNewCategory, setIsNewCategory] = useState(false);

    const [newBrand, setNewBrand] = useState("");
    const [newCategory, setNewCategory] = useState("");

    const [specifications, setSpecifications] = useState([
        { key: "", value: "" }
    ]);

    const [notification, setNotification] = useState({
        show: false,
        message: "",
        type: "success"
    });

    const [formError, setFormError] = useState("");

    useEffect(() => {
        dispatch(fetchProducts());
    }, [dispatch]);

    // Existing brands
    const existingBrands = [
        ...new Set([
            ...products.map((product) => product.brand).filter(Boolean),
            ...customBrands
        ])
    ].sort();

    // Existing categories
    const existingCategories = [
        ...new Set([
            ...products.map((product) => product.category).filter(Boolean),
            ...customCategories
        ])
    ].sort();
    // Low stock limit
    const LOW_STOCK_LIMIT = 5;

    // Selected product for stock entry
    const availableStockProducts = products.filter(
        (product) => product.isArchived !== true
    );

    const selectedStockProduct =
        availableStockProducts.find(
            (product) => String(product.id) === String(stockProductId)
        ) || availableStockProducts[0] || null;

    // Search and filter products
    const activeProducts = products.filter(
        (product) => product.isArchived !== true
    );

    const filteredProducts = activeProducts.filter((product) => {
        const search = searchTerm.toLowerCase();

        const matchesSearch =
            (product.title || "").toLowerCase().includes(search) ||
            (product.brand || "").toLowerCase().includes(search) ||
            (product.category || "").toLowerCase().includes(search);

        const matchesLowStock = showLowStockOnly
            ? Number(product.stock || 0) <= LOW_STOCK_LIMIT
            : true;

        return matchesSearch && matchesLowStock;
    });

    // Show notification
    const showMessage = (message, type = "success") => {
        setNotification({
            show: true,
            message,
            type
        });

        setTimeout(() => {
            setNotification((previous) => ({
                ...previous,
                show: false
            }));
        }, 3000);
    };

    // Normal input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Brand selection
    const handleBrandChange = (e) => {
        const value = e.target.value;

        setIsNewBrand(value === "__new__");
        setNewBrand("");

        setFormData((previous) => ({
            ...previous,
            brand: value === "__new__" ? "" : value
        }));
    };

    // Add brand to selector
    const saveNewBrand = () => {
        const brand = newBrand.trim();

        if (!brand) {
            setFormError("Enter a brand name.");
            return;
        }

        setCustomBrands((previous) =>
            previous.some(
                (item) => item.toLowerCase() === brand.toLowerCase()
            )
                ? previous
                : [...previous, brand]
        );

        setFormData((previous) => ({
            ...previous,
            brand
        }));

        setIsNewBrand(false);
        setNewBrand("");
        setFormError("");
    };

    // Category selection
    const handleCategoryChange = (e) => {
        const value = e.target.value;

        setIsNewCategory(value === "__new__");
        setNewCategory("");

        setFormData((previous) => ({
            ...previous,
            category: value === "__new__" ? "" : value
        }));

        if (value !== "__new__") {
            loadSuggestedSpecifications(value);
        }
    };

    // Add category to selector
    const saveNewCategory = () => {
        const category = newCategory.trim();

        if (!category) {
            setFormError("Enter a category name.");
            return;
        }

        setCustomCategories((previous) =>
            previous.some(
                (item) => item.toLowerCase() === category.toLowerCase()
            )
                ? previous
                : [...previous, category]
        );

        setFormData((previous) => ({
            ...previous,
            category
        }));

        setIsNewCategory(false);
        setNewCategory("");
        setFormError("");

        loadSuggestedSpecifications(category);
    };

    // Load category-specific specifications
    const loadSuggestedSpecifications = (category) => {
        const matchedCategory = Object.keys(
            categorySpecifications
        ).find(
            (item) => item.toLowerCase() === category.toLowerCase()
        );

        const suggested = matchedCategory
            ? categorySpecifications[matchedCategory]
            : [];

        setSpecifications(
            suggested.length
                ? suggested.map((key) => ({ key, value: "" }))
                : [{ key: "", value: "" }]
        );
    };

    // Specification changes
    const handleSpecificationChange = (index, field, value) => {
        setSpecifications((previous) =>
            previous.map((item, i) =>
                i === index
                    ? { ...item, [field]: value }
                    : item
            )
        );
    };

    // Add custom specification
    const addSpecification = () => {
        setSpecifications((previous) => [
            ...previous,
            { key: "", value: "" }
        ]);
    };

    // Remove specification
    const removeSpecification = (index) => {
        setSpecifications((previous) =>
            previous.filter((_, i) => i !== index)
        );
    };

    // Upload multiple images
    const handleImageUpload = (e) => {
        const files = Array.from(e.target.files);

        const validFiles = files.filter(
            (file) =>
                file.type.startsWith("image/") &&
                file.size <= 1024 * 1024
        );

        if (validFiles.length !== files.length) {
            setFormError(
                "Only image files smaller than 1 MB each are allowed."
            );
        } else {
            setFormError("");
        }

        setImageFiles((previous) => [
            ...previous,
            ...validFiles
        ]);

        e.target.value = "";
    };

    // Remove uploaded image
    const removeImage = (index) => {
        setImageFiles((previous) =>
            previous.filter((_, i) => i !== index)
        );
    };

    // Add another URL input
    const addImageUrl = () => {
        setImageUrls((previous) => [...previous, ""]);
    };

    // Update URL input
    const handleImageUrlChange = (index, value) => {
        setImageUrls((previous) =>
            previous.map((url, i) =>
                i === index ? value : url
            )
        );
    };

    // Remove URL input
    const removeImageUrl = (index) => {
        setImageUrls((previous) =>
            previous.filter((_, i) => i !== index)
        );
    };

    // Reset form
    const resetForm = () => {
        setFormData(initialFormData);
        setImageFiles([]);
        setImageUrls([""]);
        setSpecifications([{ key: "", value: "" }]);

        setIsNewBrand(false);
        setIsNewCategory(false);

        setNewBrand("");
        setNewCategory("");

        setEditingId(null);
        setFormError("");
    };

    // Open edit form
    const handleEdit = (product) => {
        const productImages =
            product.images?.length
                ? product.images
                : product.image
                    ? [product.image]
                    : [];

        setFormData({
            title: product.title || "",
            brand: product.brand || "",
            price: product.price ?? "",
            discount: product.discount ?? "0",
            category: product.category || "",
            description: product.description || "",
            stock: product.stock ?? "",
            imageUrls: ""
        });

        setImageUrls(productImages.length ? productImages : [""]);
        const existingSpecs = Object.entries(
            product.specifications || {}
        ).map(([key, value]) => ({
            key,
            value: String(value)
        }));

        setSpecifications(
            existingSpecs.length
                ? existingSpecs
                : [{ key: "", value: "" }]
        );

        setImageFiles([]);
        setEditingId(product.id);
        setShowForm(true);
        setFormError("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // Save product
    const handleSubmit = async (e) => {
        e.preventDefault();

        const finalBrand = isNewBrand
            ? newBrand.trim()
            : formData.brand;

        const finalCategory = isNewCategory
            ? newCategory.trim()
            : formData.category;

        if (!finalBrand || !finalCategory) {
            setFormError("Please select or enter a brand and category.");
            return;
        }

        if (!formData.title.trim()) {
            setFormError("Enter the product name.");
            return;
        }

        if (Number(formData.price) <= 0) {
            setFormError("Enter a valid product price.");
            return;
        }

        if (Number(formData.discount) < 0 ||
            Number(formData.discount) > 100) {
            setFormError("Discount must be between 0 and 100.");
            return;
        }

        const validImageUrls = imageUrls
            .map((url) => url.trim())
            .filter(Boolean);

        if (
            validImageUrls.some(
                (url) => !/^https?:\/\/\S+$/i.test(url)
            )
        ) {
            setFormError("Please enter valid image URLs.");
            return;
        }

        if (validImageUrls.length === 0 && imageFiles.length === 0) {
            setFormError("Please add at least one product image.");
            return;
        }

        try {
            setSaving(true);
            setFormError("");

            const uploadedImages = await Promise.all(
                imageFiles.map((file) => readImage(file))
            );

            const allImages = [
                ...validImageUrls,
                ...uploadedImages
            ];

            const discount = Number(formData.discount || 0);
            const price = Number(formData.price);

            const productData = {
                title: formData.title.trim(),
                brand: finalBrand,
                price,
                discount,
                discountedPrice: price - (price * discount / 100),
                category: finalCategory,
                description: formData.description,
                stock: Number(formData.stock),
                image: allImages[0],
                images: allImages,
                colors: editingId
                    ? products.find((p) => p.id === editingId)?.colors || []
                    : [],
                storageOptions: editingId
                    ? products.find((p) => p.id === editingId)?.storageOptions || []
                    : [],
                specifications: specifications.reduce(
                    (result, spec) => {
                        const key = spec.key.trim();
                        const value = spec.value.trim();

                        if (key && value) {
                            result[key] = value;
                        }

                        return result;
                    },
                    {}
                ),
                isArchived: editingId
                    ? products.find((p) => p.id === editingId)?.isArchived ?? false
                    : false,
            };

            if (editingId) {
                await dispatch(
                    editProduct({
                        id: editingId,
                        product: productData
                    })
                ).unwrap();

                showMessage("Product updated successfully!");
            } else {
                await dispatch(
                    createProduct(productData)
                ).unwrap();

                showMessage("Product added successfully!");
            }

            resetForm();
            setShowForm(false);

        } catch (err) {
            showMessage(
                typeof err === "string"
                    ? err
                    : "Unable to save product.",
                "error"
            );
        } finally {
            setSaving(false);
        }
    };

    // Archive product
    // Archive product
    const handleArchive = async (id) => {
        const confirmed = window.confirm(
            "Move this product to Trash?"
        );

        if (!confirmed) return;

        try {
            await dispatch(
                editProduct({
                    id,
                    product: {
                        isArchived: true
                    }
                })
            ).unwrap();

            showMessage("Product moved to Trash!");

        } catch (error) {
            showMessage("Unable to archive product.", "error");
        }
    };

    // Increase or decrease stock
    const updateStock = async (product, amount) => {
        const newStock = Math.max(
            0,
            Number(product.stock || 0) + amount
        );

        try {
            await dispatch(
                editProduct({
                    id: product.id,
                    product: { stock: newStock }
                })
            ).unwrap();

            showMessage("Stock updated successfully!");
        } catch {
            showMessage("Unable to update stock.", "error");
        }
    };

    if (loading && products.length === 0) {
        return <p>Loading products...</p>;
    }
    // Add stock to existing product quantity
    const handleAddStock = async (e) => {
        e.preventDefault();

        if (!selectedStockProduct) {
            showMessage("Please select a product.", "error");
            return;
        }

        const quantity = Number(stockAmount);

        if (!Number.isInteger(quantity) || quantity <= 0) {
            showMessage("Enter a valid stock quantity.", "error");
            return;
        }

        const currentStock = Number(selectedStockProduct.stock || 0);
        const newStock = currentStock + quantity;

        try {
            setStockSaving(true);

            await dispatch(
                editProduct({
                    id: selectedStockProduct.id,
                    product: {
                        stock: newStock
                    }
                })
            ).unwrap();

            showMessage(
                `${quantity} units added to ${selectedStockProduct.title}!`
            );

            setStockAmount("");

        } catch (error) {
            showMessage("Unable to add stock.", "error");
        } finally {
            setStockSaving(false);
        }
    };

    return (
        <div className="admin-page">

            {/* NOTIFICATION */}
            {notification.show && (
                <div className={`admin-notification ${notification.type}`}>
                    <strong>
                        {notification.type === "success"
                            ? "Success!"
                            : "Error"}
                    </strong>
                    <p>{notification.message}</p>
                </div>
            )}

            {/* PAGE HEADER */}
            <div className="products-header">

                <div className="admin-page-header">
                    <h2>Products Management</h2>
                    <p>View and manage your store products.</p>
                </div>

                <div className="products-header-actions">

                    <button
                        className="add-product-btn"
                        onClick={() => {
                            setShowStockForm(!showStockForm);
                            setShowForm(false);
                        }}
                    >
                        {showStockForm ? "Close Stock Form" : "+ Add Stock"}
                    </button>

                    <button
                        className="add-product-btn"
                        onClick={() => {
                            if (showForm) {
                                resetForm();
                                setShowForm(false);
                            } else {
                                resetForm();
                                setShowForm(true);
                            }
                        }}
                    >
                        {showForm ? "Close Form" : "+ Add Product"}
                    </button>

                </div>
            </div>



            {/* PRODUCT FORM */}
            {showForm && (
                <div className="product-form-container">

                    <h3>
                        {editingId ? "Edit Product" : "Add New Product"}
                    </h3>

                    <form
                        className="product-form"
                        onSubmit={handleSubmit}
                    >

                        <div className="product-form-group">
                            <label>Product Name</label>
                            <input
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                placeholder="Enter product name"
                                required
                            />
                        </div>

                        {/* BRAND */}
                        <div className="product-form-group">
                            <label>Brand</label>

                            <select
                                value={isNewBrand ? "__new__" : formData.brand}
                                onChange={handleBrandChange}
                                required
                            >
                                <option value="">Select Brand</option>

                                {existingBrands.map((brand) => (
                                    <option key={brand} value={brand}>
                                        {brand}
                                    </option>
                                ))}

                                <option value="__new__">
                                    + Add New Brand
                                </option>
                            </select>

                            {isNewBrand && (
                                <div className="new-option-row">
                                    <input
                                        value={newBrand}
                                        onChange={(e) => setNewBrand(e.target.value)}
                                        placeholder="Enter brand name"
                                    />

                                    <button
                                        type="button"
                                        onClick={saveNewBrand}
                                    >
                                        Save Brand
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="product-form-group">
                            <label>Price (₹)</label>
                            <input
                                type="number"
                                name="price"
                                min="0"
                                value={formData.price}
                                onChange={handleChange}
                                placeholder="Enter price"
                                required
                            />
                        </div>

                        <div className="product-form-group">
                            <label>Discount (%)</label>
                            <input
                                type="number"
                                name="discount"
                                min="0"
                                max="100"
                                value={formData.discount}
                                onChange={handleChange}
                                placeholder="Enter discount percentage"
                            />

                            <small>
                                Discounted price: ₹
                                {(
                                    Number(formData.price || 0) *
                                    (1 - Number(formData.discount || 0) / 100)
                                ).toLocaleString("en-IN")}
                            </small>
                        </div>

                        <div className="product-form-group">
                            <label>Stock</label>
                            <input
                                type="number"
                                name="stock"
                                min="0"
                                value={formData.stock}
                                onChange={handleChange}
                                placeholder="Enter stock quantity"
                                required
                            />
                        </div>

                        {/* CATEGORY */}
                        <div className="product-form-group">
                            <label>Category</label>

                            <select
                                value={
                                    isNewCategory
                                        ? "__new__"
                                        : formData.category
                                }
                                onChange={handleCategoryChange}
                                required
                            >
                                <option value="">Select Category</option>

                                {existingCategories.map((category) => (
                                    <option key={category} value={category}>
                                        {category}
                                    </option>
                                ))}

                                <option value="__new__">
                                    + Add New Category
                                </option>
                            </select>

                            {isNewCategory && (
                                <div className="new-option-row">
                                    <input
                                        value={newCategory}
                                        onChange={(e) => setNewCategory(e.target.value)}
                                        placeholder="Enter category name"
                                    />

                                    <button
                                        type="button"
                                        onClick={saveNewCategory}
                                    >
                                        Save Category
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* IMAGE URLS */}
                        <div className="product-form-group full-width">
                            <label>Product Image URLs</label>

                            {imageUrls.map((url, index) => (
                                <div className="image-url-row" key={index}>
                                    <input
                                        type="url"
                                        value={url}
                                        onChange={(e) =>
                                            handleImageUrlChange(index, e.target.value)
                                        }
                                        placeholder={`Enter image URL ${index + 1}`}
                                    />

                                    <button
                                        type="button"
                                        className="remove-url-btn"
                                        onClick={() => removeImageUrl(index)}
                                        disabled={imageUrls.length === 1}
                                    >
                                        ×
                                    </button>
                                </div>
                            ))}

                            <button
                                type="button"
                                className="add-url-btn"
                                onClick={addImageUrl}
                            >
                                + Add URL
                            </button>
                        </div>

                        {/* IMAGE FILE UPLOAD */}
                        <div className="product-form-group full-width">
                            <label>Upload Multiple Images</label>

                            <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handleImageUpload}
                            />

                            <div className="image-preview-grid">
                                {imageFiles.map((file, index) => (
                                    <div
                                        className="image-preview-item"
                                        key={`${file.name}-${index}`}
                                    >
                                        <img
                                            src={URL.createObjectURL(file)}
                                            alt={file.name}
                                        />

                                        <button
                                            type="button"
                                            onClick={() => removeImage(index)}
                                        >
                                            ×
                                        </button>

                                        <small>{file.name}</small>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* SPECIFICATIONS */}
                        <div className="product-form-group full-width specifications-section">

                            <div className="specification-heading">
                                <div>
                                    <h3>Product Specifications</h3>
                                    <p>
                                        Suggested fields appear when you select
                                        a category. You can edit or add your own.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    className="add-specification-btn"
                                    onClick={addSpecification}
                                >
                                    + Add Specification
                                </button>
                            </div>

                            {specifications.map((spec, index) => (
                                <div
                                    className="specification-row"
                                    key={index}
                                >
                                    <input
                                        value={spec.key}
                                        onChange={(e) =>
                                            handleSpecificationChange(
                                                index,
                                                "key",
                                                e.target.value
                                            )
                                        }
                                        placeholder="Specification name"
                                    />

                                    <input
                                        value={spec.value}
                                        onChange={(e) =>
                                            handleSpecificationChange(
                                                index,
                                                "value",
                                                e.target.value
                                            )
                                        }
                                        placeholder="Specification value"
                                    />

                                    <button
                                        type="button"
                                        className="remove-specification-btn"
                                        onClick={() => removeSpecification(index)}
                                    >
                                        ×
                                    </button>
                                </div>
                            ))}
                        </div>

                        {/* DESCRIPTION */}
                        <div className="product-form-group full-width">
                            <label>Description</label>

                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Enter product description"
                                rows="4"
                            />
                        </div>

                        {/* FORM ERRORS */}
                        {formError && (
                            <p className="form-error-message full-width">
                                {formError}
                            </p>
                        )}

                        {/* BUTTONS */}
                        <div className="product-form-actions full-width">
                            <button
                                type="submit"
                                className="save-product-btn"
                                disabled={saving}
                            >
                                {saving
                                    ? "Saving..."
                                    : editingId
                                        ? "Update Product"
                                        : "Save Product"}
                            </button>

                            <button
                                type="button"
                                className="cancel-product-btn"
                                onClick={() => {
                                    resetForm();
                                    setShowForm(false);
                                }}
                            >
                                Cancel
                            </button>
                        </div>

                    </form>
                </div>
            )}

            {/* STOCK ENTRY SECTION */}

            {showStockForm && (
                <div className="stock-entry-container">

                    <div className="stock-entry-heading">
                        <div>
                            <h3>Stock Management</h3>
                            <p>
                                Add new stock to your existing products.
                            </p>
                        </div>

                        <span className="stock-entry-icon">📦</span>
                    </div>

                    {selectedStockProduct ? (

                        <form
                            className="stock-entry-form"
                            onSubmit={handleAddStock}
                        >

                            {/* PRODUCT SELECTOR */}

                            <div className="stock-entry-group">

                                <label>Select Product</label>

                                <select
                                    value={selectedStockProduct.id}
                                    onChange={(e) =>
                                        setStockProductId(e.target.value)
                                    }
                                >

                                    {availableStockProducts.map((product) => (

                                        <option
                                            key={product.id}
                                            value={product.id}
                                        >
                                            {product.title} - {product.brand}
                                        </option>

                                    ))}

                                </select>

                            </div>

                            {/* SELECTED PRODUCT DETAILS */}

                            <div className="stock-selected-product">

                                <img
                                    src={
                                        selectedStockProduct.image ||
                                        selectedStockProduct.images?.[0]
                                    }
                                    alt={selectedStockProduct.title}
                                />

                                <div className="stock-product-details">

                                    <h4>
                                        {selectedStockProduct.title}
                                    </h4>

                                    <p>
                                        {selectedStockProduct.brand} ·{" "}
                                        {selectedStockProduct.category}
                                    </p>

                                    <span>
                                        Current Stock:{" "}
                                        <strong>
                                            {Number(selectedStockProduct.stock || 0)}
                                            {" "}Units
                                        </strong>
                                    </span>

                                </div>

                            </div>

                            {/* STOCK INPUT */}

                            <div className="stock-entry-group">

                                <label>Enter Additional Stock</label>

                                <input
                                    type="number"
                                    min="1"
                                    step="1"
                                    value={stockAmount}
                                    onChange={(e) =>
                                        setStockAmount(e.target.value)
                                    }
                                    placeholder="Enter quantity to add"
                                    required
                                />

                            </div>

                            {/* STOCK PREVIEW */}

                            <div className="stock-preview">

                                <div>
                                    <span>Existing Stock</span>
                                    <strong>
                                        {Number(selectedStockProduct.stock || 0)}
                                    </strong>
                                </div>

                                <div>
                                    <span>Additional Stock</span>
                                    <strong className="additional-stock">
                                        +{Number(stockAmount || 0)}
                                    </strong>
                                </div>

                                <div className="stock-total">

                                    <span>New Total Stock</span>

                                    <strong>
                                        {Number(selectedStockProduct.stock || 0) +
                                            (Number(stockAmount) || 0)}
                                    </strong>

                                </div>

                            </div>

                            {/* ADD BUTTON */}

                            <button
                                type="submit"
                                className="add-stock-btn"
                                disabled={stockSaving || !stockAmount ||
                                    Number(stockAmount) <= 0 ||
                                    !Number.isInteger(Number(stockAmount))}
                            >

                                {stockSaving
                                    ? "Adding Stock..."
                                    : "+ Add Stock"}

                            </button>

                        </form>

                    ) : (

                        <p>No products available. Add a product first.</p>

                    )}

                </div>
            )}

            {/* PRODUCTS TABLE */}
            <div className="admin-table-container">

                <h3>
                    All Products ({filteredProducts.length})
                </h3>

                <div className="product-search-filter">

                    <div className="product-search-box">
                        <span>⌕</span>

                        <input
                            type="text"
                            placeholder="Search by product, brand or category..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <button
                        type="button"
                        className={`low-stock-filter-btn ${showLowStockOnly ? "active" : ""
                            }`}
                        onClick={() => setShowLowStockOnly((previous) => !previous)}
                    >
                        {showLowStockOnly ? "Show All Products" : "⚠ Low Stock"}
                    </button>

                </div>

                {error && (
                    <p className="form-error-message">{error}</p>
                )}

                {products.length === 0 ? (
                    <p>No products found.</p>
                ) : (
                    <div className="dashboard-table-wrapper">
                        <table className="dashboard-table">
                            <thead>
                                <tr>
                                    <th>Image</th>
                                    <th>Product</th>
                                    <th>Brand</th>
                                    <th>Category</th>
                                    <th>Price</th>
                                    <th>Discount</th>
                                    <th>Stock</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredProducts.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="no-products-found">
                                            No matching products found.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredProducts.map((product) => (
                                        <tr key={product.id}>
                                            <td>
                                                <img
                                                    src={
                                                        product.image ||
                                                        product.images?.[0]
                                                    }
                                                    alt={product.title}
                                                    width="50"
                                                    height="50"
                                                />
                                            </td>

                                            <td>{product.title}</td>
                                            <td>{product.brand}</td>
                                            <td>{product.category}</td>

                                            <td>
                                                ₹
                                                {Number(product.price).toLocaleString("en-IN")}
                                            </td>

                                            <td>
                                                {Number(product.discount || 0)}%
                                            </td>

                                            <td>
                                                <div className="stock-controls">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            updateStock(product, -1)
                                                        }
                                                        disabled={Number(product.stock) <= 0}
                                                    >
                                                        −
                                                    </button>

                                                    <strong>{product.stock}</strong>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            updateStock(product, 1)
                                                        }
                                                    >
                                                        +
                                                    </button>
                                                </div>
                                            </td>

                                            <td>
                                                <div className="product-action-buttons">
                                                    <button
                                                        type="button"
                                                        className="edit-product-btn"
                                                        onClick={() => handleEdit(product)}
                                                        title="Edit"
                                                    >
                                                        ✎
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="delete-product-btn"
                                                        onClick={() => handleArchive(product.id)}
                                                        title="Move to Trash"
                                                    >
                                                      ♲
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

        </div>

    );
};

export default AdminProducts;
