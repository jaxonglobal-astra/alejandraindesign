/**
 * Pricing & Commercial Intelligence Service
 * 
 * Provides provisional financial modeling for manufacturing.
 * Uses estimated Q1 2026 Material Spot Prices.
 * 
 * NOTE: These are ESTIMATES for architectural budgeting only.
 */

import { DesignComposition } from '../types/atelier';

export interface LogisticsBreakdown {
    origin: string;
    shippingCost: number;
    dutiesEstimate: number;
    notes: string;
}

export interface BOM {
    metalCost: number;
    stoneCost: number;
    laborCost: number;
    logisticsCost: number; // New field
    totalEstimate: number;
    msrp: number;      // New: Estimated Retail
    wholesale: number; // New: Estimated Wholesale
    currency: string;
    weightEstimate: number; // in grams
    logistics: LogisticsBreakdown; // New structure
}

// Q1 2026 Provisional Spot Rates (USD per gram)
// Pure gold is approx $90/g. 18k is 75% pure ~ $67/g + casting loss/premium -> ~$85/g
const MATERIAL_RATES: Record<string, number> = {
    'Gold': 85.00,       // 18k Standard
    'Platinum': 65.00,   // Rate is lower than gold, but density is higher (handled in weight calc)
    'Silver': 4.50,      // .925 Sterling
    'Alternative': 15.00 // High-grade Tech materials
};

// Simulated Gem Market Data (The "Pricing Market" Oracle)
const GEM_MARKET_DATA: Record<string, { origin: string; dutyRate: number; volatility: number }> = {
    'Diamond': { origin: 'Botswana (Gaborone)', dutyRate: 0.0, volatility: 0.02 }, // Kimberley Process compliant
    'Sapphire': { origin: 'Sri Lanka (Ratnapura)', dutyRate: 0.05, volatility: 0.10 },
    'Emerald': { origin: 'Colombia (Muzo)', dutyRate: 0.08, volatility: 0.15 },
    'Ruby': { origin: 'Mozambique', dutyRate: 0.06, volatility: 0.12 },
    'Pearl': { origin: 'Japan (Kobe)', dutyRate: 0.04, volatility: 0.05 },
    'Opal': { origin: 'Australia (Coober Pedy)', dutyRate: 0.03, volatility: 0.08 },
    'Default': { origin: 'Global Sourcing Hub (Antwerp)', dutyRate: 0.05, volatility: 0.05 }
};

// Base Weight Estimates (in grams) for standard models (Size 6 Ring / 18" Necklace)
const BASE_WEIGHTS: Record<string, number> = {
    'Ring': 8.0,
    'Necklace': 25.0,
    'Earrings': 12.0,
    'Bracelet': 30.0,
    'Statement Collar': 150.0,
    'Headpiece': 80.0
};

// Density Multipliers relative to 14k/18k Gold
const DENSITY_FACTOR: Record<string, number> = {
    'Gold': 1.0,
    'Platinum': 1.6, // Platinum is approx 60% heavier than 14k gold
    'Silver': 0.8,
    'Alternative': 0.5
};

export const calculateBOM = (composition: DesignComposition): BOM => {
    // 1. Calculate Metal Cost
    const category = composition.type || 'Ring';
    const metalCat = composition.metal?.category || 'Gold';

    const baseWeight = BASE_WEIGHTS[category] || 10;
    const density = DENSITY_FACTOR[metalCat] || 1.0;

    // Heuristic: Styles add weight (e.g., "Signet" is heavier than "Solitaire")
    const isStrand = composition.style === 'Strand';
    let styleMultiplier = 1.0;

    // Override Base Weight for Strands (Metal is findings only, not chain)
    let appliedBaseWeight = baseWeight;
    if (isStrand) {
        appliedBaseWeight = 4.0; // Clasp + Findings only
        styleMultiplier = 1.0;
    } else {
        if (composition.style?.includes('Signet') || composition.style === 'Cuff') styleMultiplier = 1.8;
        if (composition.style === 'Statement') styleMultiplier = 2.5;
    }

    const estimatedWeight = appliedBaseWeight * density * styleMultiplier;
    const rate = MATERIAL_RATES[metalCat] || 50;
    const metalCost = estimatedWeight * rate;

    // 2. Calculate Stone Cost (The "Asset" Value)
    let stoneCost = 0;
    let gemType = 'Default';

    // Robustness: Fallback to first palette gem if no primary is selected (common in Strands)
    const effectiveGem = composition.primaryGem || composition.additionalGems?.[0];

    // Primary Stone Valuation
    if (effectiveGem) {
        gemType = effectiveGem.category || 'Default';
        const isDiamond = gemType === 'Diamond';
        const isPrecious = gemType === 'Precious'; // Usually mapping specific stones in real app
        const isPearl = gemType === 'Pearl';

        // Infer type from text if category is generic
        if (isPrecious) {
            // Heuristic check not fully implemented in mock, assuming Ruby/Emerald if mentioned in "style"
        }

        const isStatement = composition.primaryGemSize?.includes('Statement') || composition.primaryGemSize?.includes('10mm');

        let baseStonePrice = 500; // Semi-precious baseline

        if (isDiamond) baseStonePrice = 4500;
        else if (isPrecious) baseStonePrice = 2800;
        else if (isPearl) baseStonePrice = 250; // Per pearl baseline

        // Specific Gem Overrides (simulating market specificity)
        // If the category is generic, we might default to Diamond for high pricing or adjust manually
        // here we trust the `gemType` if it matches our market data keys

        // Size Multiplier (Exponential curve for gems)
        if (isStatement) baseStonePrice *= 4.5;
        else if (composition.primaryGemSize?.includes('Large') || composition.primaryGemSize?.includes('8mm')) baseStonePrice *= 2.0;

        // PEARL STRAND LOGIC
        if (isPearl && isStrand) {
            // Estimate Count: 18 inches = 457mm.
            // Avg pearl + knot = size + 1.5mm
            // Default size 7mm if unknown
            let sizeMM = 7;
            if (composition.primaryGemSize?.includes('8mm')) sizeMM = 8.5;
            if (composition.primaryGemSize?.includes('10mm')) sizeMM = 10.5;
            if (composition.primaryGemSize?.includes('Statement')) sizeMM = 12;

            const strandLengthMM = 457; // 18 inches
            const count = Math.floor(strandLengthMM / (sizeMM + 0.5)); // +0.5 for knot

            // Adjust base price for bulk/strand vs single solitaire
            // Single pearl = $250. Strand pearl (wholesale match) = $80-$200 depending on quality.
            let strandPearlPrice = baseStonePrice * 0.4;

            stoneCost += (strandPearlPrice * count);
        } else {
            // Standard Single/Multi Stone
            stoneCost += baseStonePrice;
        }
    }

    // Accents
    if (composition.hasAccents && composition.accentGem) {
        // Pave settings are labor intensive but material cost depends on count
        // Estimated 0.5ctw for standard accents
        stoneCost += (composition.accentGem.category === 'Diamond' ? 800 : 200);
    }

    // 3. Labor / Artisanal Investment
    let laborCost = 450; // Base Bench Fee (Casting, cleanup, polish)

    // Setting Labor
    if (effectiveGem) laborCost += 150; // Center stone setting
    if (composition.hasAccents) {
        if (composition.accentSettingStyle?.includes('Micro')) laborCost += 800; // Micro pave is difficult
        else laborCost += 350;
    }

    // Strand Labor (Knots)
    if (isStrand) {
        laborCost += 250; // Hand knotting fee
    }

    // Encrusting Labor
    if (composition.isEncrusted || composition.isClaspEncrusted) {
        laborCost += 1200; // High-labor item
    }

    // Platinum requires specialized equipment/temps
    if (metalCat === 'Platinum') laborCost *= 1.25;

    // 4. Logistics & Acquisition (The "Market" Layer)
    // Attempt to match Gem Type to Market Data
    // Since `primaryGem.category` might be "Precious", we need a smarter lookup or default
    // Ideally the composition would have "Emerald", "Ruby" etc. 
    // For this MVP, we map "Precious" to "Emerald" (high value) or use "Diamond" if specified.

    let marketKey = 'Default';
    if (effectiveGem?.category === 'Diamond') marketKey = 'Diamond';
    // If it's just "Precious", let's randomize or default to Sapphire for variety
    if (effectiveGem?.category === 'Precious') marketKey = 'Sapphire';
    if (Object.keys(GEM_MARKET_DATA).includes(gemType)) marketKey = gemType; // Direct match

    const marketInfo = GEM_MARKET_DATA[marketKey] || GEM_MARKET_DATA['Default'];

    // Shipping: Base $150 secure transit + 1.5% Insurance on Stone Value
    const shipping = 150 + (stoneCost * 0.015);

    // Duties
    const duties = stoneCost * marketInfo.dutyRate;

    // Logistics Total
    const logisticsCost = shipping + duties;

    const totalEstimate = metalCost + stoneCost + laborCost + logisticsCost;

    // Commercial Strategy Multipliers
    // Luxury Standard: 2.2x for Wholesale, 3.5x for Retail
    const wholesale = Math.ceil(totalEstimate * 2.2);
    const msrp = Math.ceil(totalEstimate * 3.5);

    return {
        metalCost: Math.ceil(metalCost),
        stoneCost: Math.ceil(stoneCost),
        laborCost: Math.ceil(laborCost),
        logisticsCost: Math.ceil(logisticsCost),
        totalEstimate: Math.ceil(totalEstimate),
        msrp, // New
        wholesale, // New
        currency: 'USD',
        weightEstimate: parseFloat(estimatedWeight.toFixed(1)),
        logistics: {
            origin: marketInfo.origin,
            shippingCost: Math.ceil(shipping),
            dutiesEstimate: Math.ceil(duties),
            notes: `Sourced via ${marketKey} Exchange`
        }
    };
};
