
import fs from 'fs';
import path from 'path';
import { GoogleGenAI, Type } from "@google/genai";
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';

// Load env vars
dotenv.config({ path: path.join(process.cwd(), '.env.local') });

const API_KEY = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;

if (!API_KEY) {
  console.error("❌ CRTICAL FAILURE: No GEMINI_API_KEY found in .env.local");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

// Configuration
const ROOT_DIR = path.resolve(process.cwd(), '../'); // Parent of 'alejandraindesign app'
const ASSETS_DIR = path.join(ROOT_DIR, 'Photo Curation');
const OUTPUT_FILE = path.join(process.cwd(), 'src', 'data', 'armory_manifest.json');

const VALID_EXTS = ['.jpg', '.jpeg', '.png', '.webp'];

// Thunderstrike Protocol Interfaces
interface ArmoryIntel {
  id: string;
  filename: string;
  path: string; // Relative path for reference
  visual_tags: string[];
  materials_detected: string[];
  era_context: string;
  aesthetic_score: number;
  description: string;
}

// The Curator Prompt
const CURATOR_PROMPT = `
  PROTOCOL: THUNDERSTRIKE_ANALYSIS
  ROLE: Chief Curator & Archivist for AlejandraInDesign.
  
  TASK: Analyze this image from the brand archive (2004-Present).
  
  EXTRACT INTELLIGENCE (JSON ONLY):
  1. visual_tags: 3-5 keywords describing the mood (e.g., "Baroque", "Noir", "Runway", "Organic").
  2. materials_detected: List visible materials (e.g., "Pearl", "Gold", "Turquoise").
  3. era_context: Estimate the context based on style (e.g., "Vintage 2005", "Editorial", "Sketch").
  4. aesthetic_score: 1-10 rating of image quality/artistry.
  5. description: A 1-sentence "memory" of this piece.

  OUTPUT SCHEMA:
  {
    "visual_tags": ["string"],
    "materials_detected": ["string"],
    "era_context": "string",
    "aesthetic_score": number,
    "description": "string"
  }
`;

async function analyzeScan(filePath: string): Promise<Omit<ArmoryIntel, 'id' | 'filename' | 'path'> | null> {
  try {
    const fileBuffer = fs.readFileSync(filePath);
    const base64Image = fileBuffer.toString('base64');

    // Simple verification it's an image content
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
          { text: CURATOR_PROMPT }
        ]
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            visual_tags: { type: Type.ARRAY, items: { type: Type.STRING } },
            materials_detected: { type: Type.ARRAY, items: { type: Type.STRING } },
            era_context: { type: Type.STRING },
            aesthetic_score: { type: Type.NUMBER },
            description: { type: Type.STRING }
          }
        }
      }
    });

    const text = response.text;
    if (!text) return null;

    // Thunderstrike Cleaning Protocol: Strip Markdown, trim whitespace
    const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();

    try {
      return JSON.parse(cleanText);
    } catch (parseError) {
      console.error(`⚠️  MALFORMED INTEL [${path.basename(filePath)}]:`, parseError);
      return null;
    }
  } catch (e) {
    console.error(`⚠️  SCAN FAILED [${path.basename(filePath)}]:`, e);
    return null;
  }
}

// Recursive Crawler
function walkDir(dir: string, fileList: string[] = []) {
  const files = fs.readdirSync(dir);
  files.forEach((file) => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      walkDir(filePath, fileList);
    } else {
      if (VALID_EXTS.includes(path.extname(file).toLowerCase())) {
        fileList.push(filePath);
      }
    }
  });
  return fileList;
}

async function main() {
  console.log("⚡ THUNDERSTRIKE ARMORY INGESTION INITIATED");
  console.log(`📂 TARGET SECTOR: ${ASSETS_DIR}`);

  if (!fs.existsSync(ASSETS_DIR)) {
    console.error(`❌ TARGET SECTOR NOT FOUND. Path: ${ASSETS_DIR}`);
    process.exit(1);
  }

  const allFiles = walkDir(ASSETS_DIR);
  console.log(`🎯 TARGETS ACQUIRED: ${allFiles.length} Assets`);

  const manifest: ArmoryIntel[] = [];

  // Batch Processing (Sequential for safety, can be parallelized if needed)
  console.log("------------------------------------------------");

  for (let i = 0; i < allFiles.length; i++) {
    const filePath = allFiles[i];
    const filename = path.basename(filePath);

    process.stdout.write(`[${i + 1}/${allFiles.length}] SCANNING: ${filename.substring(0, 20)}... `);

    const intel = await analyzeScan(filePath);

    if (intel) {
      manifest.push({
        id: `ASSET_${Date.now()}_${i}`,
        filename: filename,
        path: filePath,
        ...intel
      });
      console.log("✅ LOCKED");
    } else {
      console.log("❌ SKIPPED");
    }

    // Rate limit preventer (Gemini Flash is fast but let's be polite)
    await new Promise(r => setTimeout(r, 500));
  }

  console.log("------------------------------------------------");
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(manifest, null, 2));
  console.log(`🏆 OPERATION COMPLETE. Manifest saved to: ${OUTPUT_FILE}`);
  console.log(`📊 TOTAL ASSETS SECURED: ${manifest.length}`);
}

main();
