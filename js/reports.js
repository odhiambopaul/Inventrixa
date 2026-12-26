
"use strict";

const REPORT_PRODUCT_KEY = "inventrixaProducts";
const REPORT_ORDER_KEY = "inventrixaOrders";

function readReportData(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error("Report data error:", error);
        return [];
    }
}

function reportMoney(value) {
    return "KSh " + Number(value || 0).toLocaleString("en-KE");
}

function getReportData() {
    const products = readReportData(REPORT_PRODUCT_KEY);
    const orders = readReportData(REPORT_ORDER_KEY);

    const completedOrders = orders.filter(
        order => order.status === "Completed"
    );

    const revenue = completedOrders.reduce(
        (sum, order) => sum + Number(order.total || 0), 0
    );

    const lowStock = products.filter(product =>
        Number(product.quantity) <= Number(product.minimumStock)
    );

    return { products, orders, completedOrders, revenue, lowStock };
}

function updateReportCards(data) {
    document.getElementById("reportRevenue").textContent =
        reportMoney(data.revenue);

    document.getElementById("reportOrders").textContent =
        data.completedOrders.length;

    document.getElementById("reportProducts").textContent =
        data.products.length;

    document.getElementById("reportLowStock").textContent =
        data.lowStock.length;
}

function renderInventoryReport(products) {
    const tbody = document.getElementById("inventoryReportRows");
    const search = document.getElementById("reportSearch")
        .value.trim().toLowerCase();

    tbody.replaceChildren();

    const filtered = products.filter(product =>
        [product.name, product.category]
            .some(value => String(value ?? "").toLowerCase().includes(search))
    );

    if (!filtered.length) {
        const row = tbody.insertRow();
        const cell = row.insertCell();
        cell.colSpan = 5;
        cell.textContent = "No matching products found.";
        return;
    }

    filtered.forEach(product => {
        const row = tbody.insertRow();

        const quantity = Number(product.quantity || 0);
        const minimum = Number(product.minimumStock || 0);

        const status = quantity <= minimum ? "Low Stock" : "In Stock";

        [
            product.name,
            product.category,
            quantity,
            minimum,
            status
        ].forEach((value, index) => {
            const cell = row.insertCell();
            cell.textContent = value ?? "";

            if (index === 4) {
                cell.className = status === "Low Stock"
                    ? "report-status-low"
                    : "report-status-good";
            }
        });
    });
}

function renderRevenueChart(orders) {
    const labels = [];
    const values = [];

    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setHours(0, 0, 0, 0);
        date.setDate(date.getDate() - i);

        const dateKey = [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
        ].join("-");

        labels.push(date.toLocaleDateString("en-KE", {
            weekday: "short"
        }));

        const dailyRevenue = orders
            .filter(order => order.date === dateKey)
            .reduce((sum, order) => sum + Number(order.total || 0), 0);

        values.push(dailyRevenue);
    }

    new Chart(document.getElementById("revenueChart"), {
        type: "line",
        data: {
            labels,
            datasets: [{
                label: "Revenue (KSh)",
                data: values,
                borderColor: "#2563eb",
                backgroundColor: "rgba(37, 99, 235, 0.12)",
                fill: true,
                tension: 0.4,
                borderWidth: 3,
                pointRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

function renderProductsChart(orders) {
    const quantities = {};

    orders.forEach(order => {
        (order.items || []).forEach(item => {
            const name = item.productName || "Unknown Product";
            quantities[name] =
                (quantities[name] || 0) + Number(item.quantity || 0);
        });
    });

    const bestProducts = Object.entries(quantities)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

    new Chart(document.getElementById("productsChart"), {
        type: "bar",
        data: {
            labels: bestProducts.map(item => item[0]),
            datasets: [{
                label: "Units Sold",
                data: bestProducts.map(item => item[1]),
                backgroundColor: "#8b5cf6",
                borderRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

function initializeReports() {
    const data = getReportData();

    updateReportCards(data);
    renderInventoryReport(data.products);
    renderRevenueChart(data.completedOrders);
    renderProductsChart(data.completedOrders);
}

document.getElementById("reportSearch")
    .addEventListener("input", () => {
        renderInventoryReport(readReportData(REPORT_PRODUCT_KEY));
    });

initializeReports();
