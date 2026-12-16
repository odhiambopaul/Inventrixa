
// =====================================
// INVENTRIXA SUPPLIER MANAGEMENT
// =====================================

const SUPPLIER_KEY = "inventrixaSuppliers";

// DOM elements
const supplierForm = document.getElementById("supplierForm");
const supplierFormSection = document.getElementById("supplierFormSection");
const supplierFormTitle = document.getElementById("supplierFormTitle");
const supplierIdInput = document.getElementById("supplierId");

const supplierNameInput = document.getElementById("supplierName");
const contactPersonInput = document.getElementById("contactPerson");
const supplierPhoneInput = document.getElementById("supplierPhone");
const supplierEmailInput = document.getElementById("supplierEmail");
const supplierAddressInput = document.getElementById("supplierAddress");

const supplierTableBody = document.getElementById("supplierTableBody");
const supplierSearch = document.getElementById("supplierSearch");

const totalSuppliers = document.getElementById("totalSuppliers");
const activeSuppliers = document.getElementById("activeSuppliers");

const supplierMessage = document.getElementById("supplierMessage");
const supplierSaveBtn = document.getElementById("supplierSaveBtn");

// =====================================
// STORAGE FUNCTIONS
// =====================================

function getSuppliers() {
    try {
        const suppliers = JSON.parse(
            localStorage.getItem(SUPPLIER_KEY)
        );

        return Array.isArray(suppliers) ? suppliers : [];
    } catch (error) {
        console.error("Could not load suppliers:", error);
        return [];
    }
}

function saveSuppliers(suppliers) {
    try {
        localStorage.setItem(
            SUPPLIER_KEY,
            JSON.stringify(suppliers)
        );

        return true;
    } catch (error) {
        console.error("Could not save suppliers:", error);
        return false;
    }
}

// =====================================
// FORM CONTROLS
// =====================================

function showSupplierForm() {
    supplierForm.reset();
    supplierIdInput.value = "";

    supplierFormTitle.textContent = "Register New Supplier";
    supplierSaveBtn.textContent = "Save Supplier";
    supplierMessage.textContent = "";

    supplierFormSection.style.display = "block";

    supplierFormSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function hideSupplierForm() {
    supplierForm.reset();
    supplierIdInput.value = "";
    supplierMessage.textContent = "";

    supplierFormSection.style.display = "none";
}

document.getElementById("showSupplierForm")
    .addEventListener("click", showSupplierForm);

document.getElementById("cancelSupplierForm")
    .addEventListener("click", hideSupplierForm);

// =====================================
// DISPLAY MESSAGES
// =====================================

function showSupplierMessage(message, success = true) {
    supplierMessage.textContent = message;
    supplierMessage.style.color = success ? "#15803d" : "#dc2626";
}

// =====================================
// ADD AND UPDATE SUPPLIERS
// =====================================

supplierForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const suppliers = getSuppliers();

    const id = supplierIdInput.value.trim();

    const name = supplierNameInput.value.trim();
    const contactPerson = contactPersonInput.value.trim();
    const phone = supplierPhoneInput.value.trim();
    const email = supplierEmailInput.value.trim().toLowerCase();
    const address = supplierAddressInput.value.trim();

    if (!name || !contactPerson || !phone || !address) {
        showSupplierMessage(
            "Please complete all required fields.",
            false
        );
        return;
    }

    // Prevent duplicate company names
    const duplicate = suppliers.some(supplier =>
        supplier.name.toLowerCase() === name.toLowerCase() &&
        supplier.id !== id
    );

    if (duplicate) {
        showSupplierMessage(
            "A supplier with this company name already exists.",
            false
        );
        return;
    }

    // Prevent duplicate email addresses when supplied
    if (email) {
        const duplicateEmail = suppliers.some(supplier =>
            (supplier.email || "").toLowerCase() === email &&
            supplier.id !== id
        );

        if (duplicateEmail) {
            showSupplierMessage(
                "This email address is already registered.",
                false
            );
            return;
        }
    }

    if (id) {
        // Update existing supplier
        const index = suppliers.findIndex(
            supplier => supplier.id === id
        );

        if (index === -1) {
            showSupplierMessage(
                "Supplier could not be found.",
                false
            );
            return;
        }

        suppliers[index] = {
            ...suppliers[index],
            name,
            contactPerson,
            phone,
            email,
            address,
            updatedAt: new Date().toISOString()
        };

        if (!saveSuppliers(suppliers)) {
            showSupplierMessage(
                "Could not update supplier. Check browser storage.",
                false
            );
            return;
        }

        hideSupplierForm();
        renderSuppliers();
        showTemporaryMessage("Supplier updated successfully!");

    } else {
        // Generate unique supplier ID
        const newId = suppliers.reduce((maximum, supplier) => {
            const numericId = Number(supplier.id);
            return Number.isFinite(numericId)
                ? Math.max(maximum, numericId)
                : maximum;
        }, 0) + 1;

        const newSupplier = {
            id: String(newId),
            name,
            contactPerson,
            phone,
            email,
            address,
            createdAt: new Date().toISOString()
        };

        suppliers.push(newSupplier);

        if (!saveSuppliers(suppliers)) {
            showSupplierMessage(
                "Could not save supplier. Check browser storage.",
                false
            );
            return;
        }

        hideSupplierForm();
        renderSuppliers();
        showTemporaryMessage("Supplier registered successfully!");
    }
});

// =====================================
// TEMPORARY SUCCESS MESSAGE
// =====================================

function showTemporaryMessage(message) {
    const existing = document.getElementById(
        "supplierSuccessMessage"
    );

    if (existing) {
        existing.remove();
    }

    const notice = document.createElement("p");

    notice.id = "supplierSuccessMessage";
    notice.textContent = message;
    notice.style.color = "#15803d";
    notice.style.marginBottom = "15px";
    notice.style.fontWeight = "600";

    supplierFormSection.before(notice);

    window.setTimeout(() => {
        notice.remove();
    }, 3500);
}

// =====================================
// DISPLAY SUPPLIERS
// =====================================

function renderSuppliers(searchTerm = "") {
    const suppliers = getSuppliers();

    const filteredSuppliers = suppliers.filter(supplier => {
        const searchableText = [
            supplier.name,
            supplier.contactPerson,
            supplier.phone,
            supplier.email,
            supplier.address
        ].join(" ").toLowerCase();

        return searchableText.includes(
            searchTerm.toLowerCase()
        );
    });

    totalSuppliers.textContent = suppliers.length;
    activeSuppliers.textContent = suppliers.length;

    supplierTableBody.replaceChildren();

    if (filteredSuppliers.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 7;
        cell.textContent = suppliers.length === 0
            ? "No suppliers registered yet."
            : "No matching suppliers found.";

        row.appendChild(cell);
        supplierTableBody.appendChild(row);

        return;
    }

    filteredSuppliers.forEach(supplier => {
        const row = document.createElement("tr");

        const values = [
            supplier.id,
            supplier.name,
            supplier.contactPerson,
            supplier.phone,
            supplier.email || "—",
            supplier.address
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        // Actions
        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "supplier-edit-btn";
        editButton.innerHTML = '<i class="fa-solid fa-pen"></i>';
        editButton.title = "Edit supplier";

        editButton.addEventListener("click", () => {
            editSupplier(supplier.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "supplier-delete-btn";
        deleteButton.innerHTML = '<i class="fa-solid fa-trash"></i>';
        deleteButton.title = "Delete supplier";

        deleteButton.addEventListener("click", () => {
            deleteSupplier(supplier.id);
        });

        actionCell.append(editButton, deleteButton);
        row.appendChild(actionCell);

        supplierTableBody.appendChild(row);
    });
}

// =====================================
// EDIT SUPPLIER
// =====================================

function editSupplier(id) {
    const supplier = getSuppliers().find(
        supplier => supplier.id === id
    );

    if (!supplier) {
        alert("Supplier not found.");
        return;
    }

    supplierIdInput.value = supplier.id;
    supplierNameInput.value = supplier.name;
    contactPersonInput.value = supplier.contactPerson;
    supplierPhoneInput.value = supplier.phone;
    supplierEmailInput.value = supplier.email || "";
    supplierAddressInput.value = supplier.address;

    supplierFormTitle.textContent = "Edit Supplier";
    supplierSaveBtn.textContent = "Update Supplier";

    supplierMessage.textContent = "";

    supplierFormSection.style.display = "block";

    supplierFormSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// =====================================
// DELETE SUPPLIER
// =====================================

function deleteSupplier(id) {
    const suppliers = getSuppliers();

    const supplier = suppliers.find(
        supplier => supplier.id === id
    );

    if (!supplier) {
        alert("Supplier not found.");
        return;
    }

    const confirmed = confirm(
        `Are you sure you want to delete ${supplier.name}?`
    );

    if (!confirmed) {
        return;
    }

    const updatedSuppliers = suppliers.filter(
        supplier => supplier.id !== id
    );

    if (!saveSuppliers(updatedSuppliers)) {
        alert("Could not delete supplier. Check browser storage.");
        return;
    }

    renderSuppliers();
}

// =====================================
// SEARCH SUPPLIERS
// =====================================

supplierSearch.addEventListener("input", function () {
    renderSuppliers(this.value);
});

// =====================================
// INITIALIZE PAGE
// =====================================

hideSupplierForm();
renderSuppliers();
