
import { useEffect, useState } from "react";
import api from "../../services/api";
import "../css/AdminPages.css";

function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedUser, setSelectedUser] = useState(null);

    // Fetch users from JSON Server
    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await api.get("/users");
            setUsers(response.data);
            setError("");
        } catch (err) {
            setError("Unable to load users. Check your server.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // Search users
    const filteredUsers = users.filter((user) => {
        const search = searchTerm.toLowerCase();

        return (
            (user.name || "").toLowerCase().includes(search) ||
            (user.email || "").toLowerCase().includes(search) ||
            (user.phone || "").includes(search)
        );
    });

    // Delete user
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this user?"
        );

        if (!confirmDelete) return;

        try {
            await api.delete(`/users/${id}`);

            setUsers((previous) =>
                previous.filter((user) => user.id !== id)
            );

            if (selectedUser?.id === id) {
                setSelectedUser(null);
            }
        } catch (err) {
            alert("Unable to delete user.");
        }
    };


    // Block / Unblock user
    const handleToggleBlock = async (user) => {
        const newBlockedStatus = !user.blocked;

        const confirmAction = window.confirm(
            `Are you sure you want to ${newBlockedStatus ? "block" : "unblock"
            } ${user.name}?`
        );

        if (!confirmAction) return;

        try {
            await api.patch(`/users/${user.id}`, {
                blocked: newBlockedStatus
            });

            setUsers((previous) =>
                previous.map((item) =>
                    item.id === user.id
                        ? { ...item, blocked: newBlockedStatus }
                        : item
                )
            );

            setSelectedUser((previous) =>
                previous?.id === user.id
                    ? { ...previous, blocked: newBlockedStatus }
                    : previous
            );

        } catch (err) {
            alert("Unable to update user status.");
        }
    };

    return (
        <div className="admin-users-page">

            {/* PAGE HEADER */}
            <div className="admin-page-header">
                <div>
                    <h2>Users Management</h2>
                    <p>Manage your registered customers</p>
                </div>
            </div>

            {/* USER SUMMARY CARDS */}
            <div className="users-summary-container">

                {/* TOTAL USERS */}
                <div className="users-summary-card">
                    <div>
                        <p>Total Registered Users</p>
                        <h2>{users.length}</h2>
                    </div>
                    <span>👥</span>
                </div>

                {/* BLOCKED USERS */}
                <div className="users-summary-card blocked-summary-card">
                    <div>
                        <p>Blocked Users</p>
                        <h2>
                            {users.filter((user) => user.blocked === true).length}
                        </h2>
                    </div>
                    <span>🚫</span>
                </div>

            </div>

            {/* USERS TABLE */}
            <div className="admin-table-container">

                <div className="users-section-heading">
                    <div>
                        <h3>All Users</h3>
                        <p>Manage and view your registered customers</p>
                    </div>

                    <span>{filteredUsers.length} Users</span>
                </div>

                {/* SEARCH */}
                <div className="users-search-box">
                    <span>⌕</span>
                    <input
                        type="text"
                        placeholder="Search by name, email or phone..."
                        value={searchTerm}
                        onChange={(e) =>
                            setSearchTerm(e.target.value)
                        }
                    />
                </div>

                {loading ? (
                    <p className="users-message">Loading users...</p>
                ) : error ? (
                    <p className="users-error">{error}</p>
                ) : (
                    <div className="admin-table-wrapper">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>City</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredUsers.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="no-users-found">
                                            No users found.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredUsers.map((user, index) => (
                                        <tr key={user.id}>
                                            <td>{index + 1}</td>
                                            <td>{user.name || "N/A"}</td>
                                            <td>{user.email || "N/A"}</td>
                                            <td>
                                                {user.phone ||
                                                    user.address?.phone ||
                                                    "N/A"}
                                            </td>
                                            <td>
                                                {user.address?.city || "N/A"}
                                            </td>
                                            <td>
                                                <span className={`user-status ${user.blocked ? "blocked" : "active"
                                                    }`}>
                                                    {user.blocked ? "Blocked" : "Active"}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="users-action-buttons">
                                                    <button
                                                        className="user-view-btn"
                                                        onClick={() =>
                                                            setSelectedUser(user)
                                                        }
                                                        title="View user"
                                                    >
                                                        View 👁
                                                    </button>

                                                    <button
                                                        className={user.blocked ? "user-unblock-btn" : "user-block-btn"}
                                                        onClick={() => handleToggleBlock(user)}
                                                    >
                                                        {user.blocked ? "Unblock ⊙" : "Block ⊘"}
                                                    </button>

                                                    <button
                                                        className="user-delete-btn"
                                                        onClick={() =>
                                                            handleDelete(user.id)
                                                        }
                                                    >
                                                        Delete ⌫
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* USER DETAILS MODAL */}
            {selectedUser && (
                <div
                    className="user-modal-overlay"
                    onClick={() => setSelectedUser(null)}
                >
                    <div
                        className="user-details-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="user-modal-header">
                            <h3>User Details</h3>
                            <button
                                onClick={() => setSelectedUser(null)}
                            >
                                ✕
                            </button>
                        </div>

                        <div className="user-details-content">
                            <h4>Personal Information</h4>

                            <div className="user-info-item">
                                <strong>Name</strong>
                                <span>{selectedUser.name || "N/A"}</span>
                            </div>

                            <div className="user-info-item">
                                <strong>Email</strong>
                                <span>{selectedUser.email || "N/A"}</span>
                            </div>

                            <div className="user-info-item">
                                <strong>Phone</strong>
                                <span>
                                    {selectedUser.phone ||
                                        selectedUser.address?.phone ||
                                        "N/A"}
                                </span>
                            </div>

                            <h4>Address Information</h4>

                            <div className="user-info-item">
                                <strong>Full Name</strong>
                                <span>{selectedUser.address?.fullName || "N/A"}</span>
                            </div>

                            <div className="user-info-item">
                                <strong>House</strong>
                                <span>{selectedUser.address?.house || "N/A"}</span>
                            </div>

                            <div className="user-info-item">
                                <strong>Street</strong>
                                <span>{selectedUser.address?.street || "N/A"}</span>
                            </div>

                            <div className="user-info-item">
                                <strong>Landmark</strong>
                                <span>{selectedUser.address?.landmark || "N/A"}</span>
                            </div>

                            <div className="user-info-item">
                                <strong>City</strong>
                                <span>{selectedUser.address?.city || "N/A"}</span>
                            </div>

                            <div className="user-info-item">
                                <strong>State</strong>
                                <span>{selectedUser.address?.state || "N/A"}</span>
                            </div>

                            <div className="user-info-item">
                                <strong>Pincode</strong>
                                <span>{selectedUser.address?.pincode || "N/A"}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

export default AdminUsers;
