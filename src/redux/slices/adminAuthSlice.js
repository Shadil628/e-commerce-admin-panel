import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Get existing admin session
const savedAdmin = localStorage.getItem("admin");

const initialState = {
    admin: savedAdmin ? JSON.parse(savedAdmin) : null,
    isAuthenticated: !!savedAdmin,
    loading: false,
    error: null,
};

// Admin Login API
export const adminLogin = createAsyncThunk(
    "adminAuth/login",
    async (credentials, { rejectWithValue }) => {
        try {
            const response = await axios.get(
                "http://localhost:3000/admins",
                {
                    params: {
                        email: credentials.email,
                        password: credentials.password,
                    },
                }
            );

            if (response.data.length === 0) {
                return rejectWithValue("Invalid email or password");
            }

            const admin = response.data[0];

            if (admin.role !== "admin") {
                return rejectWithValue("Access denied");
            }

            return {
                id: admin.id,
                email: admin.email,
                role: admin.role,
            };

        } catch (error) {
            return rejectWithValue(
                "Unable to connect to server"
            );
        }
    }
);

const adminAuthSlice = createSlice({
    name: "adminAuth",

    initialState,

    reducers: {
        adminLogout: (state) => {
            state.admin = null;
            state.isAuthenticated = false;
            localStorage.removeItem("admin");
        },
    },

    extraReducers: (builder) => {
        builder
            .addCase(adminLogin.pending, (state) => {
                state.loading = true;
                state.error = null;
            })

            .addCase(adminLogin.fulfilled, (state, action) => {
                state.loading = false;
                state.admin = action.payload;
                state.isAuthenticated = true;

                localStorage.setItem(
                    "admin",
                    JSON.stringify(action.payload)
                );
            })

            .addCase(adminLogin.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
                state.isAuthenticated = false;
            });
    },
});

export const { adminLogout } = adminAuthSlice.actions;

export default adminAuthSlice.reducer;