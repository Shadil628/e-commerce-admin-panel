
import api from "./api";

// Get all products
export const getProducts = async () => {
    const response = await api.get("/products");
    return response.data;
};

// Add a new product
export const addProduct = async (product) => {
    const response = await api.post("/products", product);
    return response.data;
};

// Update a product
export const updateProduct = async (id, product) => {
    const response = await api.patch(`/products/${id}`, product);
    return response.data;
};

// Delete a product
export const deleteProduct = async (id) => {
    const response = await api.delete(`/products/${id}`);
    return response.data;
};
