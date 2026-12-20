
const video = document.getElementById("camera");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const cameraMessage = document.getElementById("camera-message");
const photoStrip = document.getElementById("photo-strip");

const startCamera = document.getElementById("startCamera");
const capture = document.getElementById("capture");
const reset = document.getElementById("reset");
const download = document.getElementById("download");

let stream = null;
let photos = [];
let selectedFrame = "pastel";

const MAX_PHOTOS = 4;

// START CAMERA

startCamera.addEventListener("click", async () => {
    try {
        stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: "user",
                width: { ideal: 1280 },
                height: { ideal: 960 }
            },
            audio: false
        });

        video.srcObject = stream;
        cameraMessage.style.display = "none";

    } catch (error) {
        alert("Camera tidak bisa diakses. Pastikan izin kamera sudah diberikan dan website menggunakan HTTPS.");
        console.error(error);
    }
});

// SELECT FRAME

document.querySelectorAll(".frame-option").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelectorAll(".frame-option")
            .forEach(item => item.classList.remove("active"));

        button.classList.add("active");

        selectedFrame = button.dataset.frame;

        photoStrip.className = "photo-strip " + selectedFrame;

    });

});

// CAPTURE PHOTO

capture.addEventListener("click", () => {

    if (!stream) {
        alert("Start Camera terlebih dahulu!");
        return;
    }

    if (photos.length >= MAX_PHOTOS) {
        alert("Kamu sudah mengambil 4 foto! Klik Reset untuk mulai lagi.");
        return;
    }

    if (!video.videoWidth) {
        alert("Tunggu kamera siap terlebih dahulu!");
        return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Mirror agar hasil sesuai preview kamera
    ctx.save();
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    ctx.restore();

    const image = canvas.toDataURL("image/png");

    photos.push(image);

    renderPhotos();

});

// DISPLAY PHOTOS

function renderPhotos() {

    photoStrip.innerHTML = "";

    const title = document.createElement("div");
    title.className = "strip-title";
    title.textContent = "YURAMI PHOTOBOOTH";

    photoStrip.appendChild(title);

    for (let i = 0; i < MAX_PHOTOS; i++) {

        const placeholder = document.createElement("div");
        placeholder.className = "photo-placeholder";

        if (photos[i]) {

            const img = document.createElement("img");
            img.src = photos[i];

            placeholder.appendChild(img);

        } else {

            placeholder.textContent = "Photo " + (i + 1);

        }

        photoStrip.appendChild(placeholder);

    }

    const footer = document.createElement("div");
    footer.className = "strip-footer";
    footer.textContent = "made with love ♡";

    photoStrip.appendChild(footer);

}

// RESET PHOTOS

reset.addEventListener("click", () => {

    photos = [];

    renderPhotos();

});

// DOWNLOAD PHOTO STRIP

download.addEventListener("click", async () => {

    if (photos.length === 0) {
        alert("Ambil foto terlebih dahulu!");
        return;
    }

    const output = document.createElement("canvas");

    const width = 700;
    const photoHeight = 420;
    const padding = 45;
    const headerHeight = 100;
    const footerHeight = 90;
    const gap = 25;

    output.width = width;

    output.height =
        padding * 2 +
        headerHeight +
        (photoHeight * 4) +
        (gap * 3) +
        footerHeight;

    const c = output.getContext("2d");

    // Background frame
    const colors = {
        pastel: "#ead5ed",
        retro: "#d6b795",
        kpop: "#e8d3f8",
        coquette: "#f7d5df"
    };

    c.fillStyle = colors[selectedFrame];
    c.fillRect(0, 0, width, output.height);

    // Frame border
    c.strokeStyle = "#ffffff";
    c.lineWidth = 12;
    c.strokeRect(8, 8, width - 16, output.height - 16);

    // Title
    c.fillStyle = "#795b70";
    c.font = "bold 30px Georgia";
    c.textAlign = "center";
    c.fillText("YURAMI PHOTOBOOTH", width / 2, 85);

    // Load photos
    const loadImage = src => new Promise(resolve => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.src = src;
    });

    for (let i = 0; i < MAX_PHOTOS; i++) {

        const y = padding + headerHeight +
            i * (photoHeight + gap);

        c.fillStyle = "rgba(255,255,255,0.5)";
        c.fillRect(padding, y, width - padding * 2, photoHeight);

        if (photos[i]) {

            const img = await loadImage(photos[i]);

            const scale = Math.max(
                (width - padding * 2) / img.width,
                photoHeight / img.height
            );

            const sw = (width - padding * 2) / scale;
            const sh = photoHeight / scale;

            const sx = (img.width - sw) / 2;
            const sy = (img.height - sh) / 2;

            c.drawImage(
                img,
                sx, sy, sw, sh,
                padding, y,
                width - padding * 2, photoHeight
            );

        }

    }

    // Footer
    c.fillStyle = "#795b70";
    c.font = "22px Georgia";
    c.fillText(
        "made with love ♡",
        width / 2,
        output.height - 40
    );

    // Save
    const link = document.createElement("a");
    link.download = "YURAMI-photobooth.png";
    link.href = output.toDataURL("image/png");
    link.click();

});
