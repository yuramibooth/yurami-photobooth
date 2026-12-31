const MAX_PHOTOS = 3;
let selectedFrame = "canva";
let selectedFrameSrc = "./Salinan dari Salinan dari 자흐라 PHOTOSTRIP_20261231_184705_0000.png";
let selectedPartnerSrc = null;
let capturedPhotos = [];
let stream = null;
let isCountingDown = false;

const video = document.getElementById("camera");
const partnerPreview = document.getElementById("partnerPreview");
const partnerStatus = document.getElementById("partnerStatus");
const countdownEl = document.getElementById("countdown");
const shotCounter = document.getElementById("shotCounter");
const btnTake = document.getElementById("btnTake");
const btnToResult = document.getElementById("btnToResult");

// PINDAH SCREEN
function goToScreen(id) {
    document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
    document.getElementById(id).classList.add("active");

    if (id === "screen-camera") {
        startWebcam();
    } else if (id === "screen-result") {
        buildFinalStrip();
    }
}

// NAVIGASI TOMBOL
document.getElementById("btnStart").addEventListener("click", () => goToScreen("screen-frame"));
document.getElementById("btnBackToStart").addEventListener("click", () => goToScreen("screen-start"));
document.getElementById("btnNextToCamera").addEventListener("click", () => goToScreen("screen-camera"));
document.getElementById("btnBackToFrame").addEventListener("click", () => goToScreen("screen-frame"));
document.getElementById("btnToResult").addEventListener("click", () => goToScreen("screen-result"));

document.getElementById("btnRetake").addEventListener("click", () => {
    capturedPhotos = [];
    updateShotUI();
    goToScreen("screen-camera");
});

// PILIH FRAME
document.querySelectorAll(".frame-card").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".frame-card").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        selectedFrame = btn.dataset.frame;
        selectedFrameSrc = btn.dataset.src;
    });
});

// PILIH PARTNER
document.querySelectorAll(".partner-btn[data-partner]").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".partner-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");

        const val = btn.dataset.partner;
        if (val === "none") {
            selectedPartnerSrc = null;
            partnerPreview.hidden = true;
            partnerStatus.textContent = "Partner: Tidak ada";
        } else {
            selectedPartnerSrc = val;
            partnerPreview.src = val;
            partnerPreview.hidden = false;
            partnerStatus.textContent = "Partner: " + btn.textContent.trim();
        }
    });
});

// UPLOAD PARTNER DARI GALERI
document.getElementById("partnerUpload").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
        selectedPartnerSrc = reader.result;
        partnerPreview.src = selectedPartnerSrc;
        partnerPreview.hidden = false;
        partnerStatus.textContent = "Partner: " + file.name;
        document.querySelectorAll(".partner-btn").forEach(b => b.classList.remove("active"));
    };
    reader.readAsDataURL(file);
});

// NYALAKAN KAMERA
async function startWebcam() {
    if (stream) return;
    try {
        stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: "user" },
            audio: false
        });
        video.srcObject = stream;
        await video.play();
    } catch (err) {
        console.error(err);
        alert("Kamera gagal dibuka. Pastikan izin kamera aktif & website pakai HTTPS.");
    }
}

// UPDATE TOMBOL & COUNTER
function updateShotUI() {
    const n = capturedPhotos.length;
    shotCounter.textContent = `Photo ${n} / ${MAX_PHOTOS}`;
    btnTake.textContent = `Take Photo (${n}/${MAX_PHOTOS})`;
    btnToResult.hidden = n < MAX_PHOTOS;
    btnTake.hidden = n >= MAX_PHOTOS;
}

// AMBIL FOTO DENGAN COUNTDOWN 3 DETIK
btnTake.addEventListener("click", () => {
    if (isCountingDown || capturedPhotos.length >= MAX_PHOTOS) return;
    if (!stream || !video.videoWidth) {
        alert("Kamera belum siap. Tunggu sebentar atau izinkan akses kamera.");
        return;
    }

    isCountingDown = true;
    let count = 3;
    countdownEl.textContent = count;
    countdownEl.hidden = false;

    const timer = setInterval(() => {
        count--;
        if (count > 0) {
            countdownEl.textContent = count;
        } else {
            clearInterval(timer);
            countdownEl.hidden = true;
            takeSnapshot();
            isCountingDown = false;
        }
    }, 1000);
});

function takeSnapshot() {
    const c = document.createElement("canvas");
    c.width = video.videoWidth;
    c.height = video.videoHeight;
    const ctx = c.getContext("2d");

    ctx.translate(c.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, c.width, c.height);

    capturedPhotos.push(c.toDataURL("image/jpeg", 0.92));
    updateShotUI();
}

// HELPER LOAD IMAGE
function loadImg(src) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
    });
}

// DRAW COVER (Biar foto tidak gepeng)
function drawCover(ctx, img, x, y, w, h) {
    const scale = Math.max(w / img.width, h / img.height);
    const sw = w / scale;
    const sh = h / scale;
    const sx = (img.width - sw) / 2;
    const sy = (img.height - sh) / 2;
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

// GABUNGKAN KE CANVAS HASIL (3 SLOT FOTO)
async function buildFinalStrip() {
    const canvas = document.getElementById("resultCanvas");
    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Background cadangan jika file PNG belum terbaca
    ctx.fillStyle = "#fce0e8";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Koordinat 3 lubang foto
    const slots = [
        { x: 145, y: 120, w: 510, h: 610 },
        { x: 145, y: 855, w: 510, h: 610 },
        { x: 145, y: 1590, w: 510, h: 610 }
    ];

    let partnerImg = null;
    if (selectedPartnerSrc) {
        try {
            partnerImg = await loadImg(selectedPartnerSrc);
        } catch (e) {
            console.log("Partner PNG gagal dimuat:", e);
        }
    }

    // LAYER 1 & 2: Foto kamera + Partner
    for (let i = 0; i < MAX_PHOTOS; i++) {
        const s = slots[i];
        if (capturedPhotos[i]) {
            const pImg = await loadImg(capturedPhotos[i]);
            drawCover(ctx, pImg, s.x, s.y, s.w, s.h);
        }

        if (partnerImg) {
            const pw = s.w * 0.45;
            const ph = s.h * 0.9;
            ctx.drawImage(partnerImg, s.x + s.w - pw, s.y + s.h - ph, pw, ph);
        }
    }

    // LAYER 3: Frame PNG (paling atas)
    try {
        const frameImg = await loadImg(selectedFrameSrc);
        ctx.drawImage(frameImg, 0, 0, canvas.width, canvas.height);
    } catch (e) {
        ctx.fillStyle = "#795f88";
        ctx.textAlign = "center";
        ctx.font = "bold 36px Georgia";
        ctx.fillText("Frame PNG belum ditemukan", 400, 75);
    }
}

// DOWNLOAD
document.getElementById("btnDownload").addEventListener("click", () => {
    const canvas = document.getElementById("resultCanvas");
    const link = document.createElement("a");
    link.download = `YURAMI-${selectedFrame}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
});
