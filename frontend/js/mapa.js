let mapa;

let capaMarcadores;
let capaRecorrido;
let capaCalles;
let capaSatelite;

let recorridoVisible = true;


// Iniciar mapa.
function iniciarMapa() {

    mapa = L.map('mapaTramos').setView(
        [20.1011, -98.7591],
        11
    );

    capaCalles = L.tileLayer(
        'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        {
            maxZoom: 19,
            attribution: '&copy; OpenStreetMap'
        }
    );

    capaSatelite = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
            attribution: 'Tiles &copy; Esri'
        }
    );

    capaCalles.addTo(mapa);

    capaMarcadores = L.layerGroup().addTo(mapa);

    capaRecorrido = L.polyline([], {
        color: '#d4a843',
        weight: 5
    }).addTo(mapa);

}


// Actualizar marcadores.
function actualizarMapa(tramos) {

    if (!mapa) return;

    capaMarcadores.clearLayers();

    const puntos = [];

    tramos.forEach(tramo => {

        if (
            Number.isFinite(tramo.latitud) &&
            Number.isFinite(tramo.longitud)
        ) {

            const punto = [
                tramo.latitud,
                tramo.longitud
            ];

            puntos.push(punto);

            const marcador = L.marker(punto).addTo(capaMarcadores);

            const street =
                `https://www.google.com/maps?q=&layer=c&cbll=${tramo.latitud},${tramo.longitud}`;

            marcador.bindPopup(`

                <strong>${escapar(tramo.cadenamiento)}</strong>

                <br>

                Reporte:
                ${escapar(tramo.reporteOAM || 'Sin reporte')}

                <br>

                Estado:
                ${escapar(tramo.estado)}

                <br>

                <a
                    target="_blank"
                    rel="noopener"
                    href="${street}"
                >
                    Abrir Street View / Maps
                </a>

            `);

        }

    });

    capaRecorrido.setLatLngs(puntos);

    if (!recorridoVisible) {

        mapa.removeLayer(capaRecorrido);

    } else if (!mapa.hasLayer(capaRecorrido)) {

        capaRecorrido.addTo(mapa);

    }

}


// Mostrar calles.
function mostrarCalles() {

    if (mapa.hasLayer(capaSatelite)) {
        mapa.removeLayer(capaSatelite);
    }

    capaCalles.addTo(mapa);

}


// Mostrar satélite.
function mostrarSatelite() {

    if (mapa.hasLayer(capaCalles)) {
        mapa.removeLayer(capaCalles);
    }

    capaSatelite.addTo(mapa);

}


// Mostrar u ocultar recorrido.
function alternarRecorrido() {

    recorridoVisible = !recorridoVisible;

    if (recorridoVisible) {

        capaRecorrido.addTo(mapa);

    } else {

        mapa.removeLayer(capaRecorrido);

    }

}


// Centrar mapa.
function centrarMapa() {

    const puntos = capaMarcadores
        .getLayers()
        .map(m => m.getLatLng());

    if (puntos.length) {

        mapa.fitBounds(
            L.latLngBounds(puntos).pad(0.2)
        );

    } else {

        mapa.setView([20.1011, -98.7591], 11);

    }

}