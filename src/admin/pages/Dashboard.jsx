
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { fetchDashboardData } from "../../redux/slices/dashboardSlice";

import "../css/Dashboard.css";

const Dashboard = () => {
    const dispatch = useDispatch();

    const {
        products = [],
        users = [],
        orders = [],
        loading,
        error
    } = useSelector((state) => state.dashboard);

    const [graphType, setGraphType] = useState("income");
    const [period, setPeriod] = useState("monthly");
    const [selectedProduct, setSelectedProduct] = useState("all");

    useEffect(() => {
        dispatch(fetchDashboardData());
    }, [dispatch]);

    // Exclude cancelled orders from revenue and sales
    const validOrders = useMemo(
        () => orders.filter(
            (order) =>
                String(order.status || "").toLowerCase() !== "cancelled"
        ),
        [orders]
    );

    // Format currency
    const formatMoney = (amount) =>
        Number(amount || 0).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        });

    // Dashboard calculations
    const totalIncome = validOrders.reduce(
        (total, order) => total + Number(order.total || 0),
        0
    );

    const totalStockUnits = products.reduce(
        (total, product) => total + Number(product.stock || 0),
        0
    );

    const totalStockValue = products.reduce(
        (total, product) =>
            total +
            Number(product.price || 0) *
            Number(product.stock || 0),
        0
    );

    const lowStockProducts = products.filter(
        (product) => Number(product.stock || 0) <= 5
    );

    // Get product-wise sales and income
    const productPerformance = useMemo(() => {
        const performance = {};

        validOrders.forEach((order) => {
            (order.items || []).forEach((item) => {
                const key = String(item.id || item.title);

                if (!performance[key]) {
                    performance[key] = {
                        id: key,
                        name: item.title || "Unknown Product",
                        sales: 0,
                        income: 0
                    };
                }

                const quantity = Number(item.quantity || 0);

                performance[key].sales += quantity;
                performance[key].income +=
                    Number(item.price || 0) * quantity;
            });
        });

        return Object.values(performance);
    }, [validOrders]);

    // Generate income graph data
    const incomeGraphData = useMemo(() => {
        const now = new Date();
        const data = [];

        if (period === "daily") {
            for (let i = 6; i >= 0; i--) {
                const date = new Date(now);
                date.setDate(now.getDate() - i);

                const key = date.toDateString();

                const amount = validOrders
                    .filter((order) =>
                        order.date &&
                        new Date(order.date).toDateString() === key
                    )
                    .reduce(
                        (sum, order) => sum + Number(order.total || 0),
                        0
                    );

                data.push({
                    label: date.toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short"
                    }),
                    value: amount
                });
            }
        } else if (period === "monthly") {
            for (let i = 0; i < 12; i++) {
                const month = new Date(now.getFullYear(), i, 1);

                const amount = validOrders
                    .filter((order) => {
                        if (!order.date) return false;

                        const date = new Date(order.date);

                        return (
                            date.getFullYear() === now.getFullYear() &&
                            date.getMonth() === i
                        );
                    })
                    .reduce(
                        (sum, order) => sum + Number(order.total || 0),
                        0
                    );

                data.push({
                    label: month.toLocaleDateString("en-IN", {
                        month: "short"
                    }),
                    value: amount
                });
            }
        } else {
            for (let i = 4; i >= 0; i--) {
                const year = now.getFullYear() - i;

                const amount = validOrders
                    .filter((order) =>
                        order.date &&
                        new Date(order.date).getFullYear() === year
                    )
                    .reduce(
                        (sum, order) => sum + Number(order.total || 0),
                        0
                    );

                data.push({
                    label: String(year),
                    value: amount
                });
            }
        }

        return data;
    }, [validOrders, period]);

    // Generate product graph data
    const productGraphData = useMemo(() => {
        let data = [];

        if (graphType === "stock") {
            data = products.map((product) => ({
                id: String(product.id),
                label: product.title || product.name || "Product",
                value: Number(product.stock || 0)
            }));
        } else {
            data = productPerformance.map((product) => ({
                id: product.id,
                label: product.name,
                value:
                    graphType === "sales"
                        ? product.sales
                        : product.income
            }));
        }

        if (selectedProduct !== "all") {
            data = data.filter(
                (item) => item.id === selectedProduct
            );
        }

        return data
            .sort((a, b) => b.value - a.value)
            .slice(0, selectedProduct === "all" ? 8 : 1);
    }, [products, productPerformance, graphType, selectedProduct]);

    const graphData =
        graphType === "income"
            ? incomeGraphData
            : productGraphData;

    const maximumValue = Math.max(
        ...graphData.map((item) => item.value),
        1
    );

    const graphTitle = {
        income: "Income Overview",
        sales: "Product-wise Sales",
        stock: "Product-wise Stock",
        "product-income": "Product-wise Income"
    };

    const graphUnit =
        graphType === "stock"
            ? "Units"
            : graphType === "sales"
                ? "Sold"
                : "Income";

    const getStatus = (status) => status || "Placed";

    if (loading) {
        return <p>Loading dashboard...</p>;
    }

    if (error) {
        return <p className="dashboard-error">{error}</p>;
    }

    const cards = [
        {
            title: "Total Products",
            count: products.length,
            icon: "📦",
            className: "products-stat"
        },
        {
            title: "Total Users",
            count: users.length,
            icon: "👥",
            className: "users-stat"
        },
        {
            title: "Total Orders",
            count: orders.length,
            icon: "🛍️",
            className: "orders-stat"
        },
        {
            title: "Total Income",
            count: `₹${totalIncome.toLocaleString("en-IN")}`,
            icon: "💰",
            className: "income-stat"
        }, ,
        {
            title: "Total Stock Value",
            count: formatMoney(totalStockValue),
            icon: "💎",
            className: "stock-value-stat"
        },
        {
            title: "Stock Units",
            count: totalStockUnits.toLocaleString("en-IN"),
            icon: "📊",
            className: "stock-units-stat"
        }
    ];

    return (
        <div className="dashboard-page">

            {/* WELCOME */}
            <div className="dashboard-welcome">
                <h2>Welcome Back, Admin!</h2>
                <p>Here's what's happening with your store today.</p>
            </div>

            {/* SUMMARY CARDS */}
            <div className="dashboard-cards">
                {cards.map((card) => (
                    <div
                        className={`dashboard-card ${card.className}`}
                        key={card.title}
                    >
                        <div>
                            <p>{card.title}</p>
                            <h2>{card.count}</h2>
                        </div>

                        <span>{card.icon}</span>
                    </div>
                ))}
            </div>

            {/* ANALYTICS GRAPH */}
            <div className="dashboard-section analytics-section">

                <div className="analytics-header">
                    <div>
                        <h3>Store Analytics</h3>
                        <p>Track your income, sales and inventory.</p>
                    </div>

                    <div className="analytics-controls">

                        <select
                            value={graphType}
                            onChange={(e) => {
                                setGraphType(e.target.value);
                                setSelectedProduct("all");
                            }}
                        >
                            <option value="income">Income Overview</option>
                            <option value="sales">Product-wise Sales</option>
                            <option value="product-income">
                                Product-wise Income
                            </option>
                            <option value="stock">Product-wise Stock</option>
                        </select>

                        {graphType === "income" ? (
                            <select
                                value={period}
                                onChange={(e) => setPeriod(e.target.value)}
                            >
                                <option value="daily">Daily</option>
                                <option value="monthly">Monthly</option>
                                <option value="yearly">Yearly</option>
                            </select>
                        ) : (
                            <select
                                value={selectedProduct}
                                onChange={(e) =>
                                    setSelectedProduct(e.target.value)
                                }
                            >
                                <option value="all">All Products</option>

                                {(graphType === "stock"
                                    ? products
                                    : productPerformance
                                ).map((product) => (
                                    <option
                                        key={product.id}
                                        value={String(product.id)}
                                    >
                                        {product.title || product.name}
                                    </option>
                                ))}
                            </select>
                        )}

                    </div>
                </div>

                <div className="analytics-chart-heading">
                    <h4>{graphTitle[graphType]}</h4>

                    <span>
                        {graphType === "income" ||
                            graphType === "product-income"
                            ? "Amount in ₹"
                            : "Quantity"}
                    </span>
                </div>

                {graphData.length === 0 ? (
                    <p className="dashboard-empty">
                        No data available for this graph.
                    </p>
                ) : (
                    <div className="analytics-chart">
                        {graphData.map((item, index) => {
                            const height =
                                item.value > 0
                                    ? Math.max(
                                        (item.value / maximumValue) * 100,
                                        4
                                    )
                                    : 0;

                            return (
                                <div
                                    className="analytics-bar-item"
                                    key={`${item.id || item.label}-${index}`}
                                >
                                    <span className="analytics-bar-value">
                                        {graphType === "income" ||
                                            graphType === "product-income"
                                            ? formatMoney(item.value)
                                            : item.value.toLocaleString("en-IN")}
                                    </span>

                                    <div className="analytics-bar-area">
                                        <div
                                            className={`analytics-bar ${graphType === "stock"
                                                ? "stock-bar"
                                                : "income-bar"
                                                }`}
                                            style={{
                                                height: `${height}%`
                                            }}
                                            title={`${item.label}: ${item.value}`}
                                        />
                                    </div>

                                    <span className="analytics-bar-label">
                                        {item.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                )}

            </div>

            {/* RECENT ORDERS */}
            <div className="dashboard-section">
                <h3>Recent Orders</h3>

                {orders.length === 0 ? (
                    <p className="dashboard-empty">No Orders Found</p>
                ) : (
                    <div className="dashboard-table-wrapper">
                        <table className="dashboard-table">
                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Customer</th>
                                    <th>Total</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {orders.slice(-5).reverse().map((order) => (
                                    <tr key={order.id}>
                                        <td>#{order.id}</td>
                                        <td>
                                            {order.shippingAddress?.fullName ||
                                                order.userName ||
                                                order.name ||
                                                order.userId ||
                                                "Customer"}
                                        </td>
                                        <td>{formatMoney(order.total || order.totalAmount)}</td>
                                        <td>{getStatus(order.status)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* LOW STOCK PRODUCTS */}
            <div className="dashboard-section low-stock-section">
                <h3>Low Stock Products</h3>

                {lowStockProducts.length === 0 ? (
                    <p className="dashboard-empty">
                        All products have sufficient stock.
                    </p>
                ) : (
                    <div className="dashboard-table-wrapper">
                        <table className="dashboard-table">
                            <thead>
                                <tr>
                                    <th>Product Name</th>
                                    <th>Category</th>
                                    <th>Available Stock</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {lowStockProducts.map((product) => (
                                    <tr key={product.id}>
                                        <td>{product.title || product.name}</td>
                                        <td>{product.category || "N/A"}</td>
                                        <td>{product.stock}</td>
                                        <td>
                                            <span className="low-stock-badge">
                                                Low Stock
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

        </div>
    );
};

export default Dashboard;
