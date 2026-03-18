
// SEARCH PLACE OR PLOT
async function searchLocation() {

    let query = document.getElementById("searchInput").value.trim();

    if (!query) {
        alert("Enter place or plot number");
        return;
    }


    // SEARCH PLOT NUMBER
    if (query.toUpperCase().startsWith("PLOT")) {

        try {

            let res = await fetch("http://localhost:8080/api/plots");

            let plots = await res.json();

            let plot = plots.find(p => p.plotNumber === query.toUpperCase());

            if (!plot) {
                alert("Plot not found");
                return;
            }

            let coords = JSON.parse(plot.coordinates);

            // Use coordinates as-is: saved as [lat, lng], Leaflet needs [lat, lng]
            let latlngs = coords;

            let layer = L.polygon(latlngs).addTo(map);

            map.fitBounds(layer.getBounds());

            // Show popup with plot info
            layer.bindPopup(
                `<b>Plot:</b> ${plot.plotNumber}<br>
                <b>Owner:</b> ${plot.ownerName || 'N/A'}<br>
                <b>Category:</b> ${plot.category || 'N/A'}<br>
                <b>Area:</b> ${(plot.area || 0).toFixed(2)} sqft<br>
                <b>Phone:</b> ${plot.phoneNumber || 'N/A'}`
            ).openPopup();

        } catch (err) {

            console.error(err);

            alert("Error searching plot");

        }

        return;
    }


    // SEARCH PLACE (OpenStreetMap)
    try {

        let url = `https://nominatim.openstreetmap.org/search?format=json&q=${query}`;

        let res = await fetch(url);

        let data = await res.json();

        if (data.length === 0) {
            alert("Place not found");
            return;
        }

        let lat = data[0].lat;
        let lon = data[0].lon;

        map.setView([lat, lon], 16);

    } catch (err) {

        console.error(err);

        alert("Place search failed");

    }

}
document.getElementById("searchInput").addEventListener("keypress", function (e) {

    if (e.key === "Enter") {
        searchLocation();
    }

});