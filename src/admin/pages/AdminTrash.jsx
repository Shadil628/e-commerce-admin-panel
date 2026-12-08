
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
    fetchProducts,
    editProduct,
    removeProduct
} from "../../redux/slices/productSlice";

import "../css/AdminPages.css";

function AdminTrash() {
    const dispatch = useDispatch();

    const { products = [], loading } = useSelector(
        (state) => state.products
    );

    useEffect(() => {
        dispatch(fetchProducts());
    }, [dispatch]);

    // Only archived products
    const trashedProducts = products.filter(
        (product) => product.isArchived === true
    );

    // Restore product
    const handleRestore = async (product) => {
        const confirmed = window.confirm(
            `Restore ${product.title}?`
        );

        if (!confirmed) return;

        try {
            await dispatch(
                editProduct({
                    id: product.id,
                    product: {
                        isArchived: false
                    }
                })
            ).unwrap();

            alert("Product restored successfully!");

        } catch (error) {
            alert("Unable to restore product.");
        }
    };

    // Permanently delete product
    const handlePermanentDelete = async (product) => {
        const confirmed = window.confirm(
            `Permanently delete ${product.title}? This action cannot be undone.`
        );

        if (!confirmed) return;

        try {
            await dispatch(
                removeProduct(product.id)
            ).unwrap();

            alert("Product permanently deleted!");

        } catch (error) {
            alert("Unable to delete product.");
        }
    };

    return (
        <div className="admin-page">

            <div className="admin-page-header">
                <h2>Trash</h2>
                <p>
                    Manage archived products. Restore them
                    or permanently delete them.
                </p>
            </div>

            {/* TRASH SUMMARY */}
            <div className="trash-summary">
                <div>
                    <span>Archived Products</span>
                    <h2>{trashedProducts.length}</h2>
                </div>

                <div className="trash-summary-icon">
                    <i className="fa-solid fa-trash"></i>
                </div>
            </div>

            {/* TRASH TABLE */}
            <div className="admin-table-container">

                <h3>
                    Archived Products ({trashedProducts.length})
                </h3>

                {loading && products.length === 0 ? (
                    <p>Loading trash...</p>
                ) : trashedProducts.length === 0 ? (

                    <div className="empty-trash">
                        <i className="fa-solid fa-trash-can"></i>

                        <h3>Trash is Empty</h3>

                        <p>
                            Archived products will appear here.
                        </p>
                    </div>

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
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>

                                {trashedProducts.map((product) => (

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
                                            ₹{Number(product.price).toLocaleString("en-IN")}
                                        </td>

                                        <td>
                                            <div className="trash-action-buttons">

                                                <button
                                                    type="button"
                                                    className="restore-product-btn"
                                                    onClick={() =>
                                                        handleRestore(product)
                                                    }
                                                >
                                                    <i className="fa-solid fa-rotate-left"></i>
                                                    Restore
                                                </button>

                                                <button
                                                    type="button"
                                                    className="permanent-delete-btn"
                                                    onClick={() =>
                                                        handlePermanentDelete(product)
                                                    }
                                                >
                                                    <i className="fa-solid fa-trash"></i>
                                                    Delete
                                                </button>

                                            </div>
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>
                )}

            </div>

        </div>
    );
}

export default AdminTrash;
