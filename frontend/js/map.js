window.nextPlotNumber = "";
// Initialize map
var map = L.map("map").setView([30.7168, 76.4683], 17);

// Google Hybrid satellite
var googleHybrid = L.tileLayer(
    "https://{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}",
    {
        maxZoom: 20,
        subdomains: ["mt0", "mt1", "mt2", "mt3"]
    }
).addTo(map);


// Parcel layer
var parcelLayer = new L.FeatureGroup();
map.addLayer(parcelLayer);


// Draw control
var drawControl = new L.Control.Draw({

    position: "topright",

    draw: {
        polygon: {
            allowIntersection: false,
            showArea: true,
            shapeOptions: {
                color: "#2563eb"
            }
        },
        rectangle: false,
        circle: false,
        marker: false,
        polyline: false
    },

    edit: {
        featureGroup: parcelLayer,
        remove: true
    }

});

map.addControl(drawControl);


// GLOBAL VARIABLES
window.currentLayer = null;
window.currentArea = 0;
window.currentCoordinates = [];
window.currentBoundaries = [];
window.boundaryLabels = [];


// POLYGON FINISHED
map.on(L.Draw.Event.CREATED, function (e) {

    let layer = e.layer;

    parcelLayer.addLayer(layer);

    window.currentLayer = layer;

    // calculate area and boundaries
    calculateArea(layer);

    // generate next plot number
    loadNextPlotNumber();

    // open owner popup
    openOwnerPopup();

});


// CATEGORY STYLE
function getCategoryStyle(category) {

    if (category === "agriculture") {
        return { color: "#16a34a", fillColor: "#86efac", fillOpacity: 0.4 };
    }

    if (category === "residential") {
        return { color: "#2563eb", fillColor: "#93c5fd", fillOpacity: 0.4 };
    }

    if (category === "commercial") {
        return { color: "#dc2626", fillColor: "#fca5a5", fillOpacity: 0.4 };
    }

    return { color: "#2563eb", fillOpacity: 0.3 };

}


// AREA CALCULATION
function calculateArea(layer) {

    let latlngs = layer.getLatLngs()[0];

    let coords = [];

    latlngs.forEach(p => {
        coords.push([p.lng, p.lat]);
    });

    // close polygon for turf
    coords.push(coords[0]);

    window.currentCoordinates = coords;

    let polygon = turf.polygon([coords]);

    let sqm = turf.area(polygon);

    let sqft = sqm * 10.7639;

    window.currentArea = sqft.toFixed(2);

    // Update area display using unit conversion system
    if (typeof setTotalArea === 'function') {
        setTotalArea(window.currentArea);
    }

    calculateBoundaries(latlngs);

}


// BOUNDARY DISTANCE LABELS
function calculateBoundaries(latlngs) {

    window.currentBoundaries = [];

    // remove previous labels
    boundaryLabels.forEach(l => map.removeLayer(l));
    boundaryLabels = [];

    for (let i = 0; i < latlngs.length; i++) {

        let p1 = latlngs[i];
        let p2 = latlngs[(i + 1) % latlngs.length];

        let dist = map.distance(p1, p2);

        let ft = (dist * 3.28084).toFixed(2);

        window.currentBoundaries.push(ft);

        // midpoint
        let midLat = (p1.lat + p2.lat) / 2;
        let midLng = (p1.lng + p2.lng) / 2;

        let label = L.marker([midLat, midLng], {
            icon: L.divIcon({
                className: "boundary-label",
                html: `${ft} ft`
            }),
            interactive: false
        }).addTo(map);

        boundaryLabels.push(label);

    }

}


// NEXT PLOT NUMBER
async function loadNextPlotNumber() {

    try {

        let res = await fetch("http://localhost:8080/api/plots/next-number");

        let num = await res.text();

        window.nextPlotNumber = num;

        // set popup field
        let popupInput = document.getElementById("plotNumberPopup");

        if (popupInput) {
            popupInput.value = num;
        }

    } catch (err) {

        console.error("Plot number error", err);

    }

}


// POPUP CONTROLS
function openOwnerPopup() {
    console.log('Opening owner popup...');

    const popupElement = document.getElementById("ownerPopup");
    console.log('Popup element found:', !!popupElement);

    if (!popupElement) {
        console.error('❌ ownerPopup element not found!');
        alert('❌ Popup element not found. Please refresh the page.');
        return;
    }

    // Check form inputs
    const ownerInput = popupElement.querySelector('#ownerNamePopup');
    const phoneInput = popupElement.querySelector('#phoneNumberPopup');
    const categoryInput = popupElement.querySelector('#categoryPopup');

    console.log('Form inputs found:', {
        owner: !!ownerInput,
        phone: !!phoneInput,
        category: !!categoryInput
    });

    // Show popup
    popupElement.classList.add('show');
    popupElement.style.display = 'flex';
    popupElement.style.visibility = 'visible';
    popupElement.style.opacity = '1';

    console.log('Popup displayed. Popup classes:', popupElement.className);
    console.log('Popup computed display:', window.getComputedStyle(popupElement).display);

    // Focus first input
    setTimeout(() => {
        const firstInput = popupElement.querySelector('input');
        if (firstInput) {
            firstInput.focus();
            console.log('Focus set to owner input');
        }
    }, 100);
}

function closePopup() {
    const popupElement = document.getElementById("ownerPopup");
    if (popupElement) {
        popupElement.classList.remove('show');
        popupElement.style.display = 'none';
        popupElement.style.visibility = 'hidden';
        popupElement.style.opacity = '0';
    }
}