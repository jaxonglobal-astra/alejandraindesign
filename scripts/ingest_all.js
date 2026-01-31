
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// CONFIG
const ROOT_DIR = "/Users/JGBLU/Library/CloudStorage/GoogleDrive-christian@jaxonglobal.com/My Drive/JGBL Antigravity Lab/AlejandraInDesign";
const SOURCES = [
    path.join(ROOT_DIR, "Photo Curation"),
    path.join(ROOT_DIR, "AID x Franco Accornero"),
    path.join(ROOT_DIR, "Look Book")
];
const DEST_DIR = path.join(__dirname, '../public/archive/vault');
const VALID_EXTS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];

// Ensure dest exists
if (!fs.existsSync(DEST_DIR)) {
    fs.mkdirSync(DEST_DIR, { recursive: true });
}

function scanAndCopy(dir) {
    console.log(`Scanning: ${dir}`);
    try {
        const items = fs.readdirSync(dir, { withFileTypes: true });

        items.forEach(item => {
            const fullPath = path.join(dir, item.name);

            if (item.isDirectory()) {
                // Configurable recursion: Skip 'Presentation Ready' if we already did it? 
                // No, let's just do everything. Duplicates will be overwritten or skipped.
                scanAndCopy(fullPath);
            } else if (item.isFile()) {
                const ext = path.extname(item.name).toLowerCase();
                if (VALID_EXTS.includes(ext)) {
                    const destPath = path.join(DEST_DIR, item.name);

                    // Copy
                    // Check if exists to avoid overwriting if identical? 
                    // Let's overwrite to ensure we have the version we found.
                    try {
                        fs.copyFileSync(fullPath, destPath);
                        // console.log(`Copied: ${item.name}`); 
                    } catch (e) {
                        console.error(`Failed to copy ${item.name}: ${e.message}`);
                    }
                }
            }
        });
    } catch (e) {
        console.error(`Error reading dir ${dir}: ${e.message}`);
    }
}


console.log("Starting Deep Scour across multiple sources...");
SOURCES.forEach(source => {
    if (fs.existsSync(source)) {
        scanAndCopy(source);
    } else {
        console.warn(`Source not found: ${source}`);
    }
});
console.log("Scour Complete.");
