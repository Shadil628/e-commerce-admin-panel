import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";

export const fetchDashboardData = createAsyncThunk(
    "dashboard/fetchDashboardData",
    async (_, { rejectWithValue }) => {
        try {
            const [products, users, orders] = await Promise.all([
                api.get("/products"),
                api.get("/users"),
                api.get("/orders"),
            ]);

            return {
                products: products.data,
                users: users.data,
                orders: orders.data,
            };

        } catch (error) {
            return rejectWithValue("Failed to fetch dashboard data");
        }
    }
);

const dashboardSlice = createSlice({
    name: "dashboard",

    initialState: {
        products: [],
        users: [],
        orders: [],
        loading: false,
        error: null,
    },

    reducers: {},

    extraReducers: (builder) => {
        builder
            .addCase(fetchDashboardData.pending, (state) => {
                state.loading = true;
                state.error = null;
            })

            .addCase(fetchDashboardData.fulfilled, (state, action) => {
                state.loading = false;
                state.products = action.payload.products;
                state.users = action.payload.users;
                state.orders = action.payload.orders;
            })

            .addCase(fetchDashboardData.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export default dashboardSlice.reducer;