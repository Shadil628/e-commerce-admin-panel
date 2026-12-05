
import { useEffect, useState } from "react";
import api from "../../services/api";
import "../css/AdminPages.css";

function AdminOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [filterStatus, setFilterStatus] = useState("All");
    const [selectedOrder, setSelectedOrder] = useState(null);

    // Fetch all orders
    const fetchOrders = async () => {
        try {
            setLoading(true);
            const response = await api.get("/orders");
            setOrders(response.data);
            setError("");
        } catch (err) {
            setError("Unable to load orders.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    // Update order status
    const updateOrderStatus = async (orderId, newStatus) => {
        try {
            await api.patch(`/orders/${orderId}`, {
                status: newStatus
            });

            setOrders((prevOrders) =>
                prevOrders.map((order) =>
                    String(order.id) === String(orderId)
                        ? { ...order, status: newStatus }
                        : order
                )
            );

            if (selectedOrder?.id === orderId) {
                setSelectedOrder((prev) => ({
                    ...prev,
                    status: newStatus
                }));
            }
        } catch (err) {
            alert("Unable to update order status.");
        }
    };
    // Delete order
    const deleteOrder = async (orderId) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this order?"
        );

        if (!confirmDelete) return;

        try {
            await api.delete(`/orders/${orderId}`);

            setOrders((prevOrders) =>
                prevOrders.filter(
                    (order) => String(order.id) !== String(orderId)
                )
            );

            if (String(selectedOrder?.id) === String(orderId)) {
                setSelectedOrder(null);
            }

            alert("Order deleted successfully!");
        } catch (err) {
            alert("Unable to delete order.");
        }
    };

    // Search and filter
    const filteredOrders = orders.filter((order) => {
        const customerName =
            order.shippingAddress?.fullName || "";

        const matchesSearch =
            String(order.id).toLowerCase().includes(searchTerm.toLowerCase()) ||
            customerName.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus =
            filterStatus === "All" || order.status === filterStatus;

        return matchesSearch && matchesStatus;
    });

    const totalOrders = orders.length;

    const getCount = (status) =>
        orders.filter((order) => order.status === status).length;

    const formatDate = (date) =>
        new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });

    const formatPrice = (price) =>
        Number(price || 0).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        });

    return (
        <div className="admin-page">

            {/* PAGE HEADER */}
            <div className="admin-page-header">
                <h2>Orders Management</h2>
                <p>View and manage your customer orders.</p>
            </div>

            {/* ORDER SUMMARY */}
            <div className="order-summary-grid">
                <div className="order-summary-card total-card">
                    <h3>{totalOrders}</h3>
                    <p>Total Orders</p>
                </div>

                <div className="order-summary-card placed-card">
                    <h3>{getCount("Placed")}</h3>
                    <p>Placed</p>
                </div>

                <div className="order-summary-card processing-card">
                    <h3>{getCount("Processing")}</h3>
                    <p>Processing</p>
                </div>

                <div className="order-summary-card shipped-card">
                    <h3>{getCount("Shipped")}</h3>
                    <p>Shipped</p>
                </div>

                <div className="order-summary-card delivered-card">
                    <h3>{getCount("Delivered")}</h3>
                    <p>Delivered</p>
                </div>

                <div className="order-summary-card" cancelled-card>
                    <h3>{getCount("Cancelled")}</h3>
                    <p>Cancelled</p>
                </div>
            </div>

            {/* ORDERS TABLE */}
            <div className="admin-table-container">
                <h3>All Orders ({filteredOrders.length})</h3>

                <div className="orders-toolbar">
                    <input
                        type="text"
                        placeholder="Search by order ID or customer..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />

                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                    >
                        <option value="All">All Orders</option>
                        <option value="Placed">Placed</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                    </select>
                </div>

                {loading ? (
                    <p>Loading orders...</p>
                ) : error ? (
                    <p>{error}</p>
                ) : filteredOrders.length === 0 ? (
                    <p>No orders found.</p>
                ) : (
                    <div className="admin-table-wrapper">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Customer</th>
                                    <th>Date</th>
                                    <th>Items</th>
                                    <th>Total</th>
                                    <th>Payment</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredOrders.map((order) => (
                                    <tr key={order.id}>
                                        <td>#{order.id}</td>

                                        <td>
                                            {order.shippingAddress?.fullName || "N/A"}
                                        </td>

                                        <td>{formatDate(order.date)}</td>

                                        <td>{order.items?.length || 0}</td>

                                        <td>{formatPrice(order.total)}</td>

                                        <td>
                                            {order.paymentMethod || "N/A"}
                                        </td>

                                        <td>
                                            <select
                                                className="order-status-select"
                                                value={order.status || "Placed"}
                                                onChange={(e) =>
                                                    updateOrderStatus(
                                                        order.id,
                                                        e.target.value
                                                    )
                                                }
                                            >
                                                <option value="Placed">Placed</option>
                                                <option value="Processing">Processing</option>
                                                <option value="Shipped">Shipped</option>
                                                <option value="Delivered">Delivered</option>
                                                <option value="Cancelled">Cancelled</option>
                                            </select>
                                        </td>

                                        <td>
                                            <div className="order-action-buttons">
                                                <button
                                                    className="order-view-btn"
                                                    onClick={() => setSelectedOrder(order)}
                                                >
                                                    View
                                                </button>

                                                <button
                                                    className="order-delete-btn"
                                                    onClick={() => deleteOrder(order.id)}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* ORDER DETAILS MODAL */}
            {selectedOrder && (
                <div className="order-modal-overlay">
                    <div className="order-modal">

                        <div className="order-modal-header">
                            <h3>Order Details</h3>
                            <button
                                onClick={() => setSelectedOrder(null)}
                            >
                                ×
                            </button>
                        </div>

                        <p><strong>Order ID:</strong> #{selectedOrder.id}</p>
                        <p><strong>Customer:</strong> {selectedOrder.shippingAddress?.fullName}</p>
                        <p><strong>Email:</strong> {selectedOrder.shippingAddress?.email}</p>
                        <p><strong>Phone:</strong> {selectedOrder.shippingAddress?.phone}</p>
                        <p><strong>Date:</strong> {formatDate(selectedOrder.date)}</p>

                        <h4>Ordered Products</h4>

                        {selectedOrder.items?.map((item, index) => (
                            <div className="order-product-item" key={`${item.id}-${index}`}>
                                <img src={item.image} alt={item.title} />

                                <div>
                                    <strong>{item.title}</strong>
                                    <p>{item.brand}</p>
                                    <p>Quantity: {item.quantity}</p>
                                    <p>{formatPrice(item.price)}</p>
                                </div>
                            </div>
                        ))}

                        <h4>Shipping Address</h4>

                        <p>
                            {selectedOrder.shippingAddress?.house},
                            {" "}{selectedOrder.shippingAddress?.street},
                            {" "}{selectedOrder.shippingAddress?.landmark}
                        </p>

                        <p>
                            {selectedOrder.shippingAddress?.city},
                            {" "}{selectedOrder.shippingAddress?.state}
                            {" - "}{selectedOrder.shippingAddress?.pincode}
                        </p>

                        <h4>Payment Details</h4>

                        <p>
                            <strong>Method:</strong> {selectedOrder.paymentMethod}
                        </p>

                        <p>
                            <strong>Payment Status:</strong> {selectedOrder.paymentStatus}
                        </p>

                        <p>
                            <strong>Subtotal:</strong> {formatPrice(selectedOrder.subtotal)}
                        </p>

                        <p>
                            <strong>Delivery:</strong> {formatPrice(selectedOrder.deliveryCharge)}
                        </p>

                        <p>
                            <strong>Discount:</strong> {formatPrice(selectedOrder.discount)}
                        </p>

                        <h3>Total: {formatPrice(selectedOrder.total)}</h3>

                    </div>
                </div>
            )}

        </div>
    );
}

export default AdminOrders;
