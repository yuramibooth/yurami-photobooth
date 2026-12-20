
const camera = document.getElementById("camera");
const placeholder = document.getElementById("camera-placeholder");
const message = document.getElementById("camera-message");

const startButton = document.getElementById("start-camera");
const stopButton = document.getElementById("stop-camera");
const switchButton = document.getElementById("switch-camera");

let stream = null;
let facingMode = "user";

// PILIH FRAME
const frameOptions = document.querySelectorAll(".frame-option");

frameOptions.forEach((button) => {
  button.addEventListener("click", () => {
    frameOptions.forEach((item) => {
      item.classList.remove("active");
    });

    button.classList.add("active");
  });
});

// MULAI KAMERA
async function startCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    message.textContent = "Browser tidak mendukung akses kamera.";
    return;
  }

  stopCamera();

  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: facingMode
      },
      audio: false
    });

    camera.srcObject = stream;
    camera.style.display = "block";
    placeholder.style.display = "none";

    await camera.play();

    message.textContent = "Your camera is ready! ♡";

  } catch (error) {
    console.error(error);

    camera.style.display = "none";
    placeholder.style.display = "block";

    if (error.name === "NotAllowedError") {
      message.textContent = "Please allow camera permission to continue.";
    } else if (error.name === "NotFoundError") {
      message.textContent = "Camera not found on this device.";
    } else {
      message.textContent = "Unable to open camera. Please try again.";
    }
  }
}

// HENTIKAN KAMERA
function stopCamera() {
  if (stream) {
    stream.getTracks().forEach((track) => track.stop());
    stream = null;
  }

  camera.srcObject = null;
  camera.style.display = "none";
  placeholder.style.display = "block";
  message.textContent = "Camera is turned off.";
}

// GANTI KAMERA DEPAN / BELAKANG
async function switchCamera() {
  facingMode = facingMode === "user" ? "environment" : "user";
  await startCamera();
}

startButton.addEventListener("click", startCamera);
stopButton.addEventListener("click", stopCamera);
switchButton.addEventListener("click", switchCamera);
