
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import AdminLogin from "./admin/pages/AdminLogin";
import Dashboard from "./admin/pages/Dashboard";
import AdminProducts from "./admin/pages/AdminProducts";
import AdminOrders from "./admin/pages/AdminOrders";
import AdminUsers from "./admin/pages/AdminUsers";
import AdminTrash from "./admin/pages/AdminTrash";

import AdminLayout from "./admin/components/AdminLayout";
import AdminProtectedRoute from "./admin/components/AdminProtectedRoute";

function App() {

    return (
        <BrowserRouter>

            <Routes>

                {/* ADMIN LOGIN */}
                <Route
                    path="/admin/login"
                    element={<AdminLogin />}
                />

                {/* PROTECTED ADMIN PAGES */}
                <Route element={<AdminProtectedRoute />}>

                    <Route element={<AdminLayout />}>

                        <Route
                            path="/admin/dashboard"
                            element={<Dashboard />}
                        />

                        <Route
                            path="/admin/products"
                            element={<AdminProducts />}
                        />

                        <Route
                            path="/admin/orders"
                            element={<AdminOrders />}
                        />

                        <Route
                            path="/admin/users"
                            element={<AdminUsers />}
                        />

                        <Route
                            path="/admin/trash"
                            element={<AdminTrash />}
                        />

                    </Route>

                </Route>

                {/* DEFAULT ROUTE */}
                <Route
                    path="/"
                    element={<Navigate to="/admin/login" replace />}
                />

                <Route
                    path="*"
                    element={<Navigate to="/admin/login" replace />}
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;
