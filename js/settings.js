
"use strict";

const SETTINGS_KEY = "inventrixaSettings";

const settingsForm = document.getElementById("settingsForm");
const settingsMessage = document.getElementById("settingsMessage");

const settingFields = [
    "businessName",
    "businessEmail",
    "businessPhone",
    "businessAddress",
    "displayName",
    "currency",
    "lowStockAlerts",
    "orderNotifications"
];

function getSavedSettings() {
    try {
        return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {};
    } catch (error) {
        console.error("Could not load settings:", error);
        return {};
    }
}

function loadSettings() {
    const settings = getSavedSettings();

    settingFields.forEach(id => {
        const field = document.getElementById(id);

        if (field.type === "checkbox") {
            field.checked = settings[id] ?? true;
        } else {
            field.value = settings[id] ?? (
                id === "currency" ? "KSh" : ""
            );
        }
    });
}

settingsForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const settings = {};

    settingFields.forEach(id => {
        const field = document.getElementById(id);

        settings[id] = field.type === "checkbox"
            ? field.checked
            : field.value.trim();
    });

    try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));

        settingsMessage.textContent = "Settings saved successfully!";
        settingsMessage.className = "settings-success";
    } catch (error) {
        settingsMessage.textContent = "Unable to save settings. Please try again.";
        settingsMessage.className = "settings-error";
    }
});

document.getElementById("resetSettings").addEventListener("click", function () {
    const confirmed = confirm("Are you sure you want to reset your settings?");

    if (!confirmed) return;

    localStorage.removeItem(SETTINGS_KEY);
    settingsForm.reset();
    loadSettings();

    settingsMessage.textContent = "Settings have been reset.";
    settingsMessage.className = "settings-success";
});

loadSettings();

