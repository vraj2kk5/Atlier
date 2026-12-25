# Atelier — Wedding Editions

Atelier is a lightweight, browser-based photo composition tool for creating wedding and portrait collections for social media. It helps turn a batch of full-length photos into coordinated story, carousel, and square layouts without requiring a backend, account, or paid AI service.

**Project status:** early-stage community project. Feedback, bug reports and contributions are welcome.

## Try it

Open the project's [GitHub Pages site](https://vraj2kk5.github.io/Atlier/) if the deployment is available, or run it locally:

```sh
git clone https://github.com/vraj2kk5/Atlier.git
cd Atlier
python -m http.server 8000
```

Visit http://localhost:8000 in a modern browser. You can also open `index.html` directly; no installation or build is needed.

## Mobile preview

The [latest CI run](https://github.com/vraj2kk5/Atlier/actions/workflows/ci.yml) includes an actual mobile-browser screenshot artifact named `atelier-mobile-preview`, created using synthetic sample images rather than personal wedding photographs. Download the artifact from a completed run to view it.

## What it does

- Select up to 30 photos from your device.
- Group similar outfits using an estimated central-region clothing-color histogram, or manually set matching outfit labels.
- Generate coordinated layouts in three formats: Stories (1080 × 1920), portrait carousel (1080 × 1350), and square (1080 × 1080).
- Choose cinematic, creative layering, fashion editorial, atmospheric portrait, or mixed styles.
- Switch among nine palettes, including a photo-inspired palette.
- Choose one, two, or up to three photos per layout, or curated variety.
- Preview, remix, adjust individual slide styles and export JPEGs or a ZIP for the current collection.
- Preserve the full frame of each foreground photo; decorative blurred backgrounds may be cropped.

## How to use

1. Choose 10–15 portraits or a batch of up to 30 images.
2. Correct automatic grouping with manual outfit labels when needed.
3. Choose a style, palette and arrangement.
4. Generate a collection and choose the desired aspect ratio.
5. Download individual slides or the entire collection as a ZIP.

The app creates image files; it does not connect to Instagram or publish posts automatically.

## Architecture and privacy

The application uses HTML, CSS, vanilla JavaScript, Canvas 2D and browser file APIs. The runtime has no external library, tracking script or server endpoint. Selected files are decoded locally, resized internally for rendering, and held in memory. Original files are never overwritten. Downloads are generated locally; refreshing the page clears the current selection.

Outfit grouping is a heuristic, not AI person detection. It can confuse clothing shades, backgrounds or lighting. Manual labels are the reliable way to correct it. Browser-supported image formats and available device memory determine the practical image limit.

## Development and tests

- `index.html`: user interface, image processing, grouping, renderer, JPEG and ZIP export.
- `tests/unit.cjs`: Node tests for grouping, render calls and ZIP structure.
- `tests/smoke.cjs`: browser smoke test with synthetic images, including mobile width and exports.

Run the dependency-free checks with Node.js 22 or newer:

```sh
node tests/unit.cjs
```

For real-browser checks, install Playwright locally and its Chromium browser:

```sh
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install chromium
node tests/smoke.cjs
```

The CI workflow runs both checks. See [contribution guidelines](CONTRIBUTING.md), [roadmap](docs/ROADMAP.md), [security policy](SECURITY.md) and [license](LICENSE).

Atelier is an independent project and is not affiliated with Instagram or Meta.
