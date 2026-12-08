
"use strict";

// =====================================
// INVENTORY MOVEMENT MANAGEMENT
// =====================================

const MOVEMENT_KEY = "inventrixaMovements";

const movementForm = document.getElementById("movementForm");
const movementProduct = document.getElementById("movementProduct");
const movementType = document.getElementById("movementType");
const movementQuantity = document.getElementById("movementQuantity");
const movementReason = document.getElementById("movementReason");
const movementMessage = document.getElementById("movementMessage");

const movementTableBody =
    document.getElementById("movementTableBody");

const movementSearch =
    document.getElementById("movementSearch");

function getMovements() {
    try {
        const saved = localStorage.getItem(MOVEMENT_KEY);

        if (saved === null) return [];

        const movements = JSON.parse(saved);

        return Array.isArray(movements) ? movements : [];

    } catch (error) {
        console.error("Could not load movements:", error);
        return [];
    }
}

function saveMovements(movements) {
    try {
        localStorage.setItem(
            MOVEMENT_KEY,
            JSON.stringify(movements)
        );

        return true;

    } catch (error) {
        console.error("Could not save movements:", error);
        return false;
    }
}

// =====================================
// PRODUCT DROPDOWN
// =====================================

function loadMovementProducts() {

    const products = getProducts();

    movementProduct.replaceChildren();

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "Choose a product";

    movementProduct.appendChild(defaultOption);

    products.forEach(product => {

        const option = document.createElement("option");

        option.value = product.id;

        option.textContent =
            `${product.name} (Available: ${product.quantity})`;

        movementProduct.appendChild(option);
    });
}

// =====================================
// MOVEMENT TYPE INSTRUCTIONS
// =====================================

movementType.addEventListener("change", function () {

    const hint = document.getElementById("quantityHint");

    const hints = {
        in: "Enter the number of units received.",
        out: "Enter the number of units leaving inventory.",
        adjustment: "Enter the actual physical stock count."
    };

    hint.textContent = hints[this.value];
});

// =====================================
// RECORD STOCK MOVEMENT
// =====================================

movementForm.addEventListener("submit", function (event) {

    event.preventDefault();

    movementMessage.textContent = "";

    const productId = Number(movementProduct.value);
    const type = movementType.value;
    const quantity = Number(movementQuantity.value);
    const reason = movementReason.value;

    if (!productId || !["in", "out", "adjustment"].includes(type)) {
        movementMessage.textContent = "Please select a valid product and movement type.";
        return;
    }

    if (!Number.isSafeInteger(quantity) || quantity < 1) {
        movementMessage.textContent = "Enter a valid whole number greater than zero.";
        return;
    }

    if (!reason) {
        movementMessage.textContent = "Please select a reason.";
        return;
    }

    const products = getProducts();

    const product = products.find(
        item => Number(item.id) === productId
    );

    if (!product) {
        movementMessage.textContent = "Selected product was not found.";
        return;
    }

    const previousQuantity = Number(product.quantity);

    if (!Number.isSafeInteger(previousQuantity) || previousQuantity < 0) {
        movementMessage.textContent = "Product stock data is invalid.";
        return;
    }

    let newQuantity;

    if (type === "in") {

        newQuantity = previousQuantity + quantity;

    } else if (type === "out") {

        if (quantity > previousQuantity) {
            movementMessage.textContent =
                `Insufficient stock. Available quantity: ${previousQuantity}.`;
            return;
        }

        newQuantity = previousQuantity - quantity;

    } else {

        newQuantity = quantity;
    }

    if (!Number.isSafeInteger(newQuantity) || newQuantity < 0) {
        movementMessage.textContent = "The resulting stock quantity is invalid.";
        return;
    }

    const change = newQuantity - previousQuantity;

    if (change === 0) {
        movementMessage.textContent = "The adjustment does not change the stock quantity.";
        return;
    }

    const movement = {
        id: Date.now().toString() + "-" + Math.random().toString(36).slice(2, 8),
        productId: product.id,
        productName: product.name,
        type,
        quantity: Math.abs(change),
        change,
        previousQuantity,
        newQuantity,
        reason,
        date: new Date().toISOString()
    };

    const updatedProducts = products.map(item =>
        Number(item.id) === productId
            ? { ...item, quantity: newQuantity }
            : item
    );

    // Save movement first. Roll it back if product saving fails.
    const previousMovements = getMovements();
    const updatedMovements = [movement, ...previousMovements];

    if (!saveMovements(updatedMovements)) {
        movementMessage.textContent =
            "Could not save movement history. Stock was not changed.";
        return;
    }

    if (!saveProducts(updatedProducts)) {

        saveMovements(previousMovements);

        movementMessage.textContent =
            "Could not update product stock. Please try again.";

        return;
    }

    movementMessage.textContent =
        `${product.name} stock updated successfully!`;

    movementMessage.style.color = "#059669";

    movementForm.reset();

    document.getElementById("quantityHint").textContent =
        "Enter the number of units received.";

    loadMovementProducts();
    renderMovementHistory();
    updateMovementSummary();

});

// =====================================
// MOVEMENT HISTORY
// =====================================

function renderMovementHistory(searchTerm = "") {

    const movements = getMovements();

    const term = searchTerm.trim().toLowerCase();

    const filtered = movements.filter(movement =>

        String(movement.productName).toLowerCase().includes(term) ||
        String(movement.type).toLowerCase().includes(term) ||
        String(movement.reason).toLowerCase().includes(term)

    );

    movementTableBody.replaceChildren();

    if (filtered.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 7;
        cell.textContent = "No movement records found.";

        row.appendChild(cell);
        movementTableBody.appendChild(row);

        return;
    }

    filtered.forEach(movement => {

        const row = document.createElement("tr");

        const date = new Date(movement.date);

        const values = [
            Number.isNaN(date.getTime())
                ? "Invalid date"
                : date.toLocaleString("en-KE"),

            movement.productName,

            movement.type === "in"
                ? "Stock In"
                : movement.type === "out"
                    ? "Stock Out"
                    : "Adjustment",

            movement.quantity,

            movement.previousQuantity,

            movement.newQuantity,

            movement.reason
        ];

        values.forEach((value, index) => {

            const cell = document.createElement("td");

            cell.textContent = value;

            if (index === 2) {
                cell.classList.add(
                    movement.type === "in"
                        ? "movement-in"
                        : movement.type === "out"
                            ? "movement-out"
                            : "movement-adjustment"
                );
            }

            row.appendChild(cell);
        });

        movementTableBody.appendChild(row);

    });
}

// =====================================
// MOVEMENT SUMMARY
// =====================================

function updateMovementSummary() {

    const movements = getMovements();

    document.getElementById("totalMovements").textContent =
        movements.length;

    document.getElementById("stockInCount").textContent =
        movements.filter(item => item.type === "in").length;

    document.getElementById("stockOutCount").textContent =
        movements.filter(item => item.type === "out").length;
}

// =====================================
// SEARCH MOVEMENT HISTORY
// =====================================

movementSearch.addEventListener("input", function () {

    renderMovementHistory(this.value);

});

// =====================================
// INITIALIZE PAGE
// =====================================

loadMovementProducts();
renderMovementHistory();
updateMovementSummary();
