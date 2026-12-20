
const video = document.getElementById("camera");
const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");

const photoStrip = document.getElementById("photo-strip");
const cameraMessage = document.getElementById("camera-message");

const startCamera = document.getElementById("startCamera");
const switchCamera = document.getElementById("switchCamera");
const capture = document.getElementById("capture");
const reset = document.getElementById("reset");
const download = document.getElementById("download");
const resetDesign = document.getElementById("resetDesign");

const photoCount = document.getElementById("photo-count");
const cameraStatus = document.getElementById("camera-status");

const galleryInput = document.getElementById("galleryInput");
const galleryButton = document.getElementById("galleryButton");

const MAX_PHOTOS = 4;

let stream = null;
let photos = [];
let selectedFrame = "pastel";
let selectedFilter = "normal";
let selectedStickers = [];
let selectedDolls = [];
let cameraFacing = "user";

// FILTERS

const filters = {
    normal: "none",
    soft: "brightness(1.08) contrast(0.92) saturate(0.85) sepia(0.08)",
    vintage: "sepia(0.3) contrast(0.9) saturate(0.8)",
    cream: "sepia(0.18) brightness(1.08) saturate(0.75)",
    dreamy: "brightness(1.13) saturate(0.85) contrast(0.85)",
    bw: "grayscale(1) contrast(1.05)"
};

// FRAME SELECTION

document.querySelectorAll(".frame-option").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelectorAll(".frame-option")
            .forEach(item => item.classList.remove("active"));

        button.classList.add("active");

        selectedFrame = button.dataset.frame;

        photoStrip.className = "photo-strip " + selectedFrame;

    });

});

// FILTER SELECTION

document.querySelectorAll(".filter-option").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelectorAll(".filter-option")
            .forEach(item => item.classList.remove("active"));

        button.classList.add("active");

        selectedFilter = button.dataset.filter;

        video.style.filter = filters[selectedFilter];

    });

});

// STICKER SELECTION

document.querySelectorAll(".sticker-option").forEach(button => {

    button.addEventListener("click", () => {

        const sticker = button.dataset.sticker;

        if (selectedStickers.includes(sticker)) {

            selectedStickers = selectedStickers.filter(
                item => item !== sticker
            );

            button.classList.remove("active");

        } else {

            selectedStickers.push(sticker);

            button.classList.add("active");

        }

        renderPhotos();

    });

});

// KPOP DOLL SELECTION

document.querySelectorAll(".doll-option").forEach(button => {

    button.addEventListener("click", () => {

        const doll = button.dataset.doll;

        if (selectedDolls.includes(doll)) {

            selectedDolls = selectedDolls.filter(
                item => item !== doll
            );

            button.classList.remove("active");

        } else {

            selectedDolls.push(doll);

            button.classList.add("active");

        }

        renderPhotos();

    });

});

// CAMERA

async function openCamera() {

    try {

        if (stream) {

            stream.getTracks().forEach(track => track.stop());

            stream = null;

        }

        cameraStatus.textContent = "Connecting camera...";

        stream = await navigator.mediaDevices.getUserMedia({

            audio: false,

            video: {
                facingMode: { ideal: cameraFacing },
                width: { ideal: 1280 },
                height: { ideal: 960 }
            }

        });

        video.srcObject = stream;

        await video.play();

        // Kamera tidak mirror

        video.style.transform = "none";

        video.style.filter = filters[selectedFilter];

        cameraMessage.style.display = "none";

        cameraStatus.textContent =
            cameraFacing === "user"
            ? "♡ Front camera active"
            : "♡ Back camera active";

    } catch (error) {

        console.error(error);

        cameraStatus.textContent = "Camera failed to open.";

        alert(
            "Kamera gagal dibuka. Periksa izin kamera dan pastikan website menggunakan HTTPS."
        );

    }

}

// START FRONT CAMERA

startCamera.addEventListener("click", () => {

    cameraFacing = "user";

    openCamera();

});

// SWITCH FRONT / BACK CAMERA

switchCamera.addEventListener("click", () => {

    cameraFacing =
        cameraFacing === "user"
        ? "environment"
        : "user";

    openCamera();

});

// CAPTURE PHOTO

capture.addEventListener("click", () => {

    if (!stream || !video.videoWidth) {

        alert("Nyalakan kamera terlebih dahulu!");

        return;

    }

    if (photos.length >= MAX_PHOTOS) {

        alert("Photostrip sudah penuh! Klik Reset Photos.");

        return;

    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Foto asli tanpa mirror dan tanpa filter permanen.
    // Filter akan diterapkan saat ditampilkan dan diunduh.

    ctx.filter = "none";

    ctx.drawImage(
        video,
        0,
        0,
        canvas.width,
        canvas.height
    );

    const photo = canvas.toDataURL("image/jpeg", 0.92);

    photos.push({
        image: photo,
        filter: selectedFilter
    });

    renderPhotos();

});

// ADD PHOTOS FROM GALLERY

galleryButton.addEventListener("click", () => {

    if (photos.length >= MAX_PHOTOS) {

        alert("Photostrip sudah penuh! Maksimal 4 foto.");

        return;

    }

    galleryInput.click();

});

galleryInput.addEventListener("change", async () => {

    const files = Array.from(galleryInput.files || []);

    if (!files.length) return;

    const remaining = MAX_PHOTOS - photos.length;

    const selectedFiles = files
        .filter(file => file.type.startsWith("image/"))
        .slice(0, remaining);

    if (selectedFiles.length === 0) {

        alert("Tidak ada foto yang bisa ditambahkan.");

        galleryInput.value = "";

        return;

    }

    for (const file of selectedFiles) {

        try {

            const image = await new Promise((resolve, reject) => {

                const reader = new FileReader();

                reader.onload = () => resolve(reader.result);

                reader.onerror = reject;

                reader.readAsDataURL(file);

            });

            photos.push({
                image: image,
                filter: selectedFilter
            });

        } catch (error) {

            console.error("Gagal membaca foto:", error);

        }

    }

    renderPhotos();

    if (files.length > remaining) {

        alert(
            "Hanya " + remaining +
            " foto yang ditambahkan karena slot photostrip terbatas."
        );

    }

    galleryInput.value = "";

});

// RENDER PHOTO STRIP

function renderPhotos() {

    photoStrip.innerHTML = "";

    // TITLE

    const title = document.createElement("div");

    title.className = "strip-title";

    title.textContent = "YURAMI PHOTOBOOTH";

    photoStrip.appendChild(title);

    // PHOTO SLOTS

    const slots = document.createElement("div");

    slots.className = "photo-slots";

    for (let i = 0; i < MAX_PHOTOS; i++) {

        const slot = document.createElement("div");

        slot.className = "photo-placeholder";

        if (photos[i]) {

            const img = document.createElement("img");

            img.src = photos[i].image;

            img.alt = "YURAMI photo " + (i + 1);

            img.style.filter = filters[photos[i].filter];

            slot.appendChild(img);

        } else {

            slot.textContent = "0" + (i + 1) + " ♡";

        }

        // STICKERS

        if (selectedStickers.length > 0) {

            const decoration = document.createElement("div");

            decoration.className = "slot-stickers";

            const left = document.createElement("span");

            left.textContent =
                selectedStickers[i % selectedStickers.length];

            const right = document.createElement("span");

            right.textContent =
                selectedStickers[
                    (i + 1) % selectedStickers.length
                ];

            decoration.append(left, right);

            slot.appendChild(decoration);

        }

        slots.appendChild(slot);

    }

    photoStrip.appendChild(slots);

    // KPOP DOLLS

    if (selectedDolls.length > 0) {

        const dolls = document.createElement("div");

        dolls.className = "strip-dolls";

        selectedDolls.forEach(doll => {

            const character = document.createElement("span");

            character.textContent = doll;

            dolls.appendChild(character);

        });

        photoStrip.appendChild(dolls);

    }

    // FOOTER

    const footer = document.createElement("div");

    footer.className = "strip-decor";

    footer.textContent =
        selectedStickers.length > 0
        ? selectedStickers.join(" ") + " made with love ♡"
        : "♡ made with love ♡";

    photoStrip.appendChild(footer);

    // PHOTO COUNTER

    photoCount.textContent =
        photos.length + " / " + MAX_PHOTOS + " photos";

}

// RESET PHOTOS

reset.addEventListener("click", () => {

    photos = [];

    renderPhotos();

});

// RESET DECORATIONS

resetDesign.addEventListener("click", () => {

    selectedStickers = [];

    selectedDolls = [];

    document.querySelectorAll(
        ".sticker-option, .doll-option"
    ).forEach(button => {

        button.classList.remove("active");

    });

    renderPhotos();

});

// LOAD IMAGE FOR DOWNLOAD

function loadImage(src) {

    return new Promise((resolve, reject) => {

        const img = new Image();

        img.onload = () => resolve(img);

        img.onerror = reject;

        img.src = src;

    });

}

// DRAW CROPPED PHOTO

function drawCover(context, img, x, y, width, height) {

    const scale = Math.max(
        width / img.width,
        height / img.height
    );

    const sw = width / scale;

    const sh = height / scale;

    const sx = (img.width - sw) / 2;

    const sy = (img.height - sh) / 2;

    context.drawImage(
        img,
        sx, sy, sw, sh,
        x, y, width, height
    );

}

// DOWNLOAD PHOTO STRIP

download.addEventListener("click", async () => {

    if (photos.length === 0) {

        alert("Ambil foto atau upload dari galeri terlebih dahulu!");

        return;

    }

    try {

        const output = document.createElement("canvas");

        const c = output.getContext("2d");

        const width = 800;

        const padding = 55;

        const header = 120;

        const photoHeight = 500;

        const gap = 25;

        const footer = 130;

        const photoWidth = width - padding * 2;

        output.width = width;

        output.height =
            padding +
            header +
            photoHeight * 4 +
            gap * 3 +
            footer;

        // THEME COLORS

        const backgrounds = {
            pastel: "#ead5ed",
            retro: "#d6b795",
            kpop: "#e8d3f8",
            coquette: "#f7d5df"
        };

        const textColors = {
            pastel: "#795f88",
            retro: "#694b35",
            kpop: "#815b9f",
            coquette: "#a65e78"
        };

        // BACKGROUND

        c.fillStyle = backgrounds[selectedFrame];

        c.fillRect(
            0,
            0,
            width,
            output.height
        );

        // FRAME BORDER

        c.strokeStyle = "#ffffff";

        c.lineWidth = 13;

        c.strokeRect(
            8,
            8,
            width - 16,
            output.height - 16
        );

        if (selectedFrame === "retro") {

            c.strokeStyle = "#a98563";

            c.lineWidth = 5;

            c.strokeRect(
                20,
                20,
                width - 40,
                output.height - 40
            );

        }

        if (selectedFrame === "coquette") {

            c.strokeStyle = "#ffffff";

            c.lineWidth = 5;

            c.strokeRect(
                25,
                25,
                width - 50,
                output.height - 50
            );

        }

        // HEADER

// FRAME-SPECIFIC DECORATIONS IN DOWNLOAD

const frameDecorations = {
    pastel: {
        top: "✧  ♡  ☁  ✿  ♡  ✧",
        bottom: "♡  ✧  ୨୧  ✿"
    },

    retro: {
        top: "✿  1970s MEMORY  ✿",
        bottom: "FILM NO. 001  •  FOREVER"
    },

    kpop: {
        top: "★  ✧  ♡  ✦  ☆  ✧",
        bottom: "MY LITTLE IDOL ♡"
    },

    coquette: {
        top: "୨୧  🎀  ୨୧",
        bottom: "♡ pearls & pretty things ♡"
    }
};

const decoration = frameDecorations[selectedFrame];

// TOP DECORATION

c.textAlign = "center";
c.font = "32px sans-serif";
c.fillStyle = textColors[selectedFrame];

c.fillText(
    decoration.top,
    width / 2,
    145
);


        c.fillStyle = textColors[selectedFrame];

        c.textAlign = "center";

        c.font = "bold 34px Georgia";

        c.fillText(
            "YURAMI PHOTOBOOTH",
            width / 2,
            90
        );

        // TOP STICKERS

        c.font = "34px sans-serif";

        if (selectedStickers.length > 0) {

            c.textAlign = "left";

            c.fillText(
                selectedStickers[0],
                35,
                85
            );

            c.textAlign = "right";

            c.fillText(
                selectedStickers[
                    1 % selectedStickers.length
                ],
                width - 35,
                85
            );

        }

        // PHOTOS

        for (let i = 0; i < MAX_PHOTOS; i++) {

            const y =
                padding +
                header +
                i * (photoHeight + gap);

            c.fillStyle = "rgba(255,255,255,0.55)";

            c.fillRect(
                padding,
                y,
                photoWidth,
                photoHeight
            );

            if (photos[i]) {

                const img = await loadImage(photos[i].image);

                c.save();

                c.filter = filters[photos[i].filter];

                drawCover(
                    c,
                    img,
                    padding,
                    y,
                    photoWidth,
                    photoHeight
                );

                c.restore();

            }

            // PHOTO STICKERS

            if (selectedStickers.length > 0) {

                c.font = "42px sans-serif";

                c.textAlign = "left";

                c.fillText(
                    selectedStickers[
                        i % selectedStickers.length
                    ],
                    padding + 7,
                    y + photoHeight - 10
                );

                c.textAlign = "right";

                c.fillText(
                    selectedStickers[
                        (i + 1) % selectedStickers.length
                    ],
                    width - padding - 7,
                    y + 45
                );

            }

        }

        // KPOP DOLLS

        if (selectedDolls.length > 0) {

            c.textAlign = "center";

            c.font = "55px sans-serif";

            const dollGap = 80;

            const totalWidth =
                (selectedDolls.length - 1) * dollGap;

            const startX =
                width / 2 - totalWidth / 2;

            selectedDolls.forEach((doll, index) => {

                c.fillText(
                    doll,
                    startX + index * dollGap,
                    output.height - 75
                );

            });

        }

        // FOOTER

        
// FRAME-SPECIFIC FOOTER

c.fillStyle = textColors[selectedFrame];
c.textAlign = "center";

c.font = "24px Georgia";

c.fillText(
    decoration.bottom,
    width / 2,
    output.height - 65
);

c.font = "22px Georgia";

c.fillText(
    "made with love ♡",
    width / 2,
    output.height - 25
);


        // SAVE PNG

        const link = document.createElement("a");

        link.download = "YURAMI-photobooth.png";

        link.href = output.toDataURL("image/png");

        link.click();

    } catch (error) {

        console.error(error);

        alert("Gagal membuat photostrip. Coba gunakan foto lain.");

    }

});

// INITIAL DISPLAY

renderPhotos();
