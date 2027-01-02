# GK Photos (Optional)

यहाँ अपनी `.webp` (या `.jpg`/`.png`) GK images रखें — ideal size **~100–200 KB** (1080px चौड़ाई के आसपास)।

- CSV में optional `image` column में filename लिखें (जैसे `taj-mahal.webp` या `gk-images/taj-mahal.webp`)।
- या फिर `remotion/scenes/gk-images.ts` के `GK_IMAGE_REGISTRY` में keyword से photo map करें।
- यह folder खाली होने पर भी build/render बिल्कुल fail नहीं होगा; app अपने आप SVG scene दिखाएगा।
