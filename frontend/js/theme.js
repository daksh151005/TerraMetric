/* ===== UNIFIED THEME MANAGEMENT SYSTEM ===== */

// Theme constants
const THEME_LIGHT = 'light';
const THEME_DARK = 'dark';
const THEME_NIGHT = 'night';
const THEME_STORAGE_KEY = 'terrametric_theme';

// Initialize theme from localStorage or system preference
function initializeTheme() {
    let savedTheme = localStorage.getItem(THEME_STORAGE_KEY);

    if (!savedTheme) {
        // Check system preference
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            savedTheme = THEME_DARK;
        } else {
            savedTheme = THEME_LIGHT;
        }
    }

    applyTheme(savedTheme);
}

// Apply theme to document
function applyTheme(theme) {
    const body = document.body;

    // Remove existing theme classes
    body.classList.remove('dark-mode', 'night-mode', 'light-mode');

    switch (theme) {
        case THEME_DARK:
            body.classList.add('dark-mode');
            document.documentElement.setAttribute('data-theme', THEME_DARK);
            localStorage.setItem(THEME_STORAGE_KEY, THEME_DARK);
            break;
        case THEME_NIGHT:
            body.classList.add('night-mode');
            document.documentElement.setAttribute('data-theme', THEME_NIGHT);
            localStorage.setItem(THEME_STORAGE_KEY, THEME_NIGHT);
            break;
        case THEME_LIGHT:
        default:
            body.classList.add('light-mode');
            document.documentElement.setAttribute('data-theme', THEME_LIGHT);
            localStorage.setItem(THEME_STORAGE_KEY, THEME_LIGHT);
            break;
    }
}

// Get current theme
function getCurrentTheme() {
    return localStorage.getItem(THEME_STORAGE_KEY) || THEME_LIGHT;
}

// Toggle to next theme (light -> dark -> night -> light)
function toggleTheme() {
    const currentTheme = getCurrentTheme();
    let nextTheme = THEME_DARK;

    switch (currentTheme) {
        case THEME_LIGHT:
            nextTheme = THEME_DARK;
            break;
        case THEME_DARK:
            nextTheme = THEME_NIGHT;
            break;
        case THEME_NIGHT:
            nextTheme = THEME_LIGHT;
            break;
    }

    applyTheme(nextTheme);
    updateThemeButton();
    return nextTheme;
}

// Set specific theme
function setTheme(theme) {
    if ([THEME_LIGHT, THEME_DARK, THEME_NIGHT].includes(theme)) {
        applyTheme(theme);
        updateThemeButton();
    }
}

// Update theme button text/icon
function updateThemeButton() {
    const buttons = document.querySelectorAll('[data-theme-toggle]');
    const currentTheme = getCurrentTheme();

    buttons.forEach(button => {
        switch (currentTheme) {
            case THEME_LIGHT:
                button.textContent = '🌙 Dark';
                button.title = 'Switch to Dark Mode';
                break;
            case THEME_DARK:
                button.textContent = '🌃 Night';
                button.title = 'Switch to Night Mode';
                break;
            case THEME_NIGHT:
                button.textContent = '☀️ Light';
                button.title = 'Switch to Light Mode';
                break;
        }
    });
}

// Listen for system theme preference changes
if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!localStorage.getItem(THEME_STORAGE_KEY)) {
            applyTheme(e.matches ? THEME_DARK : THEME_LIGHT);
        }
    });
}

// Export functions for use in other scripts
window.ThemeManager = {
    init: initializeTheme,
    apply: applyTheme,
    get: getCurrentTheme,
    set: setTheme,
    toggle: toggleTheme,
    update: updateThemeButton
};

// Initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeTheme);
} else {
    initializeTheme();
}
