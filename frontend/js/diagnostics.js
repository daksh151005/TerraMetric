/**
 * Diagnostic Tools for TerraMetric
 * Help debug issues with API connectivity and data loading
 */

/**
 * Test backend connection
 */
async function testBackendConnection() {
    console.log('🔍 Testing backend connection...');

    try {
        const response = await fetch('http://localhost:8080/api/plots', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        console.log('✅ Backend connection successful');
        console.log('Status:', response.status);
        console.log('Headers:', {
            'Content-Type': response.headers.get('Content-Type'),
            'Access-Control-Allow-Origin': response.headers.get('Access-Control-Allow-Origin')
        });

        const data = await response.json();
        console.log('Response data:', data);
        return true;

    } catch (error) {
        console.error('❌ Backend connection failed:', error);
        console.error('Error type:', error.name);
        console.error('Error message:', error.message);

        alert(`❌ Cannot connect to backend!\n\nError: ${error.message}\n\nMake sure:\n1. Backend is running (java application)\n2. Server is at http://localhost:8080\n3. MySQL is running with database 'terrametric'`);
        return false;
    }
}

/**
 * Check if map is initialized
 */
function checkMapInitialization() {
    console.log('🗺️ Checking map initialization...');

    if (typeof map !== 'undefined' && map) {
        console.log('✅ Map is initialized');
        console.log('Map center:', map.getCenter());
        console.log('Map zoom:', map.getZoom());
        return true;
    } else {
        console.error('❌ Map is not initialized');
        alert('❌ Error: Map not initialized. Please refresh the page.');
        return false;
    }
}

/**
 * Check if all required functions exist
 */
function checkRequiredFunctions() {
    console.log('🔧 Checking required functions...');

    const functions = [
        'loadPlots',
        'savePlot',
        'getCategoryColor',
        'formatArea',
        'updateAreaDisplay'
    ];

    let allExist = true;
    functions.forEach(func => {
        if (typeof window[func] === 'function') {
            console.log(`✅ ${func} exists`);
        } else {
            console.error(`❌ ${func} does NOT exist`);
            allExist = false;
        }
    });

    return allExist;
}

/**
 * Full diagnostic check
 */
async function runFullDiagnostics() {
    console.log('🏥 Running full diagnostics...\n');

    console.log('1️⃣ Checking map initialization...');
    const mapOk = checkMapInitialization();

    console.log('\n2️⃣ Checking required functions...');
    const functionsOk = checkRequiredFunctions();

    console.log('\n3️⃣ Testing backend connection...');
    const backendOk = await testBackendConnection();

    console.log('\n' + '='.repeat(50));
    console.log('DIAGNOSTIC SUMMARY');
    console.log('='.repeat(50));
    console.log(`Map Initialized: ${mapOk ? '✅' : '❌'}`);
    console.log(`Functions OK: ${functionsOk ? '✅' : '❌'}`);
    console.log(`Backend Connected: ${backendOk ? '✅' : '❌'}`);
    console.log('='.repeat(50));

    if (mapOk && functionsOk && backendOk) {
        console.log('\n✅ All diagnostics passed! You can try loading plots.');
    } else {
        console.log('\n❌ Some diagnostics failed. Check the issues above.');
    }
}

/**
 * Clear all plots from map
 */
function clearAllPlots() {
    console.log('Clearing all plots from map...');

    if (typeof map === 'undefined') {
        alert('❌ Map not initialized');
        return;
    }

    map.eachLayer(function (layer) {
        if (layer instanceof L.Polygon || layer instanceof L.Marker) {
            map.removeLayer(layer);
        }
    });

    console.log('✅ All plots cleared from map');
}

/**
 * Debug plot data structure
 */
async function debugPlotData() {
    console.log('🔍 Analyzing plot data structure...');

    try {
        const response = await fetch('http://localhost:8080/api/plots');
        const plots = await response.json();

        if (plots.length === 0) {
            console.warn('⚠️ No plots in database');
            return;
        }

        const sample = plots[0];
        console.log('📊 Sample plot structure:');
        console.log(sample);

        console.log('\n📋 Available fields:');
        Object.keys(sample).forEach(key => {
            console.log(`  - ${key}: ${typeof sample[key]} = ${JSON.stringify(sample[key]).substring(0, 50)}`);
        });

    } catch (error) {
        console.error('❌ Error analyzing plot data:', error);
    }
}

/**
 * Debug coordinate format and validation
 */
async function debugCoordinates() {
    console.log('🔍 Analyzing coordinate formats...');

    try {
        const response = await fetch('http://localhost:8080/api/plots');
        const plots = await response.json();

        if (plots.length === 0) {
            console.warn('⚠️ No plots to analyze');
            return;
        }

        const sample = plots[0];
        console.log('\n📍 Sample plot coordinates:');
        console.log('Raw coordinates string:', sample.coordinates);

        let coords = JSON.parse(sample.coordinates);
        console.log('Parsed coordinates:', coords);

        if (Array.isArray(coords) && coords.length > 0) {
            console.log('\nFirst point:', coords[0]);
            console.log('  Type:', Array.isArray(coords[0]) ? 'Array' : typeof coords[0]);
            console.log('  Format: [lat, lng] or [lng, lat]?');

            const [first, second] = coords[0];
            console.log(`  [${first}, ${second}]`);

            if (Math.abs(first) <= 90 && Math.abs(second) <= 180) {
                console.log('  ✅ Format: [lat, lng] (Latitude <= 90, Longitude <= 180)');
            } else if (Math.abs(first) <= 180 && Math.abs(second) <= 90) {
                console.log('  ✅ Format: [lng, lat] (Longitude <= 180, Latitude <= 90)');
            } else {
                console.warn('  ⚠️ Format unclear - values out of normal range');
            }

            console.log('\n📊 All coordinates:');
            coords.forEach((coord, i) => {
                console.log(`  Point ${i}: [${coord[0]}, ${coord[1]}]`);
            });
        }

    } catch (error) {
        console.error('❌ Error debugging coordinates:', error);
    }
}

/**
 * Verify plot positions on map
 */
async function verifyPlotPositions() {
    console.log('🗺️ Verifying plot positions on map...');

    try {
        if (typeof map === 'undefined') {
            console.error('❌ Map not initialized');
            return;
        }

        const response = await fetch('http://localhost:8080/api/plots');
        const plots = await response.json();

        console.log(`📊 Checking ${plots.length} plots...`);

        plots.forEach((plot, index) => {
            try {
                let coords = JSON.parse(plot.coordinates);

                if (!Array.isArray(coords) || coords.length < 3) {
                    console.warn(`  ⚠️ Plot ${plot.plotNumber}: Invalid polygon (${coords.length} points)`);
                    return;
                }

                // Calculate center
                let avgLat = 0, avgLng = 0;
                coords.forEach(c => {
                    avgLat += c[0];
                    avgLng += c[1];
                });
                avgLat /= coords.length;
                avgLng /= coords.length;

                // Validate coordinates are within reasonable bounds
                let valid = true;
                coords.forEach(c => {
                    if (Math.abs(c[0]) > 90 || Math.abs(c[1]) > 180) {
                        valid = false;
                    }
                });

                if (valid) {
                    console.log(`  ✅ Plot ${plot.plotNumber}: Valid coordinates`);
                    console.log(`     Center: [${avgLat.toFixed(6)}, ${avgLng.toFixed(6)}]`);
                } else {
                    console.error(`  ❌ Plot ${plot.plotNumber}: Out of bounds coordinates`);
                }

            } catch (e) {
                console.error(`  ❌ Plot ${plot.plotNumber}: Error parsing coordinates`, e);
            }
        });

    } catch (error) {
        console.error('❌ Error verifying plot positions:', error);
    }
}

// Make functions available in console
window.testBackend = testBackendConnection;
window.checkMap = checkMapInitialization;
window.checkFunctions = checkRequiredFunctions;
window.runDiagnostics = runFullDiagnostics;
window.clearPlots = clearAllPlots;
window.debugPlots = debugPlotData;
window.debugCoordinates = debugCoordinates;
window.verifyPositions = verifyPlotPositions;

console.log('✅ Diagnostic tools loaded. Available commands:');
console.log('  - testBackend() - Test backend connection');
console.log('  - checkMap() - Check map initialization');
console.log('  - checkFunctions() - Check if required functions exist');
console.log('  - runDiagnostics() - Run full diagnostic check');
console.log('  - clearPlots() - Clear all plots from map');
console.log('  - debugPlots() - Show plot data structure');
console.log('  - debugCoordinates() - Analyze coordinate formats');
console.log('  - verifyPositions() - Verify plot positions are valid');

