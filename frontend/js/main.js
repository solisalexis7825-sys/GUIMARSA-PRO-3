let tramos = [];

const $ = id => document.getElementById(id);


// Proteger texto para mostrarlo en HTML.
function escapar(valor) {

    return String(valor ?? '').replace(/[&<>"']/g, caracter => ({

        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'

    }[caracter]));

}


// Mostrar estadísticas.
function mostrarEstadisticas() {

    $('totalTramos').textContent = tramos.length;

    $('tramosPendientes').textContent =
        tramos.filter(t => t.estado === 'Pendiente').length;

    $('tramosProceso').textContent =
        tramos.filter(t => t.estado === 'En proceso').length;

    $('tramosFinalizados').textContent =
        tramos.filter(t => t.estado === 'Finalizado').length;

}


// Mostrar tramos.
function mostrarTramos() {

    const busqueda = $('busqueda').value.trim().toLowerCase();

    const filtrados = tramos.filter(t =>

        `${t.cadenamiento} ${t.reporteOAM}`
            .toLowerCase()
            .includes(busqueda)

    );

    $('listaTramos').innerHTML = filtrados.length

        ? filtrados.map(t => `

            <article class="project-card">

                <h3>${escapar(t.cadenamiento)}</h3>

                <p>
                    <b>Reporte OAM:</b>
                    ${escapar(t.reporteOAM || '—')}
                </p>

                <p>
                    <b>Sentido:</b>
                    ${escapar(t.sentido)}
                </p>

                <p>
                    <b>Estado:</b>
                    ${escapar(t.estado)}
                    ·
                    <b>Avance:</b>
                    ${Number(t.avance) || 0}%
                </p>

                <p>
                    <b>Asignación:</b>
                    ${escapar(t.fechaAsignacion || '—')}
                    ·
                    <b>Reparación:</b>
                    ${escapar(t.fechaReparacion || '—')}
                </p>

                <p>
                    <b>GPS:</b>
                    ${t.latitud ?? '—'},
                    ${t.longitud ?? '—'}
                </p>

                <p>
                    <b>Observaciones:</b>
                    ${escapar(t.observaciones || '—')}
                </p>

                ${
                    t.fotografia
                    ? `<img src="${t.fotografia}" alt="Fotografía del tramo">`
                    : ''
                }

                <div class="project-actions">

                    <button class="blue" data-edit="${t._id}">
                        Editar
                    </button>

                    <button class="red" data-delete="${t._id}">
                        Eliminar
                    </button>

                </div>

            </article>

        `).join('')

        : '<p>No hay tramos que coincidan con la búsqueda.</p>';

    mostrarEstadisticas();

    actualizarMapa(tramos);

}


// Cargar tramos.
async function cargarTramos() {

    tramos = await obtenerTramos();

    mostrarTramos();

}


// Limpiar formulario.
function limpiarFormulario() {

    $('tramoId').value = '';

    $('formTitulo').textContent = 'Registrar nuevo tramo';

    $('formTramo').reset();

    $('avance').value = 0;

}


// Registrar o actualizar tramo.
$('formTramo').addEventListener('submit', async e => {

    e.preventDefault();

    const mensaje = $('formMensaje');

    mensaje.textContent = 'Guardando...';

    try {

        const id = $('tramoId').value;

        const lat = $('latitud').value;

        const lon = $('longitud').value;

        const avance = Number($('avance').value);

        if ((lat && !lon) || (!lat && lon)) {

            throw Error('Debes ingresar latitud y longitud juntas.');

        }

        if (!Number.isFinite(avance) || avance < 0 || avance > 100) {

            throw Error('El avance debe estar entre 0 y 100.');

        }

        const fotoFile = $('fotografia').files[0];

        const anterior = id
            ? tramos.find(t => t._id === id)
            : null;

        const fotografia = fotoFile
            ? await leerFoto(fotoFile)
            : (anterior?.fotografia || '');

        const datos = {

            cadenamiento: $('cadenamiento').value.trim(),

            reporteOAM: $('reporteOAM').value.trim(),

            sentido: $('sentido').value,

            fechaAsignacion: $('fechaAsignacion').value,

            fechaReparacion: $('fechaReparacion').value,

            estado: $('estado').value,

            avance,

            latitud: lat === '' ? null : Number(lat),

            longitud: lon === '' ? null : Number(lon),

            observaciones: $('observaciones').value.trim(),

            fotografia

        };

        await guardarTramo(datos, id);

        limpiarFormulario();

        await cargarTramos();

        mensaje.textContent = 'Tramo guardado correctamente.';

    } catch (error) {

        mensaje.textContent = error.message;

    }

});


// Editar y eliminar.
$('listaTramos').addEventListener('click', async e => {

    const editar = e.target.dataset.edit;

    const eliminar = e.target.dataset.delete;

    try {

        if (editar) {

            const tramo = tramos.find(t => t._id === editar);

            if (!tramo) return;

            $('tramoId').value = tramo._id;

            const campos = [

                'cadenamiento',
                'reporteOAM',
                'sentido',
                'fechaAsignacion',
                'fechaReparacion',
                'estado',
                'avance',
                'latitud',
                'longitud',
                'observaciones'

            ];

            campos.forEach(campo => {

                $(campo).value = tramo[campo] ?? '';

            });

            $('fotografia').value = '';

            $('formTitulo').textContent = 'Editar tramo';

            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });

        }

        if (
            eliminar &&
            confirm('¿Seguro que deseas eliminar este tramo?')
        ) {

            await borrarTramo(eliminar);

            await cargarTramos();

        }

    } catch (error) {

        alert(error.message);

    }

});


// Descargar archivos.
function descargar(nombre, contenido, tipo) {

    const enlace = document.createElement('a');

    const url = URL.createObjectURL(
        new Blob([contenido], { type: tipo })
    );

    enlace.href = url;

    enlace.download = nombre;

    enlace.click();

    URL.revokeObjectURL(url);

}


// Exportar CSV.
function exportarCSV() {

    const columnas = [

        'cadenamiento',
        'reporteOAM',
        'sentido',
        'fechaAsignacion',
        'fechaReparacion',
        'estado',
        'avance',
        'latitud',
        'longitud',
        'observaciones'

    ];

    const csv = [

        columnas.join(','),

        ...tramos.map(t =>

            columnas.map(k =>

                '"' + String(t[k] ?? '').replace(/"/g, '""') + '"'

            ).join(',')

        )

    ].join('\r\n');

    descargar(
        'guimarsa-tramos.csv',
        '\uFEFF' + csv,
        'text/csv;charset=utf-8;'
    );

}


// Descargar respaldo.
function exportarRespaldo() {

    descargar(

        'respaldo-guimarsa.json',

        JSON.stringify({

            sistema: 'GUIMARSA PRO 3.0',

            fecha: new Date().toISOString(),

            tramos

        }, null, 2),

        'application/json'

    );

}


// Restaurar respaldo.
async function importarRespaldo(file) {

    try {

        const data = JSON.parse(await file.text());

        if (!Array.isArray(data.tramos)) {

            throw Error('El archivo no contiene una lista de tramos válida.');

        }

        if (!confirm(
            `Se importarán ${data.tramos.length} registros. Los registros existentes no se borrarán. ¿Continuar?`
        )) return;

        for (const tramo of data.tramos) {

            const {
                _id,
                __v,
                createdAt,
                updatedAt,
                creadoPor,
                ...datos
            } = tramo;

            await guardarTramo(datos, null);

        }

        await cargarTramos();

        alert('Respaldo importado.');

    } catch (error) {

        alert('No se pudo restaurar: ' + error.message);

    } finally {

        $('archivoRespaldo').value = '';

    }

}


// Eventos.
$('logoutBtn').addEventListener('click', cerrarSesion);

$('busqueda').addEventListener('input', mostrarTramos);

$('limpiarBtn').addEventListener('click', () => {

    setTimeout(limpiarFormulario, 0);

});


// Obtener GPS.
$('gpsBtn').addEventListener('click', () => {

    if (!navigator.geolocation) {

        return alert('Este navegador no permite obtener GPS.');

    }

    navigator.geolocation.getCurrentPosition(

        posicion => {

            $('latitud').value = posicion.coords.latitude;

            $('longitud').value = posicion.coords.longitude;

        },

        () => {

            alert(
                'No se pudo obtener la ubicación. Revisa los permisos del navegador.'
            );

        },

        {
            enableHighAccuracy: true,
            timeout: 10000
        }

    );

});


// Botones de exportación y respaldo.
$('csvBtn').addEventListener('click', exportarCSV);

$('backupBtn').addEventListener('click', exportarRespaldo);

$('restoreBtn').addEventListener('click', () => {

    $('archivoRespaldo').click();

});

$('archivoRespaldo').addEventListener('change', e => {

    if (e.target.files[0]) {

        importarRespaldo(e.target.files[0]);

    }

});


// Botones del mapa.
$('callesBtn').addEventListener('click', mostrarCalles);

$('sateliteBtn').addEventListener('click', mostrarSatelite);

$('recorridoBtn').addEventListener('click', alternarRecorrido);

$('centrarBtn').addEventListener('click', centrarMapa);


// Iniciar sistema.
(async () => {

    const usuario = await verificarSesion();

    if (!usuario) return;

    iniciarMapa();

    try {

        await cargarTramos();

    } catch (error) {

        alert(error.message);

    }

})();