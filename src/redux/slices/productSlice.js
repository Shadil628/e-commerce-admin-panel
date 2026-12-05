
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import {
    getProducts,
    addProduct,
    updateProduct,
    deleteProduct
} from "../../services/productService";

// FETCH PRODUCTS
export const fetchProducts = createAsyncThunk(
    "products/fetchProducts",
    async (_, { rejectWithValue }) => {
        try {
            return await getProducts();
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Failed to fetch products"
            );
        }
    }
);

// ADD PRODUCT
export const createProduct = createAsyncThunk(
    "products/createProduct",
    async (product, { rejectWithValue }) => {
        try {
            return await addProduct(product);
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Failed to add product"
            );
        }
    }
);

// UPDATE PRODUCT
export const editProduct = createAsyncThunk(
    "products/editProduct",
    async ({ id, product }, { rejectWithValue }) => {
        try {
            return await updateProduct(id, product);
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Failed to update product"
            );
        }
    }
);

// DELETE PRODUCT
export const removeProduct = createAsyncThunk(
    "products/removeProduct",
    async (id, { rejectWithValue }) => {
        try {
            await deleteProduct(id);
            return id;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Failed to delete product"
            );
        }
    }
);

const productSlice = createSlice({
    name: "products",

    initialState: {
        products: [],
        loading: false,
        error: null
    },

    reducers: {},

    extraReducers: (builder) => {

        builder
            // FETCH
            .addCase(fetchProducts.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchProducts.fulfilled, (state, action) => {
                state.loading = false;
                state.products = action.payload;
            })
            .addCase(fetchProducts.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // ADD
            .addCase(createProduct.fulfilled, (state, action) => {
                state.products.push(action.payload);
            })

            // UPDATE
            .addCase(editProduct.fulfilled, (state, action) => {
                const index = state.products.findIndex(
                    (product) => product.id === action.payload.id
                );

                if (index !== -1) {
                    state.products[index] = action.payload;
                }
            })

            // DELETE
            .addCase(removeProduct.fulfilled, (state, action) => {
                state.products = state.products.filter(
                    (product) => product.id !== action.payload
                );
            })

            // ERROR HANDLING
            .addMatcher(
                (action) =>
                    action.type.startsWith("products/") &&
                    action.type.endsWith("/rejected"),
                (state, action) => {
                    state.error = action.payload || "Something went wrong";
                }
            );
    }
});

export default productSlice.reducer;
