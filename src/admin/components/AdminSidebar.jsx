import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";

import { adminLogout } from "../../redux/slices/adminAuthSlice";

const AdminSidebar = () => {

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = () => {
        dispatch(adminLogout());
        navigate("/admin/login");
    };

    return (
        <aside className="admin-sidebar">

            <div className="admin-logo">
                MY<span>STORE.</span>
                <p>ADMIN PANEL</p>
            </div>

            <nav className="admin-navigation">

                <NavLink to="/admin/dashboard">
                    <span>▦</span>
                    Dashboard
                </NavLink>

                <NavLink to="/admin/products">
                    <span>□</span>
                    Products
                </NavLink>

                <NavLink to="/admin/users">
                    <span>♙</span>
                    Users
                </NavLink>

                <NavLink to="/admin/orders">
                    <span>▤</span>
                    Orders
                </NavLink>

                <NavLink to="/admin/trash">
                    <span>♲</span>
                    Trash
                </NavLink>

            </nav>

            <button
                className="admin-logout"
                onClick={handleLogout}
            >
                ↪ Logout
            </button>

        </aside>
    );
};

export default AdminSidebar;