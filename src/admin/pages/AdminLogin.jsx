import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { adminLogin } from "../../redux/slices/adminAuthSlice";

import "../css/AdminLogin.css";

const AdminLogin = () => {

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { loading, error, isAuthenticated } = useSelector(
        (state) => state.adminAuth
    );

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            await dispatch(adminLogin(formData)).unwrap();

            navigate("/admin/dashboard");

        } catch (error) {
            console.log(error);
        }
    };

    if (isAuthenticated) {
        navigate("/admin/dashboard", { replace: true });
    }

    return (
        <div className="admin-login-page">

            <div className="admin-login-card">

                <h1>
                    MY<span>STORE.</span>
                </h1>

                <p className="admin-login-subtitle">
                    Admin Panel Login
                </p>

                <form onSubmit={handleSubmit}>

                    <div className="admin-form-group">

                        <label>Email Address</label>

                        <input
                            type="email"
                            name="email"
                            placeholder="Enter admin email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />

                    </div>

                    <div className="admin-form-group">

                        <label>Password</label>

                        <input
                            type="password"
                            name="password"
                            placeholder="Enter password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />

                    </div>

                    {error && (
                        <p className="admin-login-error">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>

                </form>

                <p className="admin-login-footer">
                    Authorized administrators only
                </p>

            </div>

        </div>
    );
};

export default AdminLogin;