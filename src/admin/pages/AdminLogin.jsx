import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { adminLogin } from "../../redux/slices/adminAuthSlice";

import "../css/AdminLogin.css";

const AdminLogin = () => {

    const dispatch = useDispatch();
    const navigate = useNavigate();

    // Authentication state
    const { loading, error, isAuthenticated } = useSelector(
        (state) => state.adminAuth
    );

    // Form state
    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });
    const [showPassword, setShowPassword] = useState(false);

    // Redirect authenticated admin
    useEffect(() => {
        if (isAuthenticated) {
            navigate("/admin/dashboard", { replace: true });
        }
    }, [isAuthenticated, navigate]);

    // Handle input changes
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    // Handle login
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            await dispatch(adminLogin(formData)).unwrap();
        } catch (error) {
            console.log(error);
        }
    };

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

                        <div className="admin-password-wrapper">

                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Enter password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />

                            <button
                                type="button"
                                className="admin-password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                title={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? "🙈" : "👁"}
                            </button>

                        </div>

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