// 1. Ambil semua kartu frame
const frameCards = document.querySelectorAll('.frame-card');

// 2. Ambil tulisan pilihan frame
const selectedText = document.getElementById('selectedText');

// 3. Simpan pilihan frame
let selectedFrame = 'vintage';

// 4. Nama koleksi frame
const frameNames = {
  vintage: 'Vintage Collection',
  coquette: 'Coquette Collection',
  minimal: 'Minimal Collection',
  retro: 'Retro Collection'
};

// 5. Ketika kartu frame diklik
frameCards.forEach(function(card) {

  card.addEventListener('click', function() {

    // Hilangkan tanda aktif dari semua kartu
    frameCards.forEach(function(item) {
      item.classList.remove('active');
    });

    // Aktifkan kartu yang dipilih
    card.classList.add('active');

    // Simpan nama frame
    selectedFrame = card.dataset.frame;

    // Perbarui tulisan pilihan
    selectedText.textContent =
      'Selected: ' + frameNames[selectedFrame];

    console.log('Frame dipilih:', selectedFrame);

  });

});

// 6. Tombol mulai photobooth
const startButton = document.getElementById('startButton');

startButton.addEventListener('click', function() {

  alert(
    'You selected ' +
    frameNames[selectedFrame] +
    '! Camera feature coming soon ♡'
  );

});

