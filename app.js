// 1. Initialize Map with Rotation and Fixed View
// Note: 'bearing: 90' rotates the map 90 degrees. Change this number (e.g., -90, 45) to align your campus perfectly.
const map = L.map("map", {
    center: [18.65200787854534, 73.76184766442634], // Center of PCCOE
    zoom: 17,                   // Fixed Zoom level
    rotate: true,               // ENABLE ROTATION (Requires the plugin)
    touchRotate: true,          // Allow 2-finger rotation on mobile
    bearing: 90,                // Rotate by 90 degrees
    scrollWheelZoom: false,     // keeps map steady (no accidental zooming)
    doubleClickZoom: false,
    boxZoom: false
});

// 2. Add Tiles
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 20,
  attribution: "© OpenStreetMap contributors"
}).addTo(map);

let allPaths;
let drawnLayer;

// 3. Fetch GeoJSON
fetch("paths.geojson")
  .then(res => res.json())
  .then(data => {
    allPaths = data;

    // Optional: Draw all faint gray paths so you can see if data loaded
    const baseLayer = L.geoJSON(allPaths, {
      style: { color: "#cccccc", weight: 3, opacity: 0.5 }
    }).addTo(map);

    // NOTE: I removed the auto-center code here so the map stays fixed where you set it above.

    // Populate Dropdowns
    const startSel = document.getElementById("startSelect");
    const endSel = document.getElementById("endSelect");

    // Use a Set to avoid duplicate names
    const places = new Set();
    data.features.forEach(f => {
      if(f.properties.start) places.add(f.properties.start);
      if(f.properties.end) places.add(f.properties.end);
    });

    places.forEach(p => {
      const opt1 = document.createElement("option");
      opt1.value = p; 
      opt1.innerText = p;
      startSel.appendChild(opt1);

      const opt2 = document.createElement("option");
      opt2.value = p; 
      opt2.innerText = p;
      endSel.appendChild(opt2);
    });
  })
  .catch(err => console.error("Error loading GeoJSON:", err));

// 4. Show Path Function
function showPath() {
  const startVal = document.getElementById("startSelect").value;
  const endVal = document.getElementById("endSelect").value;

  if (!startVal || !endVal) {
      alert("Please select both a source and destination.");
      return;
  }

  // Clear previous red line
  if (drawnLayer) map.removeLayer(drawnLayer);

  // Find the feature that matches BOTH start and end
  const selected = allPaths.features.filter(f =>
    f.properties.start === startVal &&
    f.properties.end === endVal
  );

  if (selected.length === 0) {
    alert(`No direct path found between ${startVal} and ${endVal} in the data.`);
    return;
  }

  // Draw the red path
  drawnLayer = L.geoJSON(selected, {
    style: { color: "red", weight: 5 }
  }).addTo(map);

  // IMPORTANT: I commented this out so the camera DOES NOT move when you show a path.
  // map.fitBounds(drawnLayer.getBounds()); 
}


