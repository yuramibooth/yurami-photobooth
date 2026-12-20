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
        const footer = 190; // <-- PERBAIKAN: dipertinggi agar dolls & footer tidak bertumpuk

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
        c.fillRect(0, 0, width, output.height);

        // FRAME BORDER
        c.strokeStyle = "#ffffff";
        c.lineWidth = 13;
        c.strokeRect(8, 8, width - 16, output.height - 16);

        if (selectedFrame === "retro") {
            c.strokeStyle = "#a98563";
            c.lineWidth = 5;
            c.strokeRect(20, 20, width - 40, output.height - 40);
        }

        if (selectedFrame === "coquette") {
            c.strokeStyle = "#ffffff";
            c.lineWidth = 5;
            c.strokeRect(25, 25, width - 50, output.height - 50);
        }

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

        // HEADER TITLE (digeser sedikit ke atas agar lega)
        c.fillStyle = textColors[selectedFrame];
        c.textAlign = "center";
        c.font = "bold 34px Georgia";
        c.fillText("YURAMI PHOTOBOOTH", width / 2, 85);

        // TOP DECORATION (digeser sedikit ke atas agar tidak mepet foto)
        c.font = "30px sans-serif";
        c.fillText(decoration.top, width / 2, 130);

        // TOP STICKERS
        c.font = "34px sans-serif";
        if (selectedStickers.length > 0) {
            c.textAlign = "left";
            c.fillText(selectedStickers[0], 35, 85);

            c.textAlign = "right";
            c.fillText(
                selectedStickers[1 % selectedStickers.length],
                width - 35,
                85
            );
        }

        // PHOTOS
        for (let i = 0; i < MAX_PHOTOS; i++) {
            const y = padding + header + i * (photoHeight + gap);

            c.fillStyle = "rgba(255,255,255,0.55)";
            c.fillRect(padding, y, photoWidth, photoHeight);

            if (photos[i]) {
                const img = await loadImage(photos[i].image);

                c.save();
                c.filter = filters[photos[i].filter];
                drawCover(c, img, padding, y, photoWidth, photoHeight);
                c.restore();
            }

            // PHOTO STICKERS
            if (selectedStickers.length > 0) {
                c.font = "42px sans-serif";

                c.textAlign = "left";
                c.fillText(
                    selectedStickers[i % selectedStickers.length],
                    padding + 7,
                    y + photoHeight - 10
                );

                c.textAlign = "right";
                c.fillText(
                    selectedStickers[(i + 1) % selectedStickers.length],
                    width - padding - 7,
                    y + 45
                );
            }
        }

        // KPOP DOLLS (posisinya dinaikkan ke -115 agar tidak menumpuk footer)
        if (selectedDolls.length > 0) {
            c.textAlign = "center";
            c.font = "55px sans-serif";

            const dollGap = 80;
            const totalWidth = (selectedDolls.length - 1) * dollGap;
            const startX = width / 2 - totalWidth / 2;

            selectedDolls.forEach((doll, index) => {
                c.fillText(
                    doll,
                    startX + index * dollGap,
                    output.height - 115
                );
            });
        }

        // FRAME-SPECIFIC FOOTER
        c.fillStyle = textColors[selectedFrame];
        c.textAlign = "center";
        c.font = "24px Georgia";
        c.fillText(decoration.bottom, width / 2, output.height - 60);

        c.font = "22px Georgia";
        c.fillText("made with love ♡", width / 2, output.height - 25);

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
