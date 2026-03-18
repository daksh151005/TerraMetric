/**
 * Unit Conversion Module
 * Handles area unit conversions (sqft, sqm, acres, hectares)
 */

// Conversion factors (base unit: square feet)
const UNIT_CONVERSIONS = {
    sqft: { factor: 1, label: 'sqft', name: 'Square Feet' },
    sqm: { factor: 0.092903, label: 'sqm', name: 'Square Meters' },
    acres: { factor: 0.0000229568, label: 'acres', name: 'Acres' },
    hectares: { factor: 0.00000929, label: 'hectares', name: 'Hectares' }
};

let totalAreaInSqft = 0;
let currentUnit = 'sqft';

/**
 * Update the total area display based on current unit
 */
function updateAreaDisplay() {
    const unitSelect = document.getElementById('unitSelect');
    currentUnit = unitSelect.value;

    const conversion = UNIT_CONVERSIONS[currentUnit];
    if (!conversion) return;

    const convertedArea = (totalAreaInSqft * conversion.factor).toFixed(2);

    document.getElementById('areaValue').textContent = convertedArea;
    document.getElementById('areaUnit').textContent = conversion.label;
}

/**
 * Set the total area in square feet (base unit)
 * @param {number} areaSqft - Area in square feet
 */
function setTotalArea(areaSqft) {
    totalAreaInSqft = areaSqft || 0;
    updateAreaDisplay();
}

/**
 * Add area to the total
 * @param {number} areaSqft - Area to add in square feet
 */
function addToTotalArea(areaSqft) {
    totalAreaInSqft += (areaSqft || 0);
    updateAreaDisplay();
}

/**
 * Reset total area
 */
function resetTotalArea() {
    totalAreaInSqft = 0;
    updateAreaDisplay();
}

/**
 * Convert area from one unit to another
 * @param {number} area - Area value
 * @param {string} fromUnit - Source unit
 * @param {string} toUnit - Target unit
 * @returns {number} Converted area
 */
function convertArea(area, fromUnit, toUnit) {
    if (!UNIT_CONVERSIONS[fromUnit] || !UNIT_CONVERSIONS[toUnit]) {
        console.error('Invalid unit for conversion');
        return area;
    }

    // Convert to base unit (sqft)
    const areaInSqft = area / UNIT_CONVERSIONS[fromUnit].factor;

    // Convert to target unit
    return areaInSqft * UNIT_CONVERSIONS[toUnit].factor;
}

/**
 * Get all available units
 * @returns {Array} Array of unit objects
 */
function getAvailableUnits() {
    return Object.entries(UNIT_CONVERSIONS).map(([key, value]) => ({
        code: key,
        ...value
    }));
}

/**
 * Format area with current unit
 * @param {number} areaSqft - Area in square feet
 * @returns {string} Formatted area string
 */
function formatArea(areaSqft) {
    const conversion = UNIT_CONVERSIONS[currentUnit];
    const converted = (areaSqft * conversion.factor).toFixed(2);
    return `${converted} ${conversion.label}`;
}

/**
 * Get area in specific unit
 * @param {number} areaSqft - Area in square feet
 * @param {string} unit - Target unit
 * @returns {number} Converted area
 */
function getAreaInUnit(areaSqft, unit) {
    const conversion = UNIT_CONVERSIONS[unit];
    if (!conversion) return areaSqft;
    return areaSqft * conversion.factor;
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function () {
    // Set default unit display
    const unitSelect = document.getElementById('unitSelect');
    if (unitSelect) {
        updateAreaDisplay();
    }
});
