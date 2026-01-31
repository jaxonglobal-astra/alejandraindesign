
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

// Source Directories
const PROJECT_ROOT = path.resolve(APP_ROOT, '..');
const SOURCE_DIRS = [
    path.join(PROJECT_ROOT, 'Photo Curation'),
    path.join(PROJECT_ROOT, 'AID x Franco Accornero'),
    path.join(PROJECT_ROOT, 'Look Book')
];

const VALID_EXTS = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp']);
const CONCURRENCY = 20; // Number of parallel copies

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
            const ext = path.extname(item.name).toLowerCase();
            if (VALID_EXTS.has(ext)) {
                fileMap.set(item.name.toLowerCase(), {
                    name: item.name,
                    fullPath: fullPath,
                    ext: ext
                });
            }
        }
    }
    return fileMap;
}

async function ingestAll() {
    console.log('Starting Full Asset Ingestion (Concurrent)...');

    // 1. Load Existing Manifest
    let manifest = [];
    if (fs.existsSync(MANIFEST_PATH)) {
        manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));
    }
    console.log(`Loaded existing manifest with ${manifest.length} entries.`);

    const existingFiles = new Set(manifest.map(m => path.basename(m.path).toLowerCase()));

    // 2. Index Source Files
    console.log('Indexing source files...');
    const sourceFileMap = new Map();
    for (const sourceDir of SOURCE_DIRS) {
        console.log(`Scanning: ${sourceDir}`);
        findAllFiles(sourceDir, sourceFileMap);
    }
    console.log(`Found ${sourceFileMap.size} valid media files in sources.`);

    if (!fs.existsSync(PUBLIC_VAULT_DIR)) {
        fs.mkdirSync(PUBLIC_VAULT_DIR, { recursive: true });
    }

    let addedCount = 0;
    let failedCount = 0;
    let processedCount = 0;
    const totalFiles = sourceFileMap.size;

    // Filter items to process
    const queue = [];
    for (const [lowerName, fileData] of sourceFileMap) {
        if (!existingFiles.has(lowerName)) {
            queue.push(fileData);
        }
    }

    console.log(`Queueing ${queue.length} files for processing...`);

    // Process queue in batches
    for (let i = 0; i < queue.length; i += CONCURRENCY) {
        const batch = queue.slice(i, i + CONCURRENCY);
        await Promise.all(batch.map(async (fileData) => {
            const filename = fileData.name;
            const destPath = path.join(PUBLIC_VAULT_DIR, filename);
            const id = filename.replace(/\.[^/.]+$/, "");
            const title = id.replace(/_/g, ' ');

            try {
                // Check exist async
                try {
                    await fs.promises.access(destPath);
                    // Exists
                } catch {
                    // Does not exist, copy
                    // console.log(`[COPYING] ${filename}`);
                    await fs.promises.copyFile(fileData.fullPath, destPath);
                    process.stdout.write('+'); // + for copy
                }

                // Add to manifest
                manifest.push({
                    id: id,
                    title: title,
                    path: `/archive/vault/${filename}`,
                    type: 'vault_asset'
                });
                addedCount++;
                process.stdout.write('.'); // . for processed

            } catch (err) {
                console.error(`\n[ERROR] ${filename}: ${err.message}`);
                failedCount++;
            }
        }));
    }

    console.log('\nWriting updated manifest...');
    fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));

    console.log('--- Summary ---');
    console.log(`Previous Total: ${manifest.length - addedCount}`);
    console.log(`Newly Added: ${addedCount}`);
    console.log(`New Total: ${manifest.length}`);
    console.log(`Failures: ${failedCount}`);
    console.log('Done.');
}

ingestAll();
