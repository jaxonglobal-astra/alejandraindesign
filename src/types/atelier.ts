// The "Master Jeweler's Brain" - Comprehensive Data Taxonomy

// ------------------------------------------------------------------
// 1. FUNDAMENTALS
// ------------------------------------------------------------------

export type JewelryCategory =
    | 'Necklace'
    | 'Ring'
    | 'Earrings'
    | 'Bracelet'
    | 'Headpiece'
    | 'Piercing'
    | 'Statement Collar';

export const JEWELRY_CATEGORIES: JewelryCategory[] = [
    'Necklace', 'Ring', 'Earrings', 'Bracelet', 'Statement Collar', 'Headpiece'
];

// ------------------------------------------------------------------
// 2. FOUNDATIONS (Metals & Construction)
// ------------------------------------------------------------------

export interface MetalSpec {
    id: string;
    name: string;
    category: 'Gold' | 'Silver' | 'Platinum' | 'Alternative' | 'Textile';
    tone: 'Yellow' | 'White' | 'Rose' | 'Black' | 'Grey' | 'Neutral';
    purity?: '18k' | '14k' | '24k' | '925' | '950' | 'Natural';
}

export const METALS: MetalSpec[] = [
    { id: 'gold_18k_yellow', name: '18k Yellow Gold', category: 'Gold', tone: 'Yellow', purity: '18k' },
    { id: 'gold_18k_rose', name: '18k Rose Gold', category: 'Gold', tone: 'Rose', purity: '18k' },
    { id: 'gold_18k_white', name: '18k White Gold', category: 'Gold', tone: 'White', purity: '18k' },
    { id: 'platinum_950', name: 'Platinum 950', category: 'Platinum', tone: 'White', purity: '950' },
    { id: 'silver_925_check', name: '.925 Sterling Silver', category: 'Silver', tone: 'White', purity: '925' },
    { id: 'silver_oxidized', name: 'Oxidized Silver', category: 'Silver', tone: 'Black', purity: '925' },
    { id: 'gold_vermeil', name: 'Heavy Gold Vermeil', category: 'Gold', tone: 'Yellow' },
    // Textiles
    { id: 'silk_white', name: 'White Silk Thread', category: 'Textile', tone: 'White', purity: 'Natural' },
    { id: 'silk_grey', name: 'Grey Silk Thread', category: 'Textile', tone: 'Grey', purity: 'Natural' },
    { id: 'silk_black', name: 'Black Silk Thread', category: 'Textile', tone: 'Black', purity: 'Natural' },
    { id: 'nylon_power', name: 'Power Cord', category: 'Alternative', tone: 'Neutral' },
    { id: 'nylon_translucent', name: 'Translucent Power Cord', category: 'Alternative', tone: 'Neutral', purity: 'Natural' },
];

export interface ConstructionSpec {
    id: string;
    name: string;
    type: 'Chain' | 'Thread' | 'Band' | 'Structure';
    description?: string;
}

export const CONSTRUCTION_METHODS: ConstructionSpec[] = [
    // Chains
    { id: 'chain_cable', name: 'Cable Chain', type: 'Chain' },
    { id: 'chain_rolo', name: 'Rolo Chain', type: 'Chain' },
    { id: 'chain_wheat', name: 'Wheat Chain', type: 'Chain' },
    { id: 'chain_box', name: 'Box Chain', type: 'Chain' },
    { id: 'chain_rope', name: 'Rope Chain', type: 'Chain' },
    { id: 'chain_snake', name: 'Snake Chain', type: 'Chain' },
    { id: 'chain_byzantine', name: 'Byzantine Chain', type: 'Chain' },
    // Silk
    { id: 'silk_knotted_single', name: 'Single Knotted Silk', type: 'Thread' },
    { id: 'silk_knotted_double', name: 'Double Knotted Silk', type: 'Thread', description: 'Available in White, Grey, Black, Champagne' },
    // Ring/Cuff Bases
    { id: 'band_solid_comfort', name: 'Solid Comfort Fit Band', type: 'Band' },
    { id: 'band_wire_wrapped', name: 'Wire Wrapped Structure', type: 'Structure' },
    { id: 'band_hammered', name: 'Hammered Texture Shank', type: 'Band' },
];

export const FINISHES = [
    'High Polish', 'Satin', 'Matte', 'Brushed', 'Hammered', 'Florentine', 'Sandblasted', 'Rhodium Plated',
    'Gold Leaf'
];

// ------------------------------------------------------------------
// 3. ILLUMINATIONS (Stones)
// ------------------------------------------------------------------

export type GemCategory = 'Diamond' | 'Pearl' | 'Precious' | 'Semi-Precious' | 'Organic' | 'Charm' | 'Spacer';

export interface GemSpec {
    id: string;
    name: string;
    category: GemCategory;
    varieties?: string[]; // Sub-types (e.g., "Tahitian", "Akoya")
    colors?: string[]; // Natural colors
}

export interface ConfiguredGem {
    uuid: string; // Unique identifier for this specific instance in the string
    gem: GemSpec;
    variety?: string | null;
    color?: string | null;
    cut?: string | null;
    size?: string | null;
}

export const GEMS: GemSpec[] = [
    // Pearls
    {
        id: 'pearl_tahitian',
        name: 'Tahitian Pearl',
        category: 'Pearl',
        varieties: ['Round', 'Baroque', 'Keshi', 'Circle', 'Drop'],
        colors: ['Peacock', 'Aubergine', 'Silver', 'Pistachio', 'Black', 'Cherry']
    },
    {
        id: 'pearl_south_sea',
        name: 'South Sea Pearl',
        category: 'Pearl',
        varieties: ['Round', 'Baroque', 'Drop', 'Button'],
        colors: ['White', 'Golden', 'Champagne', 'Silver']
    },
    {
        id: 'pearl_akoya',
        name: 'Akoya Pearl',
        category: 'Pearl',
        varieties: ['Round', 'Baroque'],
        colors: ['White', 'Silver Blue', 'Rose Overtone', 'Cream']
    },
    {
        id: 'pearl_freshwater',
        name: 'Freshwater Pearl',
        category: 'Pearl',
        varieties: ['Coin', 'Stick', 'Potato', 'Rice', 'Round', 'Baroque'],
        colors: ['White', 'Champagne', 'Pink', 'Lavender', 'Metallic', 'Peacock (Dyed)', 'Grey']
    },
    { id: 'pearl_mabe', name: 'Mabe Pearl', category: 'Pearl', colors: ['White', 'Blue-Grey', 'Rainbow'] },

    // Diamonds
    { id: 'diamond_white', name: 'White Diamond', category: 'Diamond', colors: ['D-F Colorless', 'G-H Near Colorless', 'Warmer (I-J)'] },
    { id: 'diamond_black', name: 'Black Diamond', category: 'Diamond' },
    { id: 'diamond_salt_pepper', name: 'Salt & Pepper Diamond', category: 'Diamond', colors: ['Galaxy', 'Mist', 'Storm'] },
    { id: 'diamond_fancy', name: 'Fancy Color Diamond', category: 'Diamond', colors: ['Canary Yellow', 'Pink', 'Blue', 'Cognac', 'Champagne', 'Green'] },

    // Precious
    { id: 'emerald', name: 'Emerald', category: 'Precious', colors: ['Colombian Green', 'Zambian Green', 'Brazilian'] },
    { id: 'ruby', name: 'Ruby', category: 'Precious', colors: ['Pigeon Blood', 'Burma Red', 'Pinkish-Red'] },
    { id: 'sapphire', name: 'Sapphire', category: 'Precious', colors: ['Cornflower Blue', 'Royal Blue', 'Pink', 'Yellow', 'Padparadscha', 'White', 'Teal', 'Green'] },

    // Semi-Precious / New Additions
    { id: 'spinel', name: 'Spinel', category: 'Semi-Precious', colors: ['Black', 'Mahenge Red', 'Cobalt Blue', 'Pink', 'Lavender', 'Grey'] },
    { id: 'aquamarine', name: 'Aquamarine', category: 'Semi-Precious', colors: ['Santa Maria Blue', 'Ice Blue'] },
    { id: 'morganite', name: 'Morganite', category: 'Semi-Precious', colors: ['Peachy Pink', 'Pink'] },
    { id: 'tourmaline', name: 'Tourmaline', category: 'Semi-Precious', colors: ['Watermelon', 'Indicolite', 'Rubellite', 'Paraiba', 'Green'] },
    { id: 'citrine', name: 'Citrine', category: 'Semi-Precious', colors: ['Madeira', 'Yellow', 'Lemon'] },
    { id: 'peridot', name: 'Peridot', category: 'Semi-Precious' },
    { id: 'opal', name: 'Opal', category: 'Semi-Precious', varieties: ['Ethiopian', 'Australian Black', 'Boulder', 'Fire'] },
    { id: 'onyx', name: 'Black Onyx', category: 'Semi-Precious', varieties: ['Polished', 'Matte'] },
    { id: 'moonstone', name: 'Moonstone', category: 'Semi-Precious', colors: ['Rainbow', 'Blue Sheen', 'Peach', 'Grey'] },

    // Charms (Gold / Motif)
    { id: 'charm_cartera', name: 'Cartera (Pocketbook)', category: 'Charm', varieties: ['Gold', 'Pavé'] },
    { id: 'charm_shoe', name: 'High Heel Shoe', category: 'Charm', varieties: ['Gold', 'Pavé'] },
    { id: 'charm_skirt', name: 'A-Line Skirt', category: 'Charm', varieties: ['Gold', 'Pavé'] },

    // Spacers (The Rhythm)
    { id: 'spacer_diamond_pave', name: 'Diamond Pave Rondelle', category: 'Spacer', varieties: ['White Gold', 'Yellow Gold', 'Rose Gold', 'Blackened'] },
    { id: 'spacer_gold_rondelle', name: 'Precious Metal Rondelle', category: 'Spacer', varieties: ['High Polish 18k Gold', 'Satin 18k Gold', 'Platinum'] },
    { id: 'spacer_granulated', name: 'Granulated Gold Bead', category: 'Spacer', varieties: ['18k Yellow Gold', '22k Gold', 'Rose Gold'] },
    { id: 'spacer_disk_stone', name: 'Geometric Stone Disk', category: 'Spacer', varieties: ['Rock Crystal (Clear)', 'Black Onyx', 'Lapis', 'Turquoise'] },
];

export const CUTS = [
    'Raw / Rough',
    'Cabochon',
    'Round Brilliant',
    'Oval',
    'Princess',
    'Emerald Cut',
    'Asscher',
    'Marquise',
    'Pear',
    'Cushion',
    'Rose Cut',
    'Briolette', // Faceted drop
    'Trillion',
    'Radiant'
];

export const PEARL_SIZES = [
    '6-7mm',
    '7-8mm',
    '8-9mm',
    '9-10mm',
    '10-11mm',
    '11-12mm',
    '12-13mm',
    '13-14mm',
    '14mm+ (Rare)'
];

export const GEM_SIZES = [
    '4mm (0.25ct)',
    '5mm (0.50ct)',
    '6.5mm (1.00ct)',
    '8mm (2.00ct)',
    '9mm (3.00ct)',
    '10mm+ (Statement)'
];

// ------------------------------------------------------------------
// 5. MANUFACTURING SPECIFICS (Styles & Layouts)
// ------------------------------------------------------------------

export type NecklaceStyle = 'Pendant' | 'Strand' | 'Station' | 'Collar' | 'Lariat';
export type RingStyle = 'Solitaire' | 'Halo' | 'Three-Stone' | 'Toi et Moi' | 'Eternity' | 'Signet';
export type EarringStyle = 'Stud' | 'Drop' | 'Hoop' | 'Chandelier' | 'Climber';

export const NECKLACE_STYLES: NecklaceStyle[] = ['Pendant', 'Strand', 'Station', 'Collar', 'Lariat'];
export const RING_STYLES: RingStyle[] = ['Solitaire', 'Halo', 'Three-Stone', 'Toi et Moi', 'Eternity', 'Signet'];
export const EARRING_STYLES: EarringStyle[] = ['Stud', 'Drop', 'Hoop', 'Chandelier', 'Climber'];
export const BRACELET_STYLES = ['Cuff', 'Bangle', 'Chain', 'Tennis', 'Beaded', 'Charm'];

export type ClaspType = 'Lobster' | 'Hook & Eye' | 'Box' | 'Toggle' | 'Invisible' | 'Magnetic' | 'Spring Ring';
export const CLASPS: ClaspType[] = ['Lobster', 'Hook & Eye', 'Box', 'Toggle', 'Invisible', 'Magnetic', 'Spring Ring'];


// ------------------------------------------------------------------
// 6. THE COMPOSITION (State Object)
// ------------------------------------------------------------------

export const ACCENT_CUTS = [
    'Tapered Baguette',
    'Trillion',
    'Trapezoid',
    'Half-Moon',
    'Shield / Cadillac',
    'Bullet',
    'Pear',
    'Marquise',
    'Round Brilliant',
    'Cluster',
    'Briolette Drop'
];

export const PAVE_STYLES = [
    'Micro Pave',
    'French Pave (Fishtail)',
    'U-Cut / Castle',
    'Bright Cut',
    'Shared Prong',
    'Snow Setting'
];


export interface DesignComposition {
    // Phase 1: Foundation
    type: JewelryCategory | null;
    style: string | null; // Generic field to hold NecklaceStyle | RingStyle | EarringStyle
    metal: MetalSpec | null;

    // Phase 2: Illumination
    // Primary Stone
    primaryGem: GemSpec | null;
    primaryGemVariety: string | null;
    primaryGemColor: string | null;
    primaryGemCut: string | null;
    primaryGemSize: string | null;

    // Secondary / Accents
    ringStyle?: RingStyle;
    hasAccents: boolean;
    accentGem: GemSpec | null; // Material (e.g., Diamond)
    accentSettingStyle: string | null; // Specific Cut or Setting (e.g., "Tapered Baguette" or "Micro-Pave")
    additionalGems: ConfiguredGem[]; // Granular sequence of configured gems

    // Phase 3: Refinement
    construction: ConstructionSpec | null;
    finish: string | null;
    isEncrusted: boolean; // "Stone Encrusted" as an additive layer
    claspType: ClaspType | null;
    isClaspEncrusted: boolean;
    settingType: string | null; // "Prong", "Bezel"

    // Phase 4: The Soul
    intention: string | null; // e.g., "Legacy", "Celebration"
    designNarrative: string | null; // AI Generated story

    // Notes
    designNotes: string;
}

// Initial State
export const INITIAL_COMPOSITION: DesignComposition = {
    type: null,
    style: null,
    metal: null,
    primaryGem: null,
    primaryGemVariety: null,
    primaryGemColor: null,
    primaryGemCut: null,
    primaryGemSize: null,
    hasAccents: false,
    accentGem: null,
    accentSettingStyle: null,
    additionalGems: [],
    construction: null,
    finish: null,
    isEncrusted: false,
    claspType: null,
    isClaspEncrusted: false,
    settingType: null,
    intention: null,
    designNarrative: null,
    designNotes: ''
};

// ------------------------------------------------------------------
// 7. THE SOUL (Intentions)
// ------------------------------------------------------------------
export const INTENTIONS = [
    { id: 'legacy', label: 'Legacy', description: 'A timeless artifact to be passed down through generations.' },
    { id: 'celebration', label: 'Celebration', description: 'To mark a triumph, a milestone, or a joyous arrival.' },
    { id: 'romance', label: 'Romance', description: 'A symbol of enduring love and deep connection.' },
    { id: 'protection', label: 'Talisman', description: 'A guardian piece for strength, grounding, and protection.' },
    { id: 'self_expression', label: 'True Self', description: 'An unapologetic declaration of personal identity.' },
    { id: 'investment', label: 'Asset', description: 'A curated acquisition of rare and tangible value.' }
];
