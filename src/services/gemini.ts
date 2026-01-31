import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = (import.meta as any).env.VITE_GEMINI_API_KEY;

// Initialize Gemini interface
const genAI = new GoogleGenerativeAI(API_KEY || "mock_key");
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

export interface InnovationConcept {
    name: string;
    description: string;
    materials: string[];
    era_fusion: string;
    visual_prompt: string;
}

export const generateJewelryConcept = async (
    selectedMaterials: string[],
    baseContext: string = "High-end organic couture jewelry"
): Promise<InnovationConcept> => {
    if (!API_KEY || API_KEY === "mock_key") {
        console.warn("Gemini API Key missing. Using fallback mock.");
        // Simulate delay for realism
        await new Promise(resolve => setTimeout(resolve, 3000));
        return generateMockConcept(selectedMaterials);
    }

    try {
        const prompt = `
      You are AlejandraInDesign's "Beatriz" AI, a narrative architect for luxury jewelry.
      
      Generate a unique jewelry concept based on these materials: ${selectedMaterials.join(", ")}.
      Context: ${baseContext}.
      
      Output JSON only:
      {
        "name": "Creative Name",
        "description": "2-3 sentences of evocative, poetic description emphasizing texture and organic form.",
        "materials": ["List", "Of", "Materials"],
        "era_fusion": "e.g., editorial 2012 x baroque futurism",
        "visual_prompt": "A text-to-image prompt description for this piece"
      }
    `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Clean up markdown code blocks if present
        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(jsonStr) as InnovationConcept;

    } catch (error) {
        console.error("Gemini Generation Failed:", error);
        return generateMockConcept(selectedMaterials);
    }
};

export const generateMarketingCopy = async (
    conceptName: string,
    conceptDetails: string
): Promise<string> => {
    if (!API_KEY || API_KEY === "mock_key") {
        await new Promise(resolve => setTimeout(resolve, 2000));
        return `[MOCK] The ${conceptName} represents a bold step forward...`;
    }

    try {
        const prompt = `
      Write a short, high-energy, sophisticated marketing blurb (max 50 words) 
      for a new jewelry piece called "${conceptName}".
      Details: ${conceptDetails}.
      Tone: Luxurious, bold, "weapons for growth".
    `;

        const result = await model.generateContent(prompt);
        return result.response.text();
    } catch (error) {
        return "The system is recalibrating narrative processors...";
    }
};

// Fallback for when API key is missing
function generateMockConcept(materials: string[]): InnovationConcept {
    const mainMaterial = materials[0] || "Unknown";
    const allMaterials = materials.join(", ");

    return {
        name: `The ${mainMaterial} Construct`,
        description: `A simulated architectural fusion featuring ${allMaterials}. The composition explores the relationship between organic chaos and structural order. (Result generated via internal simulation protocol)`,
        materials: materials,
        era_fusion: "Simulation 2026",
        visual_prompt: `Luxury jewelry feature: ${allMaterials}`
    };
}

/**
 * Helper to select a mock image based on keywords
 */
export const generateConceptImage = async (
    visualPrompt: string,
    conceptName: string
): Promise<string> => {
    if (!API_KEY || API_KEY === "mock_key") {
        console.warn("[Canvas] No API key found. Using Mock Visualization.");
        await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate processing

        // Return a high-quality placeholder (Abstract Geometric Pattern)
        // In a real app, this would be a local asset path
        return "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MDAgNjAwIj4KICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMWMxYzFjIi8+CiAgPGNpcmNsZSBjeD0iMjAwIiBjeT0iMjAwIiByPSIxMDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzc4MzUwZiIgc3Ryb2tlLXdpZHRoPSIyIiBvcGFjaXR5PSIwLjUiLz4KICA8Y2lyY2xlIGN4PSIyMDAiIGN5PSIyMDAiIHI9IjE1MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjNzgzNTBmIiBzdHJva2Utd2lkdGg9IjEiIG9wYWNpdHk9IjAuMyIvPgogIDx0ZXh0IHg9IjIwMCIgeT0iNTUwIiBmaWxsPSIjNzgzNTBmIiBmb250LWZhbWlseT0ic2VyaWYiIGZvbnQtc2l6ZT0iMTQiIHRleHQtYW5jaG9yPSJtaWRkbGUiIG9wYWNpdHk9IjAuNiI+UFJPVE9UWVBFIFZJU1VBTElaQVRJT048L3RleHQ+CiAgPHRleHQgeD0iMjAwIiB5PSI1NzAiIGZpbGw9IiM1NTUiIGZvbnQtZmFtaWx5PSJtb25vIiBmb250LXNpemU9IjEwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5JTUFHRU4gQVBJIEZJUklORyBTSU1VTEFUSU9OPC90ZXh0Pgo8L3N2Zz4=";
    }

    try {
        console.log(`[Canvas] Generating ultra-fidelity image for "${conceptName}" with Imagen 4 Ultra...`);

        // IMAGEN MODEL CONFIG - Toggle between 'ultra' and 'standard'
        // 'ultra' = imagen-4.0-ultra-generate-001 (30/day limit, highest quality)
        // 'standard' = imagen-4.0-generate-001 (higher limit, still excellent)
        const IMAGEN_MODEL: 'ultra' | 'standard' = 'standard'; // <-- CHANGE TO 'ultra' FOR HIGHEST QUALITY
        const modelName = IMAGEN_MODEL === 'ultra'
            ? 'imagen-4.0-ultra-generate-001'
            : 'imagen-4.0-generate-001';

        const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:predict?key=${API_KEY}`;

        const enhancedPrompt = `
            Professional editorial studio jewelry photography: ${conceptName}.
            ${visualPrompt}.
            Shot on 100mm macro lens, f/11, deep depth of field. 
            Lighting: Dramatic chiaroscuro with soft fill. 
            Background: Deep luxurious black velvet or dark slate texture.
            Style: Vogue, Harper's Bazaar high jewelry campaign. 8k, ultra-detailed.
        `;

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                instances: [
                    { prompt: enhancedPrompt }
                ],
                parameters: {
                    sampleCount: 1,
                    aspectRatio: "3:4", // Portrait for dossier
                    sampleImageSize: "2K",
                    // quality: "high_fidelity" // Explicitly request high fidelity if supported by schema
                }
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Imagen API Error: ${response.status} ${response.statusText} - ${errorText}`);
        }

        const data = await response.json();

        // Parse Imagen response structure
        // Usually returns predictions[0].bytesBase64Encoded or similar
        const imageBase64 = data.predictions?.[0]?.bytesBase64Encoded;

        if (imageBase64) {
            console.log(`[Canvas] Successfully generated Imagen 3 render for "${conceptName}"`);
            return `data:image/png;base64,${imageBase64}`;
        }

        throw new Error("No image data found in Imagen response");

    } catch (error) {
        console.error("[Canvas] Imagen generation failed:", error);
        throw error;
    }
};

// ------------------------------------------------------------------
// GENERATE ORTHOGRAPHIC SCHEMATIC (The Bridge to 3D)
// ------------------------------------------------------------------
export const generateOrthographicSchematic = async (
    conceptName: string,
    designSpecs: string
): Promise<string> => {
    if (!API_KEY || API_KEY === "mock_key") {
        await new Promise(resolve => setTimeout(resolve, 2000));
        return "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4MDAgNjAwIj4KICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZmZmIi8+CiAgPGxpbmUgeDE9IjQwMCIgeTE9IjAiIHgyPSI0MDAiIHkyPSI2MDAiIHN0cm9rZT0iI2RkZCIvPgogIDxsaW5lIHgxPSIwIiB5MT0iMzAwIiB4Mj0iODAwIiB5Mj0iMzAwIiBzdHJva2U9IiNkZGQiLz4KICA8dGV4dCB4PSIyMDAiIHk9IjI4MCIgZm9udC1mYW1pbHk9Im1vbm8iIHRleHQtYW5jaG9yPSJtaWRkbGUiPlRPUCBWSUVXPC90ZXh0PgogIDx0ZXh0IHg9IjYwMCIgeT0iMjgwIiBmb250LWZhbWlseT0ibW9ubyIgdGV4dC1hbmNob3I9Im1pZGRsZSI+RlJPTlQgVklFVzwvdGV4dD4KICA8dGV4dCB4PSIyMDAiIHk9IjU4MCIgZm9udC1mYW1pbHk9Im1vbm8iIHRleHQtYW5jaG9yPSJtaWRkbGUiPlNJREUgVklFVzwvdGV4dD4KICA8dGV4dCB4PSI2MDAiIHk9IjU4MCIgZm9udC1mYW1pbHk9Im1vbm8iIHRleHQtYW5jaG9yPSJtaWRkbGUiPklTT01FVFJJQzwvdGV4dD4KPC9zdmc+"; // Placeholder Schematic
    }

    try {
        console.log(`[Schematic] Generating technical views for "${conceptName}"...`);

        // IMAGEN MODEL CONFIG - Toggle between 'ultra' and 'standard'
        // 'ultra' = imagen-4.0-ultra-generate-001 (30/day limit, highest quality)
        // 'standard' = imagen-4.0-generate-001 (higher limit, still excellent)
        const IMAGEN_MODEL: 'ultra' | 'standard' = 'standard';
        const modelName = IMAGEN_MODEL === 'ultra'
            ? 'imagen-4.0-ultra-generate-001'
            : 'imagen-4.0-generate-001';

        const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:predict?key=${API_KEY}`;

        // STRICT Engineering Prompt
        const schematicPrompt = `
            Technical jewelry design drawing, patent illustration style.
            Subject: ${conceptName}.
            Specs: ${designSpecs}.
            
            View Layout: Three-view Orthographic Projection (Top View, Front View, Side View) plus one Isometric view.
            Style: Black technical line art on clean white background. High contrast. No shading, just lines.
            Details: Show prong settings, shank profile, and gem facets clearly.
            Annotation: Minimal technical dimensions.
        `;

        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                instances: [{ prompt: schematicPrompt }],
                parameters: {
                    sampleCount: 1,
                    aspectRatio: "4:3", // Wider for multiple views
                    sampleImageSize: "2K"
                }
            })
        });

        if (!response.ok) throw new Error("Schematic Generation Failed");

        const data = await response.json();
        const imageBase64 = data.predictions?.[0]?.bytesBase64Encoded;

        if (imageBase64) return `data:image/png;base64,${imageBase64}`;
        throw new Error("No schematic data returned");

    } catch (error) {
        console.error("Schematic Error:", error);
        throw error;
    }
};
export const generateDesignStory = async (
    composition: any, // Using any to avoid circular dependency
    intention: string
): Promise<string> => {
    if (!API_KEY || API_KEY === "mock_key") {
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Robust Offline Fallback (Dynamic)
        const materialName = composition.metal?.name || "Precious Metal";
        const gemName = composition.primaryGem?.name || "Center Stone";
        const sizeInfo = composition.primaryGemSize ? `massive ${composition.primaryGemSize}` : "impressive";
        const styleName = composition.style || "Structure";
        const intentionLabel = intention ? intention.toLowerCase() : "vision";

        const templates = [
            `Legacy Recalibration: The unyielding nature of the ${materialName} reflects the enduring strength of your history, while the ${gemName} suggests a clarity of vision passed down through generations.`,
            `The ${materialName} foundation provides an unyielding stage for the ${sizeInfo} ${gemName}, a choice that speaks to the ${intentionLabel}. This ${styleName} is not merely a design, but a testament to permanence.`,
            `Dictated by the ${intentionLabel}, the ${sizeInfo} ${gemName} commands the light while the ${materialName} operates in the shadows. A ${styleName} architecture designed to outlive the moment.`,
            `We chose ${materialName} for its weight and the ${gemName} (${composition.primaryGemSize || "Unique"}) for its fire—a duality that matches your intent. It is a ${styleName} built for the modern dynasty.`
        ];
        return templates[Math.floor(Math.random() * templates.length)];
    }

    try {
        const prompt = `
            You are "Beatriz", a high-jewelry concierge with a poetic, sophisticated voice.
            
            Write a 2-3 sentence "Design Narrative" for a custom jewelry piece.
            
            USER INTENTION: ${intention}
            
            DESIGN SPECS:
            - Item: ${composition.style} ${composition.type}
            - Metal: ${composition.metal?.name}
            - Center Stone: ${composition.primaryGem?.name} (${composition.primaryGemSize || 'Size Pending'}, ${composition.primaryGemCut || 'Signature Cut'})
            - Accents: ${composition.accentGem ? composition.accentGem.name : 'None'}
            - Finish: ${composition.finish || 'Polished'}
            
            INSTRUCTION:
            Explain *why* these materials were chosen to honor the intention of "${intention}". 
            Be evocative, emotional, and luxurious. 
            Do not describe the visual appearance (we have an image for that). Describe the *feeling* and the *symbolism*.
            
            Tone: Architectural, soulful, expensive.
        `;

        const result = await model.generateContent(prompt);
        return result.response.text();
    } catch (error) {
        console.error("Narrative Generation Failed:", error);
        // Robust Offline Fallback
        const materialName = composition.metal?.name || "Precious Metal";
        const gemName = composition.primaryGem?.name || "Center Stone";
        const sizeInfo = composition.primaryGemSize ? `massive ${composition.primaryGemSize}` : "impressive";
        const styleName = composition.style || "Structure";

        const templates = [
            `The ${materialName} foundation provides an unyielding stage for the ${sizeInfo} ${gemName}, a choice that speaks to the ${intention.toLowerCase()}. This ${styleName} is not merely a design, but a testament to permanence in a transient world.`,
            `Dictated by the ${intention.toLowerCase()}, the ${sizeInfo} ${gemName} commands the light while the ${materialName} operates in the shadows. A ${styleName} architecture designed to outlive the moment.`,
            `We chose ${materialName} for its weight and the ${gemName} (${composition.primaryGemSize || "Unique"}) for its fire—a duality that mirrors the intention of ${intention.toLowerCase()}. It is a ${styleName} built for the modern dynasty.`
        ];
        return templates[Math.floor(Date.now() / 1000) % templates.length];
    }
};

// ------------------------------------------------------------------
// GENERATE TECH PACK (Phase 5: The Foundry)
// ------------------------------------------------------------------
export interface TechPack {
    orthographicPrompt: string;
    manufacturingSpecs: string;
    materialManifesto: string;
}

export const generateTechPack = async (
    composition: any,
    designName: string = "Untitled"
): Promise<TechPack> => {
    if (!API_KEY || API_KEY === "mock_key") {
        await new Promise(resolve => setTimeout(resolve, 1500));
        return {
            orthographicPrompt: "A technical 3-view orthographic schematic (Front, Side, Top) of a jewelry ring on a white grid background.",
            manufacturingSpecs: "Warning: Minimum wall thickness 0.8mm required. Account for 2.5% casting shrinkage.",
            materialManifesto: "Estimated Gold Weight: 12g (18k). Stone Count: 1 Center, 12 Accents."
        };
    }

    try {
        const prompt = `
            You are "The Foundry Master", an expert jewelry manufacturer and CAD engineer.
            
            Generate a "Tech Pack" for this design: "${designName}".
            
            DESIGN SPECS:
            - Item: ${composition.style} ${composition.type}
            - Metal: ${composition.metal?.name} (Density matters)
            - Center Stone: ${composition.primaryGem?.name} (Size: ${composition.primaryGemSize || 'N/A'}, Cut: ${composition.primaryGemCut})
            - Construction: ${composition.construction?.name}
            
            Return JSON object with these exact keys:
            {
                "orthographicPrompt": "A highly detailed text-to-image prompt...",
                "manufacturingSpecs": "Bulleted list of constraints (Min Wall 0.8mm, Shrinkage 2%, etc)",
                "materialManifesto": "Estimated weights and stone counts"
            }
        `;

        const result = await model.generateContent({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" }
        });

        const text = result.response.text();
        // Robust cleanup even with JSON mode
        const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleanJson) as TechPack;

    } catch (error) {
        console.error("Tech Pack Generation Failed:", error);
        // Robust Offline Fallback
        const metal = composition.metal?.name || "Gold";
        const isPlatinum = metal.includes('Platinum');
        const density = isPlatinum ? "21.45 g/cm³" : "15-17 g/cm³";
        const shrinkage = isPlatinum ? "1.5%" : "2.5%";
        const stoneCount = 1 + (composition.additionalGems?.length || 0) + (composition.hasAccents ? 12 : 0);

        return {
            orthographicPrompt: `Technical orthographic view of a ${composition.style} Ring. Front, Side, Top views. Black line art on white grid. detailed mechanical drawing.`,
            manufacturingSpecs: `Material Density: ${density}. Casting Shrinkage: ${shrinkage}. Min Wall Thickness: 0.85mm. Prong Check Required.`,
            materialManifesto: `Base Metal: ${metal} (Est. Casting Weight: ${isPlatinum ? '18-22g' : '12-15g'}). Stone Map: ${stoneCount} Total Stones. Primary: ${composition.primaryGem?.name || 'Center'} (${composition.primaryGemSize || 'Size TBD'}).`
        };
    }
};

// ------------------------------------------------------------------
// GENERATE SEO STRATEGY (Phase 6: The Signal)
// ------------------------------------------------------------------
export const generateSEOKeywords = async (
    composition: any,
    context: string = ""
): Promise<string[]> => {
    // "Sienna" - The Digital Ecologist & SEO Specialist
    if (!API_KEY || API_KEY === "mock_key") {
        await new Promise(resolve => setTimeout(resolve, 1000));
        const tags = [
            "high-jewelry",
            "couture",
            "heirloom-modern",
            "investment-grade",
            "quiet-luxury",
            "sustainable-luxury",
            (composition.metal?.name || "gold").replace(/\s+/g, '-').toLowerCase(),
            (composition.primaryGem?.name || "gemstone").replace(/\s+/g, '-').toLowerCase(),
            "avant-garde"
        ];
        return tags;
    }

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const prompt = `
            You are "Sienna", a Digital Ecologist and Luxury SEO Strategist.
            
            Generate a list of 15 high-impact, trend-aware SEO keywords/tags for this jewelry piece.
            Focus on "Luxury Algorithms" — terms used by high-net-worth collectors and fashion editors.
            
            DESIGN SPECS:
            - Item: ${composition.style} ${composition.type}
            - Metal: ${composition.metal?.name}
            - Center Stone: ${composition.primaryGem?.name}
            - Context: ${context}
            
            INSTRUCTIONS:
            - Return ONLY a comma-separated list of strings.
            - Include mix of specific material tags (e.g. "18k-gold") and emotional/market tags (e.g. "quiet-luxury", "old-money-aesthetic").
            - No hashtags, just the words.
            - Hyphenate multi-word tags.
        `;

        const result = await model.generateContent(prompt);
        const text = result.response.text();
        // Clean up and split
        const tags = text.split(',').map(t => t.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''));
        return tags.filter(t => t.length > 2).slice(0, 15);

    } catch (error) {
        console.warn("SEO Generation Failed, using fallback.");
        return [
            "luxury-jewelry",
            "bespoke-design",
            "fine-jewelry",
            (composition.type || "jewelry").toLowerCase(),
            "artisan-crafted",
            "slow-fashion"
        ];
    }
};
