
import { configureStore } from "@reduxjs/toolkit";

import adminAuthReducer from "./slices/adminAuthSlice";
import dashboardReducer from "./slices/dashboardSlice";
import productReducer from "./slices/productSlice";

export const store = configureStore({
    reducer: {
        adminAuth: adminAuthReducer,
        dashboard: dashboardReducer,
        products: productReducer,
    },
});
