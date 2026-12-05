import { Outlet, useLocation } from "react-router-dom";

import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";

import "../css/AdminLayout.css";

const AdminLayout = () => {

    const location = useLocation();

    const titles = {
        "/admin/dashboard": "Dashboard",
        "/admin/products": "Products",
        "/admin/users": "Users",
        "/admin/orders": "Orders",
    };

    const title = titles[location.pathname] || "Dashboard";

    return (
        <div className="admin-layout">

            <AdminSidebar />

            <main className="admin-main">

                <AdminHeader title={title} />

                <div className="admin-content">
                    <Outlet />
                </div>

            </main>

        </div>
    );
};

export default AdminLayout;