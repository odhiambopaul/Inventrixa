"use strict";

const salesSearch = document.getElementById("salesSearch");
const salesTableBody = document.getElementById("salesTableBody");

function getCompletedSales() {
    try {
        const orders = JSON.parse(
            localStorage.getItem("inventrixaOrders") || "[]"
        );

        return Array.isArray(orders)
            ? orders.filter(order => order.status === "Completed")
            : [];
    } catch (error) {
        console.error("Could not load sales:", error);
        return [];
    }
}

function salesMoney(value) {
    return "KSh " + Number(value || 0).toLocaleString("en-KE");
}

function renderSales() {
    const sales = getCompletedSales();
    const term = salesSearch.value.trim().toLowerCase();

    const total = sales.reduce(
        (sum, order) => sum + Number(order.total || 0), 0
    );

    document.getElementById("salesCount").textContent = sales.length;
    document.getElementById("salesTotal").textContent = salesMoney(total);

    const filtered = sales.filter(order =>
        [order.id, order.date, order.customerName]
            .some(value => String(value ?? "").toLowerCase().includes(term))
    );

    salesTableBody.replaceChildren();

    if (!filtered.length) {
        const cell = salesTableBody.insertRow().insertCell();
        cell.colSpan = 5;
        cell.textContent = "No completed sales found.";
        return;
    }

    filtered.forEach(order => {
        const row = salesTableBody.insertRow();
        const itemCount = Array.isArray(order.items)
            ? order.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
            : 0;

        [
            order.id,
            order.date,
            order.customerName,
            itemCount,
            salesMoney(order.total)
        ].forEach(value => {
            row.insertCell().textContent = value ?? "";
        });
    });
}

salesSearch.addEventListener("input", renderSales);
renderSales();