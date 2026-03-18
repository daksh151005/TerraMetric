// SAVE PLOT
async function savePlot() {

    try {

        if (!window.currentLayer) {
            alert("❌ Draw plot first");
            return;
        }

        // Get form elements with null checks and debugging
        console.log('Attempting to save plot...');

        const ownerInput = document.getElementById("ownerNamePopup");
        const phoneInput = document.getElementById("phoneNumberPopup");
        const categoryInput = document.getElementById("categoryPopup");

        console.log('Form elements found:', {
            ownerInput: !!ownerInput,
            phoneInput: !!phoneInput,
            categoryInput: !!categoryInput
        });

        if (!ownerInput) {
            console.error('❌ ownerNamePopup not found. Available elements:', document.querySelectorAll('input, select').length);
            alert("❌ Owner name field not found. Please refresh the page.");
            return;
        }

        if (!phoneInput) {
            console.error('❌ phoneNumberPopup not found');
            alert("❌ Phone field not found. Please refresh the page.");
            return;
        }

        if (!categoryInput) {
            console.error('❌ categoryPopup not found');
            alert("❌ Category field not found. Please refresh the page.");
            return;
        }

        let owner = ownerInput.value.trim();
        let phone = phoneInput.value.trim();
        let category = categoryInput.value;

        console.log('Form data:', { owner, phone, category });

        if (owner === "") {
            alert("❌ Please enter owner name");
            return;
        }

        // Generate plot number if not exists
        let plotNumber = window.nextPlotNumber || Date.now();

        // coordinates
        let latlngs = window.currentLayer.getLatLngs()[0];

        let coords = [];

        latlngs.forEach(p => {
            coords.push([p.lat, p.lng]); // [lat, lng] format
        });

        // Calculate area if not already calculated
        const area = window.currentArea || 0;

        // send to backend
        let plotData = {
            plotNumber: plotNumber,
            ownerName: owner,
            phoneNumber: phone || "N/A",
            category: category,
            coordinates: JSON.stringify(coords),
            area: area,
            boundaryLengths: JSON.stringify(window.currentBoundaries || [])
        };

        console.log('Saving plot:', plotData);

        let res = await fetch("http://localhost:8080/api/plots", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(plotData)
        });

        if (!res.ok) {
            throw new Error("Server error: " + res.status);
        }

        let saved = await res.json();

        console.log('Plot saved:', saved);

        // popup on parcel
        window.currentLayer.bindPopup(
            `<b>Plot:</b> ${saved.plotNumber}<br>
<b>Owner:</b> ${saved.ownerName}<br>
<b>Phone:</b> ${saved.phoneNumber}<br>
<b>Category:</b> ${saved.category}<br>
<b>Area:</b> ${saved.area ? saved.area.toFixed(2) : '0'} sqft`
        ).openPopup();

        // plot label
        let center = window.currentLayer.getBounds().getCenter();

        L.marker(center, {
            icon: L.divIcon({
                className: "plot-label",
                html: `<b>${saved.plotNumber}</b>`,
                iconSize: [30, 30],
                iconAnchor: [15, 15]
            })
        }).addTo(map);

        closePopup();

        alert(`✅ Plot saved successfully!\n\nPlot #: ${saved.plotNumber}\nOwner: ${saved.ownerName}\nCategory: ${saved.category}\nArea: ${saved.area ? saved.area.toFixed(2) : '0'} sqft`);

        // Clear form for next plot (with safety checks)
        const ownerField = document.getElementById("ownerNamePopup");
        const phoneField = document.getElementById("phoneNumberPopup");
        const categoryField = document.getElementById("categoryPopup");

        if (ownerField) ownerField.value = '';
        if (phoneField) phoneField.value = '';
        if (categoryField) categoryField.value = 'agriculture';

        loadPlotsList();
    } catch (err) {

        console.error('Error saving plot:', err);

        alert("❌ Error saving plot: " + err.message);

    }

}



// LOAD ALL PLOTS
async function loadPlots() {

    try {
        console.log('Loading plots from backend...');

        let res = await fetch("http://localhost:8080/api/plots");

        if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
        }

        let plots = await res.json();

        console.log('Plots loaded:', plots);

        if (!Array.isArray(plots)) {
            console.error('❌ Response is not an array:', plots);
            alert('❌ Error: Invalid data format from server');
            return;
        }

        if (plots.length === 0) {
            alert('ℹ️ No plots found in database');
            return;
        }

        let successCount = 0;
        let errorCount = 0;

        plots.forEach((plot, index) => {
            try {
                console.log(`Processing plot ${plot.plotNumber}:`, plot);

                let coords = JSON.parse(plot.coordinates);
                console.log(`  Coordinates parsed:`, coords);

                // Use coordinates as-is: they are saved as [lat, lng] and Leaflet needs [lat, lng]
                // NO SWAPPING NEEDED
                let latlngs = coords;

                console.log(`  Final latlngs for Leaflet:`, latlngs);

                // Validate coordinates
                if (!Array.isArray(latlngs) || latlngs.length < 3) {
                    throw new Error(`Invalid polygon: needs at least 3 points, got ${latlngs.length}`);
                }

                let layer = L.polygon(latlngs, {
                    color: getCategoryColor(plot.category),
                    fillOpacity: 0.4,
                    fillColor: getCategoryColor(plot.category),
                    weight: 2
                }).addTo(map);

                layer.bindPopup(
                    `<b>Plot:</b> ${plot.plotNumber}<br>
<b>Owner:</b> ${plot.ownerName}<br>
<b>Phone:</b> ${plot.phoneNumber}<br>
<b>Category:</b> ${plot.category}<br>
<b>Area:</b> ${typeof formatArea === 'function' ? formatArea(plot.area) : (plot.area + ' sqft')}`
                );

                let center = layer.getBounds().getCenter();

                console.log(`  Polygon center:`, center);

                L.marker(center, {
                    icon: L.divIcon({
                        className: "plot-label",
                        html: `<b>${plot.plotNumber}</b>`,
                        iconSize: [30, 30],
                        iconAnchor: [15, 15]
                    })
                }).addTo(map);

                // Zoom to first plot
                if (index === 0) {
                    map.fitBounds(layer.getBounds(), { padding: [50, 50] });
                    console.log(`  Zoomed to first plot`);
                }

                successCount++;
                console.log(`✅ Plot ${plot.plotNumber} loaded successfully at coordinates:`, center);

            } catch (plotError) {
                errorCount++;
                console.error(`❌ Error loading plot ${index} (${plot.plotNumber}):`, plotError);
                console.error(`  Plot data:`, plot);
            }
        });

        console.log(`Plot loading complete: ${successCount} successful, ${errorCount} failed`);

    } catch (err) {
        console.error('❌ Error loading plots:', err);
        alert(`❌ Error loading plots: ${err.message}\n\nMake sure the server is running at http://localhost:8080`);
    }

}



// CATEGORY COLOR
function getCategoryColor(category) {

    if (category === "agriculture") return "#16a34a";
    if (category === "residential") return "#2563eb";
    if (category === "commercial") return "#dc2626";

    return "#555";

}
async function loadPlotsList() {

    try {

        const response = await fetch("http://localhost:8080/api/plots");

        const plots = await response.json();

        const container = document.getElementById("savedPlotsList");

        if (!container) return;

        container.innerHTML = "";

        plots.forEach(plot => {

            const div = document.createElement("div");

            div.className = "plotItem";

            // Format area using unit conversion system
            const formattedArea = typeof formatArea === 'function'
                ? formatArea(plot.area || 0)
                : (plot.area || 0) + ' sqft';

            div.innerHTML = `
<b>${plot.plotNumber}</b><br>
Owner: ${plot.ownerName || "N/A"}<br>
Area: ${formattedArea}
`;

            container.appendChild(div);

        });

    } catch (err) {

        console.error("Failed to load plots:", err);

    }

}



// VIEW DATABASE
async function viewPlotDatabase() {

    let res = await fetch("http://localhost:8080/api/plots");

    let plots = await res.json();

    let rows = "";

    plots.forEach(p => {

        rows += `
<tr>
<td>${p.plotNumber}</td>
<td>${p.ownerName}</td>
<td>${p.phoneNumber}</td>
<td>${p.category}</td>
<td>${typeof formatArea === 'function' ? formatArea(p.area) : p.area + ' sqft'}</td>
</tr>
`;

    });

    let html = `
<h2>Plot Records</h2>
<table border="1" style="border-collapse:collapse; width: 100%; margin-bottom: 20px;">
<tr style="background-color: #f0f0f0;">
<th style="padding: 8px; text-align: left;">Plot Number</th>
<th style="padding: 8px; text-align: left;">Owner Name</th>
<th style="padding: 8px; text-align: left;">Phone Number</th>
<th style="padding: 8px; text-align: left;">Category</th>
<th style="padding: 8px; text-align: left;">Area</th>
</tr>
${rows}
</table>
<p style="text-align: center; color: #666; font-size: 12px;">Generated by TerraMetric - ${new Date().toLocaleString()}</p>
`;

    let win = window.open("");
    win.document.write(html);

}
window.onload = function () {

    loadPlotsList();

};