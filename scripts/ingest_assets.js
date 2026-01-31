
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Helper for __dirname in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const APP_ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(APP_ROOT, 'src/data');
const PUBLIC_VAULT_DIR = path.join(APP_ROOT, 'public/archive/vault');
const MANIFEST_PATH = path.join(DATA_DIR, 'vault_manifest.json');

// Source Directories (Adjusted relative to the script/app location)
const PROJECT_ROOT = path.resolve(APP_ROOT, '..');
const SOURCE_DIRS = [
    path.join(PROJECT_ROOT, 'Photo Curation'),
    path.join(PROJECT_ROOT, 'AID x Franco Accornero'),
    path.join(PROJECT_ROOT, 'Look Book')
];

// Helper to recursively find files in a directory
function findAllFiles(dir, fileMap = new Map()) {
    if (!fs.existsSync(dir)) {
        console.warn(`Source directory not found: ${dir}`);
        return fileMap;
    }

    const items = fs.readdirSync(dir, { withFileTypes: true });

    for (const item of items) {
        const fullPath = path.join(dir, item.name);
        if (item.isDirectory()) {
            findAllFiles(fullPath, fileMap);
        } else if (item.isFile()) {
            // map filename to full path. 
            fileMap.set(item.name.toLowerCase(), fullPath);
        }
    }
    return fileMap;
}

async function ingest() {
    console.log('Starting Asset Ingestion...');

    // 1. Load Manifest
    if (!fs.existsSync(MANIFEST_PATH)) {
        console.error('Manifest not found at:', MANIFEST_PATH);
        process.exit(1);
    }
    const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));
    console.log(`Loaded manifest with ${manifest.length} entries.`);

    // 2. Index Source Files
    console.log('Indexing source files...');
    const sourceFileMap = new Map();
    for (const sourceDir of SOURCE_DIRS) {
        console.log(`Scanning: ${sourceDir}`);
        findAllFiles(sourceDir, sourceFileMap);
    }
    console.log(`Indexed ${sourceFileMap.size} source files.`);

    // 3. Process Manifest
    let foundCount = 0;
    let missingCount = 0;
    let copiedCount = 0;
    let skippedCount = 0;

    if (!fs.existsSync(PUBLIC_VAULT_DIR)) {
        fs.mkdirSync(PUBLIC_VAULT_DIR, { recursive: true });
    }

    for (const entry of manifest) {
        const assetPath = entry.path;
        const filename = path.basename(assetPath);
        const destPath = path.join(PUBLIC_VAULT_DIR, filename);

        // Check if exists in destination
        if (fs.existsSync(destPath)) {
            foundCount++;
            skippedCount++;
            continue;
        }

        // Search in source map
        let sourcePath = sourceFileMap.get(filename.toLowerCase());

        if (sourcePath) {
            try {
                fs.copyFileSync(sourcePath, destPath);
                console.log(`[COPIED] ${filename}`);
                copiedCount++;
                foundCount++;
            } catch (err) {
                console.error(`[ERROR] Failed to copy ${filename}:`, err.message);
            }
        } else {
            // console.log(`[MISSING] ${filename}`);
            missingCount++;
        }
    }

    console.log('--- Summary ---');
    console.log(`Total Entries: ${manifest.length}`);
    console.log(`Already Existed: ${skippedCount}`);
    console.log(`Newly Copied: ${copiedCount}`);
    console.log(`Still Missing: ${missingCount}`);

    // Log the missing files specifically for review
    if (missingCount > 0) {
        console.log('\n--- Missing Files Sample (First 10) ---');
        let shown = 0;
        for (const entry of manifest) {
            const filename = path.basename(entry.path);
            const destPath = path.join(PUBLIC_VAULT_DIR, filename);
            if (!fs.existsSync(destPath) && shown < 10) {
                console.log(filename);
                shown++;
            }
        }
    }
    console.log('Done.');
}

ingest();
