const preview = document.getElementById("preview");

const btnOCR = document.getElementById("btnOCR");
const resultText = document.getElementById("resultText");
const copyBtn = document.getElementById("copyBtn");

const btnLocation = document.getElementById("btnLocation");
const coords = document.getElementById("coords");

const imageGallery = document.getElementById("imageGallery");
const imageCamera = document.getElementById("imageCamera");

const btnGallery = document.getElementById("btnGallery");
const btnCamera = document.getElementById("btnCamera");

let map;
let currentFile = null;

//Botones para seleccionar imagen

btnGallery.addEventListener("click", () => {
    imageGallery.click();
});

btnCamera.addEventListener("click", () => {
    imageCamera.click();
});

//Carga la imagen

imageGallery.addEventListener("change", () => {
    if (imageGallery.files.length > 0) {
        currentFile = imageGallery.files[0];
        preview.src = URL.createObjectURL(currentFile);
    }
});

imageCamera.addEventListener("change", () => {
    if (imageCamera.files.length > 0) {
        currentFile = imageCamera.files[0];
        preview.src = URL.createObjectURL(currentFile);
    }
});

//OCR

btnOCR.addEventListener("click", async () => {

    if (!currentFile) {
        alert("Selecciona una imagen primero");
        return;
    }

    resultText.value = "Procesando...";

    try {

        const reader = new FileReader();

        reader.onload = async function(e) {

            try {

                const { data: { text } } = await Tesseract.recognize(
                    e.target.result,
                    'spa',
                    {
                        logger: m => console.log(m)
                    }
                );

                resultText.value = text;

            } catch (err) {

                console.error(err);
                alert("Error OCR: " + err.message);
                resultText.value = "Error al procesar imagen";

            }
        };

        reader.readAsDataURL(currentFile);

    } catch (err) {

        console.error(err);
        alert("Error archivo: " + err.message);
        resultText.value = "Error al leer imagen";

    }
});

//Copiar texto

copyBtn.addEventListener("click", () => {

    if (resultText.value.trim() === "") {
        alert("No hay texto para copiar");
        return;
    }

    navigator.clipboard.writeText(resultText.value);
    alert("Texto copiado");
});

//Geolocalización

btnLocation.addEventListener("click", () => {

    if (!navigator.geolocation) {
        alert("La geolocalización no está disponible");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        mostrarUbicacion,
        mostrarError,
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
});

function mostrarUbicacion(position) {

    const lat = position.coords.latitude;
    const lng = position.coords.longitude;

    coords.innerHTML = `
        Latitud: ${lat}<br>
        Longitud: ${lng}
    `;

    if (map) {
        map.remove();
    }

    map = L.map('map').setView([lat, lng], 15);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    L.marker([lat, lng])
        .addTo(map)
        .bindPopup("Ubicación actual")
        .openPopup();
}

function mostrarError(error) {

    switch (error.code) {

        case error.PERMISSION_DENIED:
            alert("Permiso de ubicación denegado");
            break;

        case error.POSITION_UNAVAILABLE:
            console.log("Ubicación no disponible temporalmente");
            break;

        case error.TIMEOUT:
            alert("Tiempo agotado buscando ubicación");
            break;

        default:
            console.log("Error geolocalización:", error);
    }
}

//Service worker

if ("serviceWorker" in navigator) {

    window.addEventListener("load", () => {

        navigator.serviceWorker.register("./service-worker.js")
            .then(() => console.log("Service Worker registrado"))
            .catch(err => console.log(err));

    });
}