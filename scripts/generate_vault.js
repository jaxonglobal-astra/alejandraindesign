
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VAULT_DIR = path.join(__dirname, '../public/archive/vault');
const OUTPUT_FILE = path.join(__dirname, '../src/data/vault_manifest.json');

// Ensure output dir exists
const outputDir = path.dirname(OUTPUT_FILE);
if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
}

console.log(`Scanning ${VAULT_DIR}...`);

if (!fs.existsSync(VAULT_DIR)) {
    console.error(`Error: Vault directory not found at ${VAULT_DIR}`);
    process.exit(1);
}

const files = fs.readdirSync(VAULT_DIR);
const manifest = [];

files.forEach(file => {
    // Filter for images
    if (!file.match(/\.(jpg|jpeg|png|webp|gif)$/i)) return; // strict image filter

    const ext = path.extname(file);
    const basename = path.basename(file, ext);

    // Clean Title: "My_Image_Name" -> "My Image Name"
    let title = basename
        .replace(/_/g, ' ')
        .replace(/-/g, ' ')
        .replace(/\./g, ' ') // remove stray dots
        .replace(/\s+/g, ' ') // collapse spaces
        .trim();

    manifest.push({
        id: basename, // Use basename as ID
        title: title,
        path: `/archive/vault/${file}`,
        type: 'vault_asset'
    });
});

console.log(`Found ${manifest.length} images.`);

fs.writeFileSync(OUTPUT_FILE, JSON.stringify(manifest, null, 2));
console.log(`Wrote manifest to ${OUTPUT_FILE}`);
