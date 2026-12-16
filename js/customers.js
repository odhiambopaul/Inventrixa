
// =====================================
// INVENTRIXA CUSTOMER MANAGEMENT
// =====================================

const CUSTOMER_KEY = "inventrixaCustomers";

// DOM ELEMENTS
const customerForm = document.getElementById("customerForm");
const customerFormSection = document.getElementById("customerFormSection");
const customerFormTitle = document.getElementById("customerFormTitle");
const customerIdInput = document.getElementById("customerId");

const customerNameInput = document.getElementById("customerName");
const customerPhoneInput = document.getElementById("customerPhone");
const customerEmailInput = document.getElementById("customerEmail");
const customerAddressInput = document.getElementById("customerAddress");

const customerTableBody = document.getElementById("customerTableBody");
const customerSearch = document.getElementById("customerSearch");

const totalCustomers = document.getElementById("totalCustomers");
const customersWithEmail = document.getElementById("customersWithEmail");

const customerMessage = document.getElementById("customerMessage");
const customerSaveBtn = document.getElementById("customerSaveBtn");

// =====================================
// STORAGE FUNCTIONS
// =====================================

function getCustomers() {
    try {
        const customers = JSON.parse(
            localStorage.getItem(CUSTOMER_KEY)
        );

        return Array.isArray(customers) ? customers : [];
    } catch (error) {
        console.error("Could not load customers:", error);
        return [];
    }
}

function saveCustomers(customers) {
    try {
        localStorage.setItem(
            CUSTOMER_KEY,
            JSON.stringify(customers)
        );

        return true;
    } catch (error) {
        console.error("Could not save customers:", error);
        return false;
    }
}

// =====================================
// FORM CONTROLS
// =====================================

function showCustomerForm() {
    customerForm.reset();
    customerIdInput.value = "";

    customerFormTitle.textContent = "Register New Customer";
    customerSaveBtn.textContent = "Save Customer";
    customerMessage.textContent = "";

    customerFormSection.style.display = "block";

    customerFormSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function hideCustomerForm() {
    customerForm.reset();
    customerIdInput.value = "";
    customerMessage.textContent = "";

    customerFormSection.style.display = "none";
}

document.getElementById("showCustomerForm")
    .addEventListener("click", showCustomerForm);

document.getElementById("cancelCustomerForm")
    .addEventListener("click", hideCustomerForm);

// =====================================
// DISPLAY MESSAGES
// =====================================

function showCustomerMessage(message, success = true) {
    customerMessage.textContent = message;
    customerMessage.style.color = success ? "#15803d" : "#dc2626";
}

function showCustomerSuccess(message) {
    const existing = document.getElementById(
        "customerSuccessMessage"
    );

    if (existing) {
        existing.remove();
    }

    const notice = document.createElement("p");

    notice.id = "customerSuccessMessage";
    notice.textContent = message;
    notice.style.color = "#15803d";
    notice.style.marginBottom = "15px";
    notice.style.fontWeight = "600";

    customerFormSection.before(notice);

    window.setTimeout(() => {
        notice.remove();
    }, 3500);
}

// =====================================
// ADD AND UPDATE CUSTOMERS
// =====================================

customerForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const customers = getCustomers();

    const id = customerIdInput.value.trim();

    const name = customerNameInput.value.trim();
    const phone = customerPhoneInput.value.trim();
    const email = customerEmailInput.value.trim().toLowerCase();
    const address = customerAddressInput.value.trim();

    if (!name || !phone) {
        showCustomerMessage(
            "Please enter the customer name and phone number.",
            false
        );
        return;
    }

    // Prevent duplicate phone numbers
    const duplicatePhone = customers.some(customer =>
        customer.phone === phone &&
        customer.id !== id
    );

    if (duplicatePhone) {
        showCustomerMessage(
            "This phone number is already registered.",
            false
        );
        return;
    }

    // Prevent duplicate email addresses
    if (email) {
        const duplicateEmail = customers.some(customer =>
            (customer.email || "").toLowerCase() === email &&
            customer.id !== id
        );

        if (duplicateEmail) {
            showCustomerMessage(
                "This email address is already registered.",
                false
            );
            return;
        }
    }

    if (id) {
        // UPDATE CUSTOMER
        const index = customers.findIndex(
            customer => customer.id === id
        );

        if (index === -1) {
            showCustomerMessage(
                "Customer could not be found.",
                false
            );
            return;
        }

        customers[index] = {
            ...customers[index],
            name,
            phone,
            email,
            address,
            updatedAt: new Date().toISOString()
        };

        if (!saveCustomers(customers)) {
            showCustomerMessage(
                "Could not update customer. Check browser storage.",
                false
            );
            return;
        }

        hideCustomerForm();
        renderCustomers();
        showCustomerSuccess("Customer updated successfully!");

    } else {
        // GENERATE UNIQUE CUSTOMER ID
        const newId = customers.reduce((maximum, customer) => {
            const numericId = Number(customer.id);

            return Number.isFinite(numericId)
                ? Math.max(maximum, numericId)
                : maximum;
        }, 0) + 1;

        const newCustomer = {
            id: String(newId),
            name,
            phone,
            email,
            address,
            createdAt: new Date().toISOString()
        };

        customers.push(newCustomer);

        if (!saveCustomers(customers)) {
            showCustomerMessage(
                "Could not save customer. Check browser storage.",
                false
            );
            return;
        }

        hideCustomerForm();
        renderCustomers();
        showCustomerSuccess("Customer registered successfully!");
    }
});

// =====================================
// DISPLAY CUSTOMERS
// =====================================

function renderCustomers(searchTerm = "") {
    const customers = getCustomers();

    const filteredCustomers = customers.filter(customer => {
        const searchableText = [
            customer.name,
            customer.phone,
            customer.email,
            customer.address
        ].join(" ").toLowerCase();

        return searchableText.includes(searchTerm.toLowerCase());
    });

    totalCustomers.textContent = customers.length;

    customersWithEmail.textContent = customers.filter(
        customer => customer.email && customer.email.trim() !== ""
    ).length;

    customerTableBody.replaceChildren();

    if (filteredCustomers.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 7;

        cell.textContent = customers.length === 0
            ? "No customers registered yet."
            : "No matching customers found.";

        row.appendChild(cell);
        customerTableBody.appendChild(row);

        return;
    }

    filteredCustomers.forEach(customer => {
        const row = document.createElement("tr");

        const createdDate = customer.createdAt
            ? new Date(customer.createdAt).toLocaleDateString("en-KE")
            : "—";

        const values = [
            customer.id,
            customer.name,
            customer.phone,
            customer.email || "—",
            customer.address || "—",
            createdDate
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        // ACTION BUTTONS
        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "customer-edit-btn";
        editButton.innerHTML = '<i class="fa-solid fa-pen"></i>';
        editButton.title = "Edit customer";

        editButton.addEventListener("click", () => {
            editCustomer(customer.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "customer-delete-btn";
        deleteButton.innerHTML = '<i class="fa-solid fa-trash"></i>';
        deleteButton.title = "Delete customer";

        deleteButton.addEventListener("click", () => {
            deleteCustomer(customer.id);
        });

        actionCell.append(editButton, deleteButton);
        row.appendChild(actionCell);

        customerTableBody.appendChild(row);
    });
}

// =====================================
// EDIT CUSTOMER
// =====================================

function editCustomer(id) {
    const customer = getCustomers().find(
        customer => customer.id === id
    );

    if (!customer) {
        alert("Customer not found.");
        return;
    }

    customerIdInput.value = customer.id;
    customerNameInput.value = customer.name;
    customerPhoneInput.value = customer.phone;
    customerEmailInput.value = customer.email || "";
    customerAddressInput.value = customer.address || "";

    customerFormTitle.textContent = "Edit Customer";
    customerSaveBtn.textContent = "Update Customer";

    customerMessage.textContent = "";

    customerFormSection.style.display = "block";

    customerFormSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// =====================================
// DELETE CUSTOMER
// =====================================

function deleteCustomer(id) {
    const customers = getCustomers();

    const customer = customers.find(
        customer => customer.id === id
    );

    if (!customer) {
        alert("Customer not found.");
        return;
    }

    const confirmed = confirm(
        `Are you sure you want to delete ${customer.name}?`
    );

    if (!confirmed) {
        return;
    }

    const updatedCustomers = customers.filter(
        customer => customer.id !== id
    );

    if (!saveCustomers(updatedCustomers)) {
        alert("Could not delete customer. Check browser storage.");
        return;
    }

    renderCustomers();
}

// =====================================
// SEARCH CUSTOMERS
// =====================================

customerSearch.addEventListener("input", function () {
    renderCustomers(this.value);
});

// =====================================
// INITIALIZE CUSTOMER PAGE
// =====================================

hideCustomerForm();
renderCustomers();
