

// Initialize the map
const map = new maplibregl.Map({
    container: 'map',
    style: `https://maps.geoapify.com/v1/styles/osm-bright/style.json?apiKey=${apiKey}`,
    center: listing.geometry.coordinates, // center at listing coordinates
    zoom: 9
});

// Add zoom controls
map.addControl(new maplibregl.NavigationControl());

// Add marker at coordinates
new maplibregl.Marker({color:"red"})
    .setLngLat(listing.geometry.coordinates)
    .setPopup(
        new maplibregl.Popup({offset:25}).setHTML(
            `<h3>${listing.location}</h3><p>Exact location will be provided after booking</p>`
        )
    )

    // use listing coordinates
    .addTo(map);
