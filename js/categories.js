const search = document.getElementById("categorySearch");
const rows = document.getElementById("categoryRows");
const message = document.getElementById("categoryMessage");

function renderCategories() {
    rows.replaceChildren();
    message.textContent = "";

    let products;
    try {
        products = JSON.parse(localStorage.getItem("inventrixaProducts") || "[]");
        if (!Array.isArray(products)) throw new Error("Invalid product data");
    } catch {
        message.textContent = "Could not read saved products.";
        return;
    }

    const counts = new Map();
    for (const product of products) {
        const name = String(product.category || "").trim();
        if (!name) continue;
        const key = name.toLowerCase();
        const entry = counts.get(key) || { name, count: 0 };
        entry.count++;
        counts.set(key, entry);
    }

    const term = search.value.trim().toLowerCase();
    const matches = [...counts.values()]
        .filter(entry => entry.name.toLowerCase().includes(term))
        .sort((a, b) => a.name.localeCompare(b.name));

    for (const entry of matches) {
        const row = rows.insertRow();
        row.insertCell().textContent = entry.name;
        row.insertCell().textContent = entry.count;
    }

    if (!matches.length) {
        message.textContent = term
            ? "No matching categories."
            : "No categories yet. Add a product first.";
    }
}

search.addEventListener("input", renderCategories);
window.addEventListener("storage", renderCategories);
renderCategories();

const categoryRowsForCount = document.getElementById("categoryRows");
const categoryCount = document.getElementById("categoryCount");

function updateVisibleCategoryCount() {
    categoryCount.textContent =
        categoryRowsForCount.querySelectorAll("tr").length;
}

new MutationObserver(updateVisibleCategoryCount).observe(
    categoryRowsForCount,
    { childList: true }
);

updateVisibleCategoryCount();