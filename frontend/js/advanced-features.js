// ===== ANALYTICS DASHBOARD =====
// Real-time statistics and insights

async function initializeAnalyticsDashboard() {
    await loadAnalyticsData();
    setupAutoRefresh();
}

async function loadAnalyticsData() {
    try {
        const response = await fetch('http://localhost:8080/api/plots');
        const plots = await response.json();

        if (Array.isArray(plots)) {
            updateAnalyticsMetrics(plots);
            displayAnalyticsCharts(plots);
        }
    } catch (error) {
        console.error('Error loading analytics:', error);
    }
}

function updateAnalyticsMetrics(plots) {
    // Calculate statistics
    const totalArea = plots.reduce((sum, p) => sum + (p.area || 0), 0);
    const totalPlots = plots.length;

    // Category breakdown
    const categories = {
        agriculture: plots.filter(p => p.category === 'agriculture').length,
        residential: plots.filter(p => p.category === 'residential').length,
        commercial: plots.filter(p => p.category === 'commercial').length
    };

    // Average plot size
    const avgArea = totalPlots > 0 ? (totalArea / totalPlots).toFixed(2) : 0;

    // Find largest plot
    const largestPlot = plots.reduce((max, p) => p.area > (max.area || 0) ? p : max, {});

    // Create metrics HTML
    const metricsHTML = `
        <div class="analytics-metrics">
            <div class="metric-card metric-total">
                <div class="metric-icon">📊</div>
                <div class="metric-content">
                    <div class="metric-label">Total Plots</div>
                    <div class="metric-value">${totalPlots}</div>
                </div>
            </div>
            
            <div class="metric-card metric-area">
                <div class="metric-icon">📐</div>
                <div class="metric-content">
                    <div class="metric-label">Total Area</div>
                    <div class="metric-value">${(totalArea / 1000000).toFixed(2)}</div>
                    <div class="metric-unit">sq km</div>
                </div>
            </div>
            
            <div class="metric-card metric-avg">
                <div class="metric-icon">📏</div>
                <div class="metric-content">
                    <div class="metric-label">Avg Plot Size</div>
                    <div class="metric-value">${avgArea}</div>
                    <div class="metric-unit">sqft</div>
                </div>
            </div>
            
            <div class="metric-card metric-largest">
                <div class="metric-icon">🏆</div>
                <div class="metric-content">
                    <div class="metric-label">Largest Plot</div>
                    <div class="metric-value">${largestPlot.plotNumber || 'N/A'}</div>
                    <div class="metric-unit">${largestPlot.area || 0} sqft</div>
                </div>
            </div>
        </div>
    `;

    // Insert into sidebar if analytics section exists
    const analyticsSection = document.getElementById('analyticsDashboard');
    if (analyticsSection) {
        analyticsSection.innerHTML = metricsHTML;
    }
}

function displayAnalyticsCharts(plots) {
    // Category distribution pie chart
    const categories = {
        agriculture: plots.filter(p => p.category === 'agriculture').length,
        residential: plots.filter(p => p.category === 'residential').length,
        commercial: plots.filter(p => p.category === 'commercial').length
    };

    const categoryCanvas = document.getElementById('categoryChart');
    if (categoryCanvas) {
        new Chart(categoryCanvas, {
            type: 'doughnut',
            data: {
                labels: ['🌾 Agriculture', '🏠 Residential', '🏢 Commercial'],
                datasets: [{
                    data: [categories.agriculture, categories.residential, categories.commercial],
                    backgroundColor: ['#10b981', '#3b82f6', '#ef4444'],
                    borderColor: ['#059669', '#1e40af', '#dc2626'],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    // Area distribution
    const areaCanvas = document.getElementById('areaChart');
    if (areaCanvas) {
        const areaByCategory = {
            agriculture: plots.filter(p => p.category === 'agriculture').reduce((sum, p) => sum + p.area, 0),
            residential: plots.filter(p => p.category === 'residential').reduce((sum, p) => sum + p.area, 0),
            commercial: plots.filter(p => p.category === 'commercial').reduce((sum, p) => sum + p.area, 0)
        };

        new Chart(areaCanvas, {
            type: 'bar',
            data: {
                labels: ['🌾 Agriculture', '🏠 Residential', '🏢 Commercial'],
                datasets: [{
                    label: 'Total Area (sqft)',
                    data: [areaByCategory.agriculture, areaByCategory.residential, areaByCategory.commercial],
                    backgroundColor: ['#86efac', '#93c5fd', '#fca5a5'],
                    borderColor: ['#10b981', '#3b82f6', '#ef4444'],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
}

function setupAutoRefresh() {
    // Refresh analytics every 5 minutes
    setInterval(() => {
        loadAnalyticsData();
    }, 5 * 60 * 1000);
}

// ===== ADVANCED SEARCH & FILTER =====

async function advancedSearch(filters) {
    try {
        let query = `http://localhost:8080/api/plots`;
        const params = new URLSearchParams();

        if (filters.category) {
            params.append('category', filters.category);
        }
        if (filters.minArea) {
            params.append('minArea', filters.minArea);
        }
        if (filters.maxArea) {
            params.append('maxArea', filters.maxArea);
        }
        if (filters.ownerName) {
            params.append('ownerName', filters.ownerName);
        }

        if (params.toString()) {
            query += '?' + params.toString();
        }

        const response = await fetch(query);
        const filteredPlots = await response.json();

        displayFilteredResults(filteredPlots);
        return filteredPlots;
    } catch (error) {
        console.error('Search error:', error);
    }
}

function displayFilteredResults(plots) {
    const resultsList = document.getElementById('searchResults');
    if (!resultsList) return;

    if (plots.length === 0) {
        resultsList.innerHTML = '<p style="color: #999; padding: 12px;">No plots found</p>';
        return;
    }

    const html = plots.map(plot => `
        <div class="plot-result-item" onclick="zoomToPlot('${plot.plotNumber}')">
            <strong>${plot.plotNumber}</strong>
            <br>
            <small>Owner: ${plot.ownerName}</small>
            <br>
            <small>Category: ${plot.category}</small>
            <br>
            <small>Area: ${plot.area} sqft</small>
        </div>
    `).join('');

    resultsList.innerHTML = html;
}

function zoomToPlot(plotNumber) {
    // Zoom map to specific plot
    console.log('Zooming to plot:', plotNumber);
    // Implementation depends on how plots are stored in map
}

// ===== EXPORT FUNCTIONS =====

async function exportToCSV() {
    try {
        const response = await fetch('http://localhost:8080/api/plots');
        const plots = await response.json();

        // Convert to CSV
        let csv = 'Plot Number,Owner Name,Phone,Category,Area (sqft)\n';
        plots.forEach(plot => {
            csv += `"${plot.plotNumber}","${plot.ownerName}","${plot.phoneNumber}","${plot.category}","${plot.area}"\n`;
        });

        // Download
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `terrametric-plots-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();

        alert('CSV exported successfully!');
    } catch (error) {
        console.error('Export error:', error);
    }
}

async function exportToPDF() {
    try {
        const response = await fetch('http://localhost:8080/api/plots');
        const plots = await response.json();

        // Create PDF content (requires jsPDF library)
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        doc.text('TerraMetric - Plot Report', 10, 10);
        doc.text(`Generated: ${new Date().toLocaleString()}`, 10, 20);

        let yPosition = 40;
        plots.forEach((plot, index) => {
            if (yPosition > 250) {
                doc.addPage();
                yPosition = 10;
            }

            doc.text(`Plot ${index + 1}: ${plot.plotNumber}`, 10, yPosition);
            doc.text(`Owner: ${plot.ownerName}`, 15, yPosition + 7);
            doc.text(`Category: ${plot.category}`, 15, yPosition + 14);
            doc.text(`Area: ${plot.area} sqft`, 15, yPosition + 21);
            yPosition += 30;
        });

        doc.save('terrametric-plots.pdf');
        alert('PDF exported successfully!');
    } catch (error) {
        console.error('PDF export error:', error);
    }
}

// ===== MEASUREMENT TOOLS =====

let measurementMode = false;
let measurementPoints = [];
let measurementPolyline = null;

function startMeasurement() {
    measurementMode = true;
    measurementPoints = [];
    document.querySelector('body').style.cursor = 'crosshair';
    alert('Click on the map to measure distance. Press Escape to finish.');
}

function stopMeasurement() {
    measurementMode = false;
    document.querySelector('body').style.cursor = 'default';
    if (measurementPolyline) {
        map.removeLayer(measurementPolyline);
    }
    measurementPoints = [];
}

function calculateDistance(lat1, lon1, lat2, lon2) {
    // Haversine formula
    const R = 6371000; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
        Math.cos(φ1) * Math.cos(φ2) *
        Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
}

// Initialize map click handler for measurements
if (typeof map !== 'undefined') {
    map.on('click', function (e) {
        if (measurementMode) {
            const point = e.latlng;
            measurementPoints.push(point);

            if (measurementPoints.length > 1) {
                const dist = calculateDistance(
                    measurementPoints[measurementPoints.length - 2].lat,
                    measurementPoints[measurementPoints.length - 2].lng,
                    point.lat,
                    point.lng
                );

                L.marker(point, {
                    icon: L.divIcon({
                        className: 'measurement-marker',
                        html: `<div>${(dist / 1000).toFixed(2)} km</div>`
                    })
                }).addTo(map);
            }

            // Draw polyline
            if (measurementPoints.length > 1) {
                if (measurementPolyline) {
                    map.removeLayer(measurementPolyline);
                }
                measurementPolyline = L.polyline(measurementPoints, {
                    color: '#f59e0b',
                    weight: 3,
                    opacity: 0.8,
                    dashArray: '5, 5'
                }).addTo(map);
            }
        }
    });
}

// Toggle dark mode (backward compatibility wrapper for new theme system)
function toggleDarkMode() {
    // Use new unified theme system
    window.ThemeManager.toggle();
    window.ThemeManager.update();
}

// Load dark mode preference (handled by theme.js now)
if (localStorage.getItem('darkMode') === 'true') {
    window.ThemeManager.set('dark');
}
