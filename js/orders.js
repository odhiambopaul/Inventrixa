
"use strict";

// =====================================
// INVENTRIXA ORDER MANAGEMENT
// =====================================

const ORDER_KEY = "inventrixaOrders";
const ORDER_MOVEMENT_KEY = "inventrixaMovements";

// DOM ELEMENTS
const orderForm = document.getElementById("orderForm");
const orderFormSection = document.getElementById("orderFormSection");
const orderCustomer = document.getElementById("orderCustomer");
const orderDate = document.getElementById("orderDate");
const orderStatus = document.getElementById("orderStatus");
const orderItemsContainer = document.getElementById("orderItemsContainer");
const orderTotal = document.getElementById("orderTotal");
const orderNotes = document.getElementById("orderNotes");
const orderMessage = document.getElementById("orderMessage");
const orderTableBody = document.getElementById("orderTableBody");
const orderSearch = document.getElementById("orderSearch");
const orderStatusFilter = document.getElementById("orderStatusFilter");

// =====================================
// STORAGE FUNCTIONS
// =====================================

function getOrders() {
    try {
        const saved = localStorage.getItem(ORDER_KEY);

        if (saved === null) return [];

        const orders = JSON.parse(saved);
        return Array.isArray(orders) ? orders : [];

    } catch (error) {
        console.error("Could not load orders:", error);
        return [];
    }
}

function saveOrders(orders) {
    try {
        localStorage.setItem(ORDER_KEY, JSON.stringify(orders));
        return true;

    } catch (error) {
        console.error("Could not save orders:", error);
        return false;
    }
}

function getOrderMovements() {
    try {
        const saved = localStorage.getItem(ORDER_MOVEMENT_KEY);

        if (saved === null) return [];

        const movements = JSON.parse(saved);
        return Array.isArray(movements) ? movements : [];

    } catch (error) {
        console.error("Could not load stock movements:", error);
        return [];
    }
}

// =====================================
// GENERAL HELPERS
// =====================================

function orderMoney(amount) {
    return "KSh " + Number(amount).toLocaleString("en-KE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function getTodayDate() {
    const today = new Date();
    const offset = today.getTimezoneOffset();

    return new Date(today.getTime() - offset * 60000)
        .toISOString()
        .slice(0, 10);
}

function showOrderMessage(message, success = false) {
    orderMessage.textContent = message;
    orderMessage.style.color = success ? "#15803d" : "#dc2626";
}

function getNextOrderId(orders) {
    return orders.reduce((maximum, order) => {
        const numericId = Number(order.id);

        return Number.isSafeInteger(numericId)
            ? Math.max(maximum, numericId)
            : maximum;
    }, 0) + 1;
}

// =====================================
// LOAD CUSTOMERS
// =====================================

function loadOrderCustomers() {
    let customers = [];

    try {
        const saved = JSON.parse(
            localStorage.getItem("inventrixaCustomers")
        );

        customers = Array.isArray(saved) ? saved : [];

    } catch (error) {
        console.error("Could not load customers:", error);
    }

    orderCustomer.replaceChildren();

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "Choose a customer";
    orderCustomer.appendChild(defaultOption);

    customers.forEach(customer => {
        const option = document.createElement("option");

        option.value = customer.id;
        option.textContent = `${customer.name} (${customer.phone})`;

        orderCustomer.appendChild(option);
    });
}

// =====================================
// ORDER FORM CONTROLS
// =====================================

function showOrderForm() {
    orderForm.reset();

    orderForm.querySelector("#orderId").value = "";

    orderDate.value = getTodayDate();
    orderStatus.value = "Pending";

    orderFormSection.style.display = "block";
    orderMessage.textContent = "";

    orderItemsContainer.replaceChildren();
    addOrderItem();

    document.getElementById("orderFormTitle").textContent =
        "Create New Order";

    document.getElementById("orderSaveBtn").textContent =
        "Save Order";

    orderFormSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function hideOrderForm() {
    orderForm.reset();
    orderItemsContainer.replaceChildren();
    orderFormSection.style.display = "none";
    orderMessage.textContent = "";
}

document.getElementById("showOrderForm")
    .addEventListener("click", showOrderForm);

document.getElementById("cancelOrderForm")
    .addEventListener("click", hideOrderForm);

document.getElementById("addOrderItem")
    .addEventListener("click", addOrderItem);

// =====================================
// ADD PRODUCTS TO ORDER
// =====================================

function addOrderItem() {
    const products = getProducts();

    if (products.length === 0) {
        showOrderMessage(
            "No products are available. Add products to inventory first."
        );
        return;
    }

    const row = document.createElement("div");
    row.className = "order-item-row";

    const productField = document.createElement("div");
    productField.className = "order-item-field";

    const productLabel = document.createElement("label");
    productLabel.textContent = "Product";

    const productSelect = document.createElement("select");
    productSelect.className = "order-product";
    productSelect.required = true;

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "Choose product";

    productSelect.appendChild(defaultOption);

    products.forEach(product => {
        const option = document.createElement("option");

        option.value = product.id;
        option.textContent =
            `${product.name} (Stock: ${product.quantity})`;

        productSelect.appendChild(option);
    });

    productField.append(productLabel, productSelect);

    const quantityField = document.createElement("div");
    quantityField.className = "order-item-field";

    const quantityLabel = document.createElement("label");
    quantityLabel.textContent = "Quantity";

    const quantityInput = document.createElement("input");
    quantityInput.type = "number";
    quantityInput.className = "order-quantity";
    quantityInput.min = "1";
    quantityInput.step = "1";
    quantityInput.value = "1";
    quantityInput.required = true;

    quantityField.append(quantityLabel, quantityInput);

    const priceField = document.createElement("div");
    priceField.className = "order-item-field";

    const priceLabel = document.createElement("label");
    priceLabel.textContent = "Unit Price (KSh)";

    const priceInput = document.createElement("input");
    priceInput.type = "number";
    priceInput.className = "order-price";
    priceInput.min = "0";
    priceInput.step = "0.01";
    priceInput.readOnly = true;
    priceInput.placeholder = "0.00";

    priceField.append(priceLabel, priceInput);

    const subtotalField = document.createElement("div");
    subtotalField.className = "order-item-field";

    const subtotalLabel = document.createElement("label");
    subtotalLabel.textContent = "Subtotal";

    const subtotalInput = document.createElement("input");
    subtotalInput.className = "order-subtotal";
    subtotalInput.readOnly = true;
    subtotalInput.value = "KSh 0.00";

    subtotalField.append(subtotalLabel, subtotalInput);

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "order-remove-item";
    removeButton.innerHTML = '<i class="fa-solid fa-trash"></i>';
    removeButton.title = "Remove product";

    removeButton.addEventListener("click", () => {
        row.remove();
        calculateOrderTotal();
    });

    productSelect.addEventListener("change", function () {
        const selectedProduct = products.find(
            product => String(product.id) === this.value
        );

        priceInput.value = selectedProduct
            ? Number(selectedProduct.sellingPrice)
            : "";

        calculateOrderTotal();
    });

    quantityInput.addEventListener("input", calculateOrderTotal);

    row.append(
        productField,
        quantityField,
        priceField,
        subtotalField,
        removeButton
    );

    orderItemsContainer.appendChild(row);
}

// =====================================
// CALCULATE ORDER TOTAL
// =====================================

function calculateOrderTotal() {
    let total = 0;

    const rows = orderItemsContainer.querySelectorAll(
        ".order-item-row"
    );

    rows.forEach(row => {
        const quantity = Number(
            row.querySelector(".order-quantity").value
        );

        const price = Number(
            row.querySelector(".order-price").value
        );

        const subtotal =
            Number.isSafeInteger(quantity) &&
                quantity > 0 &&
                Number.isFinite(price) &&
                price >= 0
                ? quantity * price
                : 0;

        row.querySelector(".order-subtotal").value =
            orderMoney(subtotal);

        total += subtotal;
    });

    orderTotal.textContent = orderMoney(total);
}

// =====================================
// COLLECT AND VALIDATE ORDER ITEMS
// =====================================

function collectOrderItems() {
    const rows = orderItemsContainer.querySelectorAll(
        ".order-item-row"
    );

    const products = getProducts();
    const items = [];
    const selectedIds = new Set();

    for (const row of rows) {
        const productId = row.querySelector(".order-product").value;

        const quantity = Number(
            row.querySelector(".order-quantity").value
        );

        if (!productId) {
            throw new Error("Please select a product for every order item.");
        }

        if (!Number.isSafeInteger(quantity) || quantity < 1) {
            throw new Error("Enter a valid whole-number quantity.");
        }

        if (selectedIds.has(String(productId))) {
            throw new Error(
                "A product can only appear once in an order. Update its quantity instead."
            );
        }

        selectedIds.add(String(productId));

        const product = products.find(
            item => String(item.id) === String(productId)
        );

        if (!product) {
            throw new Error("One of the selected products no longer exists.");
        }

        const unitPrice = Number(product.sellingPrice);

        if (!Number.isFinite(unitPrice) || unitPrice < 0) {
            throw new Error(`Invalid selling price for ${product.name}.`);
        }

        items.push({
            productId: product.id,
            productName: product.name,
            quantity,
            unitPrice,
            subtotal: quantity * unitPrice
        });
    }

    if (items.length === 0) {
        throw new Error("Please add at least one product to the order.");
    }

    return items;
}

// =====================================
// UPDATE INVENTORY AND MOVEMENT HISTORY
// direction: -1 = deduct stock
// direction:  1 = restore stock
// =====================================

function adjustInventoryForOrder(order, direction) {
    const products = getProducts();
    const movements = getOrderMovements();

    const required = new Map();

    order.items.forEach(item => {
        const key = String(item.productId);

        required.set(
            key,
            (required.get(key) || 0) + Number(item.quantity)
        );
    });

    // Validate all products before changing anything.
    for (const [productId, quantity] of required) {
        const product = products.find(
            item => String(item.id) === productId
        );

        if (!product) {
            return {
                success: false,
                message: `Product ${productId} could not be found.`
            };
        }

        const currentStock = Number(product.quantity);

        if (!Number.isSafeInteger(currentStock) || currentStock < 0) {
            return {
                success: false,
                message: `Stock data for ${product.name} is invalid.`
            };
        }

        if (direction === -1 && quantity > currentStock) {
            return {
                success: false,
                message:
                    `Insufficient stock for ${product.name}. Available: ${currentStock}, required: ${quantity}.`
            };
        }

        if (
            !Number.isSafeInteger(currentStock + direction * quantity) ||
            currentStock + direction * quantity < 0
        ) {
            return {
                success: false,
                message: `Invalid resulting stock for ${product.name}.`
            };
        }
    }

    const updatedProducts = products.map(product => {
        const quantity = required.get(String(product.id));

        if (!quantity) return product;

        return {
            ...product,
            quantity: Number(product.quantity) + direction * quantity
        };
    });

    const newMovements = [];

    for (const [productId, quantity] of required) {
        const product = products.find(
            item => String(item.id) === productId
        );

        const previousQuantity = Number(product.quantity);
        const newQuantity = previousQuantity + direction * quantity;

        newMovements.push({
            id: Date.now().toString() + "-" +
                Math.random().toString(36).slice(2, 8),

            productId: product.id,
            productName: product.name,

            type: direction === -1 ? "out" : "in",
            quantity,
            change: direction * quantity,

            previousQuantity,
            newQuantity,

            reason: direction === -1
                ? `Completed order #${order.id}`
                : `Stock restored for order #${order.id}`,

            date: new Date().toISOString()
        });
    }

    // Save movement history first.
    const updatedMovements = [...newMovements, ...movements];

    try {
        localStorage.setItem(
            ORDER_MOVEMENT_KEY,
            JSON.stringify(updatedMovements)
        );
    } catch (error) {
        console.error("Could not save order movements:", error);

        return {
            success: false,
            message: "Could not save stock movement history."
        };
    }

    // Then save the product quantities.
    if (!saveProducts(updatedProducts)) {
        try {
            localStorage.setItem(
                ORDER_MOVEMENT_KEY,
                JSON.stringify(movements)
            );
        } catch (rollbackError) {
            console.error("Movement rollback failed:", rollbackError);
        }

        return {
            success: false,
            message: "Could not update product stock."
        };
    }

    return { success: true };
}

// =====================================
// SAVE NEW ORDER
// =====================================

orderForm.addEventListener("submit", function (event) {
    event.preventDefault();

    try {
        const orders = getOrders();

        const customer = (() => {
            try {
                const customers = JSON.parse(
                    localStorage.getItem("inventrixaCustomers")
                );

                return Array.isArray(customers)
                    ? customers.find(
                        item => String(item.id) === orderCustomer.value
                    )
                    : null;

            } catch (error) {
                return null;
            }
        })();

        if (!customer) {
            showOrderMessage(
                "Please select a valid registered customer."
            );
            return;
        }

        if (!orderDate.value) {
            showOrderMessage("Please select an order date.");
            return;
        }

        const validStatuses = [
            "Pending",
            "Processing",
            "Completed",
            "Cancelled"
        ];

        if (!validStatuses.includes(orderStatus.value)) {
            showOrderMessage("Please select a valid order status.");
            return;
        }

        const items = collectOrderItems();

        const total = items.reduce(
            (sum, item) => sum + item.subtotal,
            0
        );

        const newOrder = {
            id: getNextOrderId(orders),
            customerId: customer.id,
            customerName: customer.name,
            customerPhone: customer.phone,
            date: orderDate.value,
            items,
            total,
            status: orderStatus.value,
            notes: orderNotes.value.trim(),
            createdAt: new Date().toISOString()
        };

        // Save order before adjusting stock.
        const updatedOrders = [newOrder, ...orders];

        if (!saveOrders(updatedOrders)) {
            showOrderMessage("Could not save the order. Please try again.");
            return;
        }

        // Only completed orders affect inventory.
        if (newOrder.status === "Completed") {
            const result = adjustInventoryForOrder(newOrder, -1);

            if (!result.success) {
                saveOrders(orders);
                showOrderMessage(result.message);
                return;
            }
        }

        hideOrderForm();
        renderOrders();
        updateOrderSummary();

        alert(`Order #${newOrder.id} saved successfully!`);

    } catch (error) {
        showOrderMessage(error.message || "An unexpected error occurred.");
    }
});

// =====================================
// CHANGE ORDER STATUS
// =====================================

function changeOrderStatus(id) {
    const orders = getOrders();

    const order = orders.find(
        item => Number(item.id) === Number(id)
    );

    if (!order) return;

    const newStatus = prompt(
        "Enter the new status:\nPending\nProcessing\nCompleted\nCancelled",
        order.status
    );

    if (newStatus === null) return;

    const normalizedStatus = newStatus.trim().toLowerCase();

    const statusMap = {
        pending: "Pending",
        processing: "Processing",
        completed: "Completed",
        cancelled: "Cancelled"
    };

    const selectedStatus = statusMap[normalizedStatus];

    if (!selectedStatus) {
        alert("Invalid status. Please enter Pending, Processing, Completed or Cancelled.");
        return;
    }

    if (selectedStatus === order.status) return;

    let inventoryDirection = 0;

    if (
        order.status !== "Completed" &&
        selectedStatus === "Completed"
    ) {
        inventoryDirection = -1;
    } else if (
        order.status === "Completed" &&
        selectedStatus !== "Completed"
    ) {
        inventoryDirection = 1;
    }

    if (inventoryDirection !== 0) {
        const result = adjustInventoryForOrder(
            order,
            inventoryDirection
        );

        if (!result.success) {
            alert(result.message);
            return;
        }
    }

    const updatedOrders = orders.map(item =>
        Number(item.id) === Number(id)
            ? {
                ...item,
                status: selectedStatus,
                updatedAt: new Date().toISOString()
            }
            : item
    );

    if (!saveOrders(updatedOrders)) {
        // Attempt to reverse any inventory changes.
        if (inventoryDirection !== 0) {
            const rollback = adjustInventoryForOrder(
                order,
                inventoryDirection * -1
            );

            if (!rollback.success) {
                alert(
                    "Order saving failed and inventory rollback also failed. Please inspect stock and movement history."
                );
                return;
            }
        }

        alert("Could not update the order.");
        return;
    }

    renderOrders();
    updateOrderSummary();

    alert(`Order #${id} updated successfully.`);
}

// =====================================
// DELETE ORDER
// =====================================

function deleteOrder(id) {
    const orders = getOrders();

    const order = orders.find(
        item => Number(item.id) === Number(id)
    );

    if (!order) return;

    if (!confirm(`Delete order #${id} for ${order.customerName}?`)) {
        return;
    }

    // Restore stock before deleting a completed order.
    if (order.status === "Completed") {
        const result = adjustInventoryForOrder(order, 1);

        if (!result.success) {
            alert(result.message);
            return;
        }
    }

    const remainingOrders = orders.filter(
        item => Number(item.id) !== Number(id)
    );

    if (!saveOrders(remainingOrders)) {
        // Reapply the deduction if deletion failed.
        if (order.status === "Completed") {
            const rollback = adjustInventoryForOrder(order, -1);

            if (!rollback.success) {
                alert(
                    "Order deletion failed and inventory rollback also failed. Please inspect stock and movement history."
                );
                return;
            }
        }

        alert("Could not delete the order.");
        return;
    }

    renderOrders();
    updateOrderSummary();
}

// =====================================
// VIEW ORDER DETAILS
// =====================================

function viewOrder(id) {
    const order = getOrders().find(
        item => Number(item.id) === Number(id)
    );

    if (!order) return;

    const itemDetails = order.items.map(item =>
        `${item.productName} x ${item.quantity} @ ${orderMoney(item.unitPrice)} = ${orderMoney(item.subtotal)}`
    ).join("\n");

    alert(
        `ORDER #${order.id}\n\n` +
        `Customer: ${order.customerName}\n` +
        `Phone: ${order.customerPhone}\n` +
        `Date: ${order.date}\n` +
        `Status: ${order.status}\n\n` +
        `ITEMS\n${itemDetails}\n\n` +
        `TOTAL: ${orderMoney(order.total)}\n\n` +
        `Notes: ${order.notes || "None"}`
    );
}

// =====================================
// DISPLAY ORDERS
// =====================================

function renderOrders() {
    const orders = getOrders();

    const searchTerm = orderSearch.value.trim().toLowerCase();
    const selectedStatus = orderStatusFilter.value;

    const filteredOrders = orders.filter(order => {
        const searchable = [
            order.id,
            order.customerName,
            order.customerPhone,
            order.date,
            order.status
        ].join(" ").toLowerCase();

        return searchable.includes(searchTerm) &&
            (!selectedStatus || order.status === selectedStatus);
    });

    orderTableBody.replaceChildren();

    if (filteredOrders.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 7;
        cell.textContent = orders.length === 0
            ? "No orders recorded yet."
            : "No matching orders found.";

        row.appendChild(cell);
        orderTableBody.appendChild(row);
        return;
    }

    filteredOrders.forEach(order => {
        const row = document.createElement("tr");

        const values = [
            `#${order.id}`,
            order.customerName,
            order.date,
            order.items.reduce(
                (sum, item) => sum + Number(item.quantity),
                0
            ),
            orderMoney(order.total)
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        // STATUS
        const statusCell = document.createElement("td");
        const statusBadge = document.createElement("span");

        statusBadge.className =
            `order-status ${order.status.toLowerCase()}`;

        statusBadge.textContent = order.status;

        statusCell.appendChild(statusBadge);
        row.appendChild(statusCell);

        // ACTIONS
        const actionCell = document.createElement("td");

        const viewButton = document.createElement("button");
        viewButton.type = "button";
        viewButton.className =
            "order-action-btn order-view-btn";
        viewButton.innerHTML = '<i class="fa-solid fa-eye"></i>';
        viewButton.title = "View order";
        viewButton.addEventListener("click", () => viewOrder(order.id));

        const statusButton = document.createElement("button");
        statusButton.type = "button";
        statusButton.className =
            "order-action-btn order-edit-btn";
        statusButton.innerHTML = '<i class="fa-solid fa-pen"></i>';
        statusButton.title = "Change order status";
        statusButton.addEventListener(
            "click",
            () => changeOrderStatus(order.id)
        );

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className =
            "order-action-btn order-delete-btn";
        deleteButton.innerHTML = '<i class="fa-solid fa-trash"></i>';
        deleteButton.title = "Delete order";
        deleteButton.addEventListener(
            "click",
            () => deleteOrder(order.id)
        );

        actionCell.append(viewButton, statusButton, deleteButton);
        row.appendChild(actionCell);

        orderTableBody.appendChild(row);
    });
}

// =====================================
// ORDER SUMMARY
// =====================================

function updateOrderSummary() {
    const orders = getOrders();

    document.getElementById("totalOrders").textContent =
        orders.length;

    document.getElementById("pendingOrders").textContent =
        orders.filter(order => order.status === "Pending").length;

    document.getElementById("completedOrders").textContent =
        orders.filter(order => order.status === "Completed").length;

    const totalValue = orders.reduce(
        (sum, order) => sum + Number(order.total || 0),
        0
    );

    document.getElementById("totalOrderValue").textContent =
        orderMoney(totalValue);
}

// =====================================
// SEARCH AND FILTER
// =====================================

const headerOrderSearch = document.getElementById("headerOrderSearch");

headerOrderSearch.addEventListener("input", () => {
    orderSearch.value = headerOrderSearch.value;
    renderOrders();
});

orderSearch.addEventListener("input", () => {
    headerOrderSearch.value = orderSearch.value;
    renderOrders();
});

orderStatusFilter.addEventListener("change", renderOrders);

// =====================================
// INITIALIZE ORDER PAGE
// =====================================

loadOrderCustomers();

orderDate.value = getTodayDate();

orderFormSection.style.display = "none";

renderOrders();
updateOrderSummary();
