import React, { useState, useEffect } from 'react';
import {
    X,
    ArrowRight,
    ArrowLeft,
    Gem,
    Sparkles,
    Hexagon,
    Circle,
    Check,
    Hammer,
    Link,
    Flame,
    RefreshCw,
    AlertCircle,
    Layers,
    Scissors,
    Palette,
    Plus,
    Minus
} from 'lucide-react';
import {
    INITIAL_COMPOSITION,
    DesignComposition,
    JEWELRY_CATEGORIES,
    METALS,
    MetalSpec,
    GEMS,
    GemSpec,
    CUTS,
    CONSTRUCTION_METHODS,
    FINISHES,
    ConstructionSpec,
    NECKLACE_STYLES,
    RING_STYLES,
    EARRING_STYLES,
    BRACELET_STYLES,
    ACCENT_CUTS,
    PAVE_STYLES,
    INTENTIONS,
    CLASPS,
    ClaspType,
    PEARL_SIZES,
    GEM_SIZES,
    ConfiguredGem
} from '../types/atelier';
import { generateConceptImage, generateDesignStory, generateTechPack, TechPack, generateOrthographicSchematic } from '../services/gemini';

// ------------------------------------------------------------------
// COMPONENT: STEPPER INDICATOR
// ------------------------------------------------------------------
const Steps = ({ current }: { current: number }) => (
    <div className="flex items-center gap-2 mb-8">
        {[1, 2, 3].map((step) => (
            <div key={step} className={`h-1 flex-1 rounded-full transition-all duration-500 ${step <= current ? 'bg-bronze-500' : 'bg-stone-800'}`} />
        ))}
        <span className="text-[10px] uppercase tracking-widest text-amber-400 font-mono ml-4">
            STATION {current}/3
        </span>
    </div>
);

// ------------------------------------------------------------------
// COMPONENT: SELECTION CARD
// ------------------------------------------------------------------
// ------------------------------------------------------------------
// COMPONENT: SELECTION CARD
// ------------------------------------------------------------------

interface SelectionCardProps {
    label: string;
    subLabel?: string;
    isSelected: boolean;
    onClick: () => void;
    compact?: boolean;
    image?: string;
}

const SelectionCard: React.FC<SelectionCardProps> = ({
    label,
    subLabel,
    isSelected,
    onClick,
    compact = false,
    image
}) => (
    <button
        onClick={onClick}
        type="button"
        className={`group relative text-left border transition-all duration-300 w-full hover:border-bronze-500 ${compact ? 'p-4' : 'p-6'
            } ${isSelected
                ? 'bg-stone-900 border-bronze-500'
                : 'bg-transparent border-stone-800 opacity-80 hover:opacity-100'
            }`}
    >
        <div className="flex justify-between items-start">
            <div>
                <h3 className={`font-serif mb-1 transition-colors ${compact ? 'text-xl' : 'text-3xl'} ${isSelected ? 'text-white' : 'text-stone-200 group-hover:text-white'}`}>
                    {label}
                </h3>
                {subLabel && (
                    <p className={`uppercase tracking-widest text-stone-200 group-hover:text-white opacity-100 ${compact ? 'text-sm' : 'text-base'}`}>
                        {subLabel}
                    </p>
                )}
            </div>
            {isSelected && <div className="p-1 bg-bronze-500 rounded-full"><Check size={compact ? 12 : 14} className="text-stone-950" /></div>}
        </div>
    </button>
);

// ------------------------------------------------------------------
// MAIN COMPONENT: ATELIER
// ------------------------------------------------------------------
interface AtelierProps {
    onBack: () => void;
    onComplete: (context: string) => void;
}

export default function Atelier({ onBack, onComplete }: AtelierProps) {
    // State
    const [step, setStep] = useState(1);
    const [composition, setComposition] = useState<DesignComposition>(INITIAL_COMPOSITION);

    // UI State for Palette Mode
    const [selectionMode, setSelectionMode] = useState<'primary' | 'palette' | 'accent'>('primary');
    // Granular Gem Edit State
    const [activeGemIndex, setActiveGemIndex] = useState<number>(-1); // -1 = Primary, 0+ = Additional Gem Index

    // Forging State & Logs
    const [isForging, setIsForging] = useState(false);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [generatedNarrative, setGeneratedNarrative] = useState<string | null>(null);
    const [techPack, setTechPack] = useState<TechPack | null>(null); // New State
    const [schematic, setSchematic] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    // ------------------------------------------------------------------
    // NAVIGATION HANDLERS
    // ------------------------------------------------------------------
    const nextStep = () => setStep(p => Math.min(p + 1, 3));
    const prevStep = () => setStep(p => Math.max(p - 1, 1));

    const canProceed = () => {
        if (step === 1) return composition.type && composition.metal && composition.style;
        if (step === 2) return composition.primaryGem;
        return true;
    };

    // HELPER: Get currently active gem data (Primary or Specific Bead)
    const getActiveGem = () => {
        if (activeGemIndex === -1) {
            return {
                gem: composition.primaryGem,
                variety: composition.primaryGemVariety,
                color: composition.primaryGemColor,
                cut: composition.primaryGemCut,
                size: composition.primaryGemSize
            };
        } else {
            const config = composition.additionalGems[activeGemIndex];
            return config || { gem: null };
        }
    };

    // HELPER: Update currently active gem
    const updateActiveGem = (field: keyof ConfiguredGem, value: any) => {
        if (activeGemIndex === -1) {
            // Update Primary
            const fieldMap: any = {
                variety: 'primaryGemVariety',
                color: 'primaryGemColor',
                cut: 'primaryGemCut',
                size: 'primaryGemSize'
            };
            if (fieldMap[field]) {
                setComposition(p => ({ ...p, [fieldMap[field]]: value }));
            }
        } else {
            // Update Specific Bead
            setComposition(p => {
                const newGems = [...p.additionalGems];
                if (newGems[activeGemIndex]) {
                    newGems[activeGemIndex] = { ...newGems[activeGemIndex], [field]: value };
                }
                return { ...p, additionalGems: newGems };
            });
        }
    };

    const handleGemSelect = (g: GemSpec) => {
        if (selectionMode === 'primary') {
            setComposition(p => ({
                ...p,
                primaryGem: g,
                primaryGemVariety: null,
                primaryGemColor: null,
                primaryGemCut: null
            }));
        } else if (selectionMode === 'accent') {
            setComposition(p => ({ ...p, hasAccents: true, accentGem: g }));
        } else if (selectionMode === 'palette') {
            // Add to Additional Gems (Builder)
            setComposition(p => {
                if (p.additionalGems.length >= 8) return p;

                // Create new configured gem
                const newGem: ConfiguredGem = {
                    uuid: Math.random().toString(36).substr(2, 9),
                    gem: g,
                    variety: null,
                    color: null,
                    cut: null,
                    size: null
                };

                return { ...p, additionalGems: [...p.additionalGems, newGem] };
            });
            // Auto-select the newly added gem
            setActiveGemIndex(composition.additionalGems.length); // length will be index of next
        }
    };

    const removeAdditionalGem = (index: number) => {
        setComposition(p => ({
            ...p,
            additionalGems: p.additionalGems.filter((_, i) => i !== index)
        }));
        if (activeGemIndex === index) setActiveGemIndex(-1); // Reset to primary if active removed
        if (activeGemIndex === index) setActiveGemIndex(-1); // Reset to primary if active removed
        if (activeGemIndex > index) setActiveGemIndex(prev => prev - 1); // Shift index
    };

    const moveAdditionalGem = (index: number, direction: 'left' | 'right') => {
        setComposition(p => {
            const newGems = [...p.additionalGems];
            if (direction === 'left' && index > 0) {
                [newGems[index - 1], newGems[index]] = [newGems[index], newGems[index - 1]];
                if (activeGemIndex === index) setActiveGemIndex(index - 1); // Track active
                else if (activeGemIndex === index - 1) setActiveGemIndex(index);
            }
            if (direction === 'right' && index < newGems.length - 1) {
                [newGems[index + 1], newGems[index]] = [newGems[index], newGems[index + 1]];
                if (activeGemIndex === index) setActiveGemIndex(index + 1); // Track active
                else if (activeGemIndex === index + 1) setActiveGemIndex(index);
            }
            return { ...p, additionalGems: newGems };
        });
    };

    const handleIgnite = async () => {
        setIsForging(true);
        setError(null);
        setGeneratedImage(null);
        setGeneratedNarrative(null);
        setTechPack(null);
        setSchematic(null);

        try {
            // --------------------------------------------------
            // MANUFACTURING PROMPT LOGIC
            // --------------------------------------------------

            // 1. Foundation
            const typeInfo = `${composition.style} ${composition.type}`;
            const materialInfo = `${composition.metal?.name}`;

            // 2. Center Stone
            const gemParts = [];
            if (composition.primaryGemColor) gemParts.push(composition.primaryGemColor);
            if (composition.primaryGemVariety) gemParts.push(composition.primaryGemVariety);
            if (composition.primaryGemCut) gemParts.push(composition.primaryGemCut);
            gemParts.push(composition.primaryGem?.name);
            const centerStone = gemParts.join(' ');

            // 3. Accents (Side Stones / Pave)
            let accentInfo = '';
            if (composition.hasAccents && composition.accentGem) {
                const accentDetails = composition.accentSettingStyle ? `${composition.accentSettingStyle} ` : '';

                if (composition.style === 'Three-Stone') {
                    accentInfo = `flanked by ${accentDetails}${composition.accentGem.name} side stones`;
                } else if (composition.style === 'Halo') {
                    accentInfo = `with a ${accentDetails}${composition.accentGem.name} halo`;
                } else {
                    accentInfo = `with ${accentDetails}${composition.accentGem.name} accents`;
                }
            }

            // 4. Multi-Gem Builder (The Grandeur)
            // 4. Multi-Gem Builder (The Grandeur)
            let paletteInfo = '';
            if (composition.additionalGems.length > 0) {
                const gemDescriptions = composition.additionalGems.map(cg => {
                    const parts = [cg.color, cg.variety, cg.cut, cg.gem.name].filter(Boolean);
                    return parts.join(' ');
                }).join(', ');

                if (composition.additionalGems.length > 3) {
                    paletteInfo = `Polychromatic Multi-Gem Composition featuring a complex sequence of: ${gemDescriptions}`;
                } else {
                    paletteInfo = `featuring complimentary elements of ${gemDescriptions}`;
                }
            }

            // 5. Construction & Finish
            const detailInfo = `${composition.construction?.name || 'standard mount'}, ${composition.finish} finish`;

            // 6. Special Finish Logic
            let specialFinishPrompt = '';
            if (composition.finish === 'Gold Leaf') {
                specialFinishPrompt += `Apply a Gold Leaf texture to the metal surfaces. `;
            }
            if (composition.isEncrusted) {
                specialFinishPrompt += `The metal surface structure is completely Stone Encrusted (pave set) with small gems. `;
            }
            if (composition.isClaspEncrusted) {
                // Specific instruction for Clasp + Inset
                specialFinishPrompt += `The box clasp mechanism is fully diamond micro-pave encrusted. IMPORTANT: The composition must include a circular macro inset or loupe detail view highlighting the paved clasp texture. `;
            }

            // COMPILE
            const prompt = `
                A photorealistic high-jewelry product shot of a ${composition.metal?.tone} ${centerStone} ${typeInfo}.
                
                Product Specs:
                - Type: ${typeInfo}
                - Foundation: ${materialInfo}
                - Center Stone: ${centerStone}
                - Accents: ${accentInfo}
                - Secondary Palette: ${paletteInfo}
                - Construction: ${detailInfo}
                - Special Instructions: ${specialFinishPrompt}

                Style: High-end editorial photography, macro detail, neutral beige background, soft studio lighting, sharp focus on gemstone, 8k resolution.
            `.trim();

            console.log("IGNITING FORGE WITH PROMPT:", prompt);

            // Safety Timeout to prevent infinite "Voxelizing" hang
            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error("Forge timed out. Connection to Core unstable.")), 60000)
            );

            // Call APIs in Parallel (Image + Story + Tech Pack + Schematic)
            // Race against timeout
            const [imageUrl, story, tech, schematicUrl] = await Promise.race([
                Promise.all([
                    generateConceptImage(prompt, `${centerStone} ${typeInfo}`),
                    composition.intention ? generateDesignStory(composition, composition.intention) : Promise.resolve(null),
                    generateTechPack(composition, `${centerStone} ${typeInfo}`),
                    generateOrthographicSchematic(`${centerStone} ${typeInfo}`, prompt)
                ]),
                timeoutPromise
            ]) as [string | null, string | null, any, string | null];

            setGeneratedImage(imageUrl);
            setGeneratedNarrative(story);
            setTechPack(tech);
            setSchematic(schematicUrl);

        } catch (err: any) {
            console.error("Forge failed:", err);
            setError(err.message || "The Forge failed to ignite.");

            // Fallback: If image fails but we have data, simulate a "blueprint" view
            // This ensures user gets SOMETHING even if Imagen fails
            if (!generatedImage) {
                // We can't really generate a fallback image without external assets, 
                // but we can set a specific error state that allows retry or bypass.
            }
        } finally {
            setIsForging(false);
        }
    };

    // ------------------------------------------------------------------
    // RENDER: PHASE 1 - FOUNDATIONS (Type, Style, Material)
    // ------------------------------------------------------------------
    const renderPhase1 = () => (
        <div className="space-y-12 animate-fade-in">
            <div className="text-center">
                <h2 className="font-serif text-3xl text-stone-100 mb-2">The Blueprint</h2>
                <p className="text-stone-300 text-sm max-w-md mx-auto">
                    Define the foundation. What is the soul and structure of this piece?
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">

                {/* 0. INTENTION (The Soul) */}
                <div className="space-y-6">
                    <div className="flex items-center gap-4 mb-4">
                        <Flame size={20} className="text-bronze-500" />
                        <span className="text-sm uppercase tracking-[0.2em] text-stone-200">Intention</span>
                    </div>
                    <div className="grid gap-2 max-h-[400px] overflow-y-auto custom-scrollbar">
                        {INTENTIONS.map((i) => (
                            <SelectionCard
                                key={i.id}
                                label={i.label}
                                subLabel={i.description}
                                isSelected={composition.intention === i.label}
                                onClick={() => setComposition(p => ({ ...p, intention: i.label }))}
                                compact
                            />
                        ))}
                    </div>
                </div>

                {/* 1. ARCHETYPE */}
                <div className="space-y-6">
                    <div className="flex items-center gap-4 mb-4">
                        <Hexagon size={20} className="text-bronze-500" />
                        <span className="text-sm uppercase tracking-[0.2em] text-stone-200">Category</span>
                    </div>
                    <div className="grid gap-2">
                        {JEWELRY_CATEGORIES.map(cat => (
                            <SelectionCard
                                key={cat}
                                label={cat}
                                isSelected={composition.type === cat}
                                onClick={() => setComposition(p => ({ ...p, type: cat, style: null, construction: null }))}
                                compact
                            />
                        ))}
                    </div>
                </div>

                {/* 2. STYLE / ARCHITECTURE (Conditional) */}
                <div className="space-y-6">
                    <div className="flex items-center gap-4 mb-4">
                        <Layers size={20} className="text-bronze-500" />
                        <span className="text-sm uppercase tracking-[0.2em] text-stone-200">Architecture</span>
                    </div>

                    {!composition.type && <div className="text-stone-400 text-xs italic p-4">Select Category First</div>}

                    {composition.type === 'Necklace' && (
                        <div className="grid gap-2 animate-fade-in">
                            {NECKLACE_STYLES.map(s => (
                                <SelectionCard key={s} label={s} isSelected={composition.style === s} onClick={() => setComposition(p => ({ ...p, style: s }))} compact />
                            ))}
                        </div>
                    )}
                    {composition.type === 'Ring' && (
                        <div className="grid gap-2 animate-fade-in">
                            {RING_STYLES.map(s => (
                                <SelectionCard key={s} label={s} isSelected={composition.style === s} onClick={() => setComposition(p => ({ ...p, style: s }))} compact />
                            ))}
                        </div>
                    )}
                    {composition.type === 'Earrings' && (
                        <div className="grid gap-2 animate-fade-in">
                            {EARRING_STYLES.map(s => (
                                <SelectionCard key={s} label={s} isSelected={composition.style === s} onClick={() => setComposition(p => ({ ...p, style: s }))} compact />
                            ))}
                        </div>
                    )}
                    {composition.type === 'Bracelet' && (
                        <div className="grid gap-2 animate-fade-in">
                            {BRACELET_STYLES.map(s => (
                                <SelectionCard key={s} label={s} isSelected={composition.style === s} onClick={() => setComposition(p => ({ ...p, style: s }))} compact />
                            ))}
                        </div>
                    )}
                    {/* Fallback for others */}
                    {composition.type && !['Necklace', 'Ring', 'Earrings', 'Bracelet'].includes(composition.type) && (
                        <div className="animate-fade-in">
                            <SelectionCard
                                label="Standard Architecture"
                                isSelected={composition.style === 'Standard'}
                                onClick={() => setComposition(p => ({ ...p, style: 'Standard' }))}
                                compact
                            />
                        </div>
                    )}
                </div>

                {/* 3. MATERIAL */}
                <div className="space-y-6">
                    <div className="flex items-center gap-4 mb-4">
                        <Circle size={20} className="text-bronze-500" />
                        <span className="text-sm uppercase tracking-[0.2em] text-stone-200">Foundation</span>
                    </div>
                    <div className="grid gap-2 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
                        {METALS.map((m: MetalSpec) => (
                            <SelectionCard
                                key={m.id}
                                label={m.name}
                                subLabel={`${m.category} · ${m.tone}`}
                                isSelected={composition.metal?.id === m.id}
                                onClick={() => setComposition(p => ({ ...p, metal: m }))}
                                compact
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );

    // ------------------------------------------------------------------
    // RENDER: PHASE 2 - ILLUMINATIONS (Stones & Accents)
    // ------------------------------------------------------------------
    // ------------------------------------------------------------------
    // RENDER: PHASE 2 - ILLUMINATIONS (Stones & Accents)
    // ------------------------------------------------------------------
    const renderPhase2 = () => {
        const needsAccents = ['Halo', 'Three-Stone', 'Toi et Moi', 'Pave'].includes(composition.style || '');
        const isSideStoneStyle = composition.style === 'Three-Stone' || composition.style === 'Toi et Moi';

        // Granular Gem Data
        const activeGemData = getActiveGem();
        const activeGemSpec = activeGemData.gem;

        return (
            <div className="space-y-12 animate-fade-in">
                <div className="text-center">
                    <h2 className="font-serif text-3xl text-stone-100 mb-2">The Light</h2>
                    <div className="flex justify-center gap-4 mt-4">
                        <button
                            onClick={() => { setSelectionMode('primary'); setActiveGemIndex(-1); }}
                            className={`text-sm font-bold uppercase tracking-widest px-8 py-4 border rounded-full transition-all ${selectionMode === 'primary' ? 'bg-bronze-500 text-stone-900 border-bronze-500' : 'text-white border-stone-600 hover:border-stone-400'}`}
                        >
                            Center Stone
                        </button>
                        <button
                            onClick={() => setSelectionMode('palette')}
                            className={`text-sm font-bold uppercase tracking-widest px-8 py-4 border rounded-full transition-all ${selectionMode === 'palette' ? 'bg-bronze-500 text-stone-900 border-bronze-500' : 'text-white border-stone-600 hover:border-stone-400'}`}
                        >
                            Gem Builder ({composition.additionalGems.length})
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* 1. GEM SELECTION (Contextual based on Mode) */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-4 mb-4">
                            <Gem size={20} className="text-bronze-500" />
                            <span className="text-sm uppercase tracking-[0.2em] text-white font-bold">
                                {selectionMode === 'primary' ? 'Center Stone' : 'Gem Builder Catalog'}
                            </span>
                        </div>
                        <div className="grid gap-2 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                            {GEMS.map((g: GemSpec) => (
                                <SelectionCard
                                    key={g.id}
                                    label={g.name}
                                    subLabel={g.category}
                                    isSelected={
                                        selectionMode === 'primary'
                                            ? composition.primaryGem?.id === g.id
                                            : !!composition.additionalGems.find(ag => ag.id === g.id)
                                    }
                                    onClick={() => handleGemSelect(g)}
                                    compact
                                />
                            ))}
                        </div>
                    </div>

                    {/* 2. SPECIFICS / PALETTE VIEW */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-4 mb-4">
                            {selectionMode === 'primary' ? <Scissors size={20} className="text-bronze-500" /> : <Palette size={20} className="text-bronze-500" />}
                            <span className="text-sm uppercase tracking-[0.2em] text-white font-bold">
                                {selectionMode === 'primary' ? 'Specifics' : 'Gem Sequence'}
                            </span>
                        </div>

                        {/* SEQUENCE BUILDER (Only in Palette Mode) */}
                        {selectionMode === 'palette' && (
                            <div className="space-y-2 animate-fade-in mb-8">
                                {composition.additionalGems.length === 0 && (
                                    <div className="p-4 border border-stone-700 bg-stone-900/50 text-white text-xs text-center mb-4">
                                        Build your custom sequence (Max 8). Select a gem from the catalog.
                                    </div>
                                )}
                                <div className="space-y-2">
                                    {composition.additionalGems.map((gemConfig, idx) => (
                                        <div
                                            key={gemConfig.uuid}
                                            onClick={() => setActiveGemIndex(idx)}
                                            className={`flex justify-between items-center p-3 border transition-all cursor-pointer ${activeGemIndex === idx
                                                ? 'bg-stone-800 border-bronze-500 shadow-md shadow-bronze-900/20'
                                                : 'bg-stone-950 border-stone-800 hover:border-stone-600'
                                                }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="text-[10px] font-mono text-stone-500 w-4">{idx + 1}</div>
                                                <div>
                                                    <div className={`text-sm font-serif ${activeGemIndex === idx ? 'text-white' : 'text-stone-300'}`}>
                                                        {gemConfig.gem.name}
                                                    </div>
                                                    <div className="text-[9px] uppercase tracking-wider text-stone-400">
                                                        {[gemConfig.cut, gemConfig.color, gemConfig.size].filter(Boolean).join(' · ') || gemConfig.gem.category}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Controls */}
                                            <div className="flex items-center gap-1">
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); moveAdditionalGem(idx, 'left'); }}
                                                    disabled={idx === 0}
                                                    className="p-1 hover:bg-stone-700 rounded text-stone-400 disabled:opacity-30"
                                                >
                                                    <ArrowLeft size={12} />
                                                </button>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); moveAdditionalGem(idx, 'right'); }}
                                                    disabled={idx === composition.additionalGems.length - 1}
                                                    className="p-1 hover:bg-stone-700 rounded text-stone-400 disabled:opacity-30"
                                                >
                                                    <ArrowRight size={12} />
                                                </button>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); removeAdditionalGem(idx); }}
                                                    className="p-1 hover:bg-red-900/30 hover:text-red-400 rounded text-stone-500 ml-2"
                                                >
                                                    <Minus size={12} />
                                                </button>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        // Duplicate Gem Logic
                                                        const newGem = { ...gemConfig, uuid: crypto.randomUUID() };
                                                        setComposition(prev => ({
                                                            ...prev,
                                                            additionalGems: [...prev.additionalGems.slice(0, idx + 1), newGem, ...prev.additionalGems.slice(idx + 1)]
                                                        }));
                                                    }}
                                                    disabled={composition.additionalGems.length >= 8}
                                                    className="p-1 hover:bg-stone-700/50 hover:text-white rounded text-stone-500 disabled:opacity-30"
                                                    title="Duplicate"
                                                >
                                                    <Plus size={12} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* SPECIFICS CONFIGURATION (Shared for both modes) */}
                        <div className="animate-fade-in border-t border-stone-800 pt-4">
                            {!activeGemSpec ? (
                                <div className="text-stone-400 text-xs italic p-4 border border-stone-800 border-dashed text-center">
                                    {selectionMode === 'primary'
                                        ? 'Select Center Stone First'
                                        : 'Select a gem from the Catalog to add, or from the Sequence to edit.'}
                                </div>
                            ) : (
                                <>
                                    <div className="flex items-center justify-between mb-4">
                                        <span className="text-xs uppercase tracking-wider text-bronze-500 font-bold">
                                            Configuring: {activeGemSpec.name}
                                        </span>
                                        {activeGemIndex > -1 && <span className="text-[10px] bg-stone-800 px-2 py-1 rounded text-stone-400">Position {activeGemIndex + 1}</span>}
                                    </div>

                                    {/* Shape/Variety */}
                                    {activeGemSpec.varieties && (
                                        <div className="space-y-4 mb-6">
                                            <span className="text-xs uppercase tracking-wider text-white font-bold">Shape / Variety</span>
                                            <div className="grid grid-cols-2 gap-2">
                                                {activeGemSpec.varieties.map(v => (
                                                    <button
                                                        key={v}
                                                        onClick={() => updateActiveGem('variety', v)}
                                                        className={`p-4 text-sm border font-bold ${activeGemData.variety === v ? 'bg-bronze-500 text-black border-bronze-500' : 'border-stone-600 text-white'}`}
                                                    >
                                                        {v}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Color */}
                                    {activeGemSpec.colors && (
                                        <div className="space-y-4 mb-6">
                                            <span className="text-xs uppercase tracking-wider text-white font-bold">Color Grade</span>
                                            <div className="grid grid-cols-2 gap-2">
                                                {activeGemSpec.colors.map(c => (
                                                    <button
                                                        key={c}
                                                        onClick={() => updateActiveGem('color', c)}
                                                        className={`p-4 text-sm border font-bold ${activeGemData.color === c ? 'bg-bronze-500 text-black border-bronze-500' : 'border-stone-600 text-white'}`}
                                                    >
                                                        {c}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Cuts for Non-Pearls and Non-Spacers */}
                                    {activeGemSpec.category !== 'Pearl' && activeGemSpec.category !== 'Spacer' && (
                                        <div className="space-y-4 mb-6">
                                            <span className="text-xs uppercase tracking-wider text-stone-300">Lapidary Cut</span>
                                            <div className="grid grid-cols-3 gap-2">
                                                {CUTS.map(c => (
                                                    <button
                                                        key={c}
                                                        onClick={() => updateActiveGem('cut', c)}
                                                        className={`p-4 text-sm border h-16 font-bold ${activeGemData.cut === c ? 'bg-bronze-500 text-black border-bronze-500' : 'border-stone-600 text-white'}`}
                                                    >
                                                        {c}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Size Grading */}
                                    <div className="space-y-4">
                                        <span className="text-xs uppercase tracking-wider text-stone-300">
                                            {activeGemSpec.category === 'Pearl' ? 'Diameter (mm)' : 'Carat Weight / Size'}
                                        </span>
                                        <div className="grid grid-cols-2 gap-2">
                                            {(activeGemSpec.category === 'Pearl' ? PEARL_SIZES : GEM_SIZES).map(s => (
                                                <button
                                                    key={s}
                                                    onClick={() => updateActiveGem('size', s)}
                                                    className={`p-4 text-sm border font-bold ${activeGemData.size === s ? 'bg-bronze-500 text-black border-bronze-500' : 'border-stone-600 text-white'}`}
                                                >
                                                    {s}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Done / Add Next Action */}
                                    <div className="pt-4 border-t border-stone-800 mt-6 flex justify-center">
                                        <button
                                            onClick={() => setActiveGemIndex(-2)}
                                            className="text-xs uppercase tracking-widest text-bronze-500 hover:text-white flex items-center gap-2 transition-colors border border-bronze-900/30 hover:border-bronze-500 px-6 py-2 rounded-full"
                                        >
                                            <span>Done / Add Next Gem</span>
                                            <ArrowRight size={14} />
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* 3. SIDE STONES / ACCENTS (Conditional) */}
                        <div className="space-y-6">
                            <div className="flex items-center gap-4 mb-4">
                                <Sparkles size={20} className="text-bronze-500" />
                                <span className="text-sm uppercase tracking-[0.2em] text-stone-200">Accents</span>
                            </div>

                            {needsAccents ? (
                                <div className="animate-fade-in space-y-6">
                                    {/* Accent Material */}
                                    <div>
                                        <span className="text-xs uppercase tracking-wider text-stone-300 mb-2 block">Accent Material</span>
                                        <div className="grid gap-2 max-h-[150px] overflow-y-auto custom-scrollbar pr-2 mb-4">
                                            {GEMS.filter(g => g.category === 'Diamond' || g.category === 'Precious').map((g: GemSpec) => (
                                                <SelectionCard
                                                    key={g.id}
                                                    label={g.name}
                                                    isSelected={composition.accentGem?.id === g.id}
                                                    onClick={() => setComposition(p => ({ ...p, hasAccents: true, accentGem: g }))}
                                                    compact
                                                />
                                            ))}
                                        </div>
                                    </div>

                                    {/* Accent Architecture (High Jewelry Details) */}
                                    {composition.accentGem && (
                                        <div className="animate-slide-up">
                                            <span className="text-xs uppercase tracking-wider text-stone-300 mb-2 block">
                                                {isSideStoneStyle ? "Side Stone Architecture" : "Pave Technique"}
                                            </span>
                                            <div className="grid grid-cols-2 gap-1">
                                                {(isSideStoneStyle ? ACCENT_CUTS : PAVE_STYLES).map(s => {
                                                    // Micro Pave Restriction Logic
                                                    const isMicroPave = s === 'Micro Pave';
                                                    const isPrecious = composition.accentGem?.category === 'Diamond' || composition.accentGem?.category === 'Precious';

                                                    if (isMicroPave && !isPrecious) return null; // Hide Micro Pave for non-precious

                                                    return (
                                                        <button
                                                            key={s}
                                                            onClick={() => setComposition(p => ({ ...p, accentSettingStyle: s }))}
                                                            className={`p-4 text-sm border font-bold ${composition.accentSettingStyle === s ? 'bg-bronze-500 text-black border-bronze-500' : 'border-stone-800 text-stone-400'}`}
                                                        >
                                                            {s}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}

                                </div>
                            ) : (
                                <div className="p-6 border border-stone-800 border-dashed text-stone-400 text-xs text-center">
                                    No functional accents required for this architecture.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Explicit Completion Action (Palette Mode) */}
                {selectionMode === 'palette' && (
                    <div className="flex justify-end border-t border-stone-800 pt-8 mt-8">
                        <button
                            onClick={nextStep}
                            className="bg-stone-100 text-stone-900 hover:bg-white text-xs font-bold uppercase tracking-widest px-8 py-3 rounded-full flex items-center gap-2 transition-all shadow-lg hover:shadow-xl hover:scale-105"
                        >
                            <span>Finish Sequence</span>
                            <ArrowRight size={16} />
                        </button>
                    </div>
                )}
            </div>
        );
    };

    // ------------------------------------------------------------------
    // RENDER: PHASE 3 - REFINEMENT (The Forge)
    // ------------------------------------------------------------------
    // ------------------------------------------------------------------
    // RENDER: PHASE 3 - REFINEMENT (The Forge)
    // ------------------------------------------------------------------
    const renderPhase3 = () => {
        // Smart Filtering for Construction
        const filteredConstruction = CONSTRUCTION_METHODS.filter(c => {
            // IF NECKLACE
            if (composition.type === 'Necklace') {
                if (composition.style === 'Strand') return c.type === 'Thread' || c.type === 'Chain'; // Knots OR Chains (e.g. Tin Cup)
                if (composition.style === 'Pendant') return c.type === 'Chain'; // Only Chains
                if (composition.style === 'Lariat') return true; // Allows Chain, Thread, Structure
                if (composition.style === 'Station') return c.type === 'Chain' || c.type === 'Structure';
            }
            // IF RING
            if (composition.type === 'Ring') return c.type === 'Band' || c.type === 'Structure';

            // IF SILK FOUNDATION (Override)
            if (composition.metal?.category === 'Textile') return c.type === 'Thread';

            return true;
        });

        return (
            <div className="space-y-12 animate-fade-in">
                <div className="text-center">
                    <h2 className="font-serif text-3xl text-stone-100 mb-2">Final Assembly</h2>
                    <p className="text-stone-300 text-sm max-w-md mx-auto">
                        Confirm specifications for the workshop.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* 1. CONSTRUCTION */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="flex items-center gap-4 mb-4">
                            <Link size={20} className="text-bronze-500" />
                            <span className="text-sm uppercase tracking-[0.2em] text-stone-200">Construction</span>
                        </div>
                        <div className="grid gap-2 max-h-[400px] overflow-y-auto custom-scrollbar">
                            {filteredConstruction.map((c: ConstructionSpec) => (
                                <SelectionCard
                                    key={c.id}
                                    label={c.name}
                                    subLabel={c.type}
                                    isSelected={composition.construction?.id === c.id}
                                    onClick={() => setComposition(p => ({ ...p, construction: c }))}
                                    compact
                                />
                            ))}
                        </div>
                    </div>

                    {/* 2. MECHANICS (Clasps) - Only for Necklaces/Bracelets */}
                    {['Necklace', 'Bracelet'].includes(composition.type || '') && (
                        <div className="lg:col-span-1 space-y-6">
                            <div className="flex items-center gap-4 mb-4">
                                <Link size={20} className="text-bronze-500" />
                                <span className="text-sm uppercase tracking-[0.2em] text-stone-200">Functional Mechanics</span>
                            </div>
                            <div className="grid gap-2 mb-4">
                                {CLASPS.map((c) => (
                                    <SelectionCard
                                        key={c}
                                        label={c}
                                        isSelected={composition.claspType === c}
                                        onClick={() => setComposition(p => ({ ...p, claspType: c }))}
                                        compact
                                    />
                                ))}
                            </div>

                            {/* Clasp Encrusted Toggle */}
                            {composition.claspType && (
                                <button
                                    onClick={() => setComposition(p => ({ ...p, isClaspEncrusted: !p.isClaspEncrusted }))}
                                    className={`w-full p-4 text-sm uppercase tracking-wider text-left border transition-all flex justify-between items-center ${composition.isClaspEncrusted
                                        ? 'bg-purple-900/20 border-purple-500 text-purple-100'
                                        : 'bg-transparent border-stone-800 text-stone-400 hover:border-stone-600'
                                        }`}
                                >
                                    <span>Encrusted Mechanism</span>
                                    {composition.isClaspEncrusted && <Sparkles size={14} />}
                                </button>
                            )}
                        </div>
                    )}

                    {/* 3. FINISHES */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="flex items-center gap-4 mb-4">
                            <Hammer size={20} className="text-bronze-500" />
                            <span className="text-sm uppercase tracking-[0.2em] text-stone-200">Surface Finish</span>
                        </div>
                        <div className="grid gap-2">
                            {FINISHES.map(f => (
                                <button
                                    key={f}
                                    onClick={() => setComposition(p => ({ ...p, finish: f }))}
                                    className={`p-4 text-sm uppercase tracking-wider text-left border transition-all ${composition.finish === f
                                        ? 'bg-bronze-900/20 border-bronze-500 text-bronze-100'
                                        : 'bg-transparent border-stone-800 text-stone-400 hover:border-stone-600'
                                        }`}
                                >
                                    {f}
                                </button>
                            ))}

                            {/* ADDITIVE: STONE ENCRUSTED */}
                            <button
                                onClick={() => setComposition(p => ({ ...p, isEncrusted: !p.isEncrusted }))}
                                className={`p-4 text-sm uppercase tracking-wider text-left border transition-all flex justify-between items-center ${composition.isEncrusted
                                    ? 'bg-purple-900/20 border-purple-500 text-purple-100'
                                    : 'bg-transparent border-stone-800 text-stone-400 hover:border-stone-600'
                                    }`}
                            >
                                <span>Stone Encrusted</span>
                                {composition.isEncrusted && <Sparkles size={14} />}
                            </button>
                        </div>
                    </div>

                    {/* 3. THE FORGE PREVIEW */}
                    <div className="lg:col-span-1 bg-stone-900/50 border border-stone-800 p-6 flex flex-col relative overflow-hidden">
                        <h3 className="text-sm font-black uppercase tracking-widest text-bronze-500 mb-6">Manufacturing Dossier</h3>

                        {/* THE NARRATIVE (Phase 4) */}
                        {generatedNarrative && (
                            <div className="mb-6 p-4 border-l-2 border-bronze-500 bg-bronze-900/10 italic text-stone-300 text-xs leading-relaxed animate-fade-in">
                                "{generatedNarrative}"
                            </div>
                        )}

                        <div className="space-y-3 mb-8 flex-1 text-[10px] tracking-wide font-mono text-stone-300">
                            <div className="flex justify-between border-b border-stone-800 pb-1">
                                <span>INTENTION</span>
                                <span className="text-bronze-200 uppercase tracking-wider">{composition.intention || '---'}</span>
                            </div>
                            <div className="flex justify-between border-b border-stone-800 pb-1">
                                <span>ITEM</span>
                                <span className="text-stone-200 uppercase">{composition.type}</span>
                            </div>
                            <div className="flex justify-between border-b border-stone-800 pb-1">
                                <span>STYLE</span>
                                <span className="text-stone-200 uppercase">{composition.style}</span>
                            </div>
                            <div className="flex justify-between border-b border-stone-800 pb-1">
                                <span>FOUNDATION</span>
                                <span className="text-stone-200">{composition.metal?.name}</span>
                            </div>
                            <div className="flex justify-between border-b border-stone-800 pb-1">
                                <span>MAIN STONE</span>
                                <span className="text-stone-200">{composition.primaryGemColor || ''} {composition.primaryGemVariety || ''} {composition.primaryGem?.name}</span>
                            </div>
                            {composition.additionalGems.length > 0 && (
                                <div className="flex justify-between border-b border-stone-800 pb-1">
                                    <span>PALETTE</span>
                                    <span className="text-stone-200 text-right">{composition.additionalGems.map(g => g.name).join(', ').slice(0, 20)}...</span>
                                </div>
                            )}
                            {composition.hasAccents && (
                                <div className="flex justify-between border-b border-stone-800 pb-1">
                                    <span>SIDE STONES</span>
                                    <span className="text-stone-200">{composition.accentGem?.name}</span>
                                </div>
                            )}
                            <div className="flex justify-between border-b border-stone-800 pb-1">
                                <span>ASSEMBLY</span>
                                <span className="text-stone-200">{composition.construction?.name}</span>
                            </div>
                            <div className="flex justify-between border-b border-stone-800 pb-1">
                                <span>FINISH</span>
                                <span className="text-stone-200 text-right">
                                    {composition.finish}
                                    {composition.isEncrusted && <span className="block text-[8px] text-purple-400">+ Encrusted</span>}
                                </span>
                            </div>
                            {composition.claspType && (
                                <div className="flex justify-between border-b border-stone-800 pb-1">
                                    <span>MECHANISM</span>
                                    <span className="text-stone-200 text-right">
                                        {composition.claspType}
                                        {composition.isClaspEncrusted && <span className="block text-[8px] text-purple-400">+ Paved</span>}
                                    </span>
                                </div>
                            )}
                        </div>

                        <button
                            onClick={handleIgnite}
                            disabled={isForging || !composition.type}
                            className={`w-full py-4 font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 transition-all ${isForging ? 'bg-stone-800 text-stone-400' : 'bg-bronze-500 text-stone-950 hover:bg-bronze-400'
                                }`}
                        >
                            {isForging ? <RefreshCw className="animate-spin" size={14} /> : <Flame size={14} />}
                            {isForging ? "IGNITING FORGE..." : "IGNITE FORGE"}
                        </button>
                    </div>
                </div>

                {/* TECH PACK OVERLAY (Phase 5) */}
                {techPack && (
                    <div className="mt-8 border border-bronze-900 bg-stone-900/80 p-6 animate-fade-in relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-2 bg-bronze-500 text-stone-950 font-bold text-[10px] uppercase tracking-widest">
                            Manufacturing Tech Pack
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Left: Manufacturing Specs */}
                            <div className="space-y-4">
                                <h4 className="font-serif text-lg text-white">Production Protocol</h4>
                                <div className="text-xs text-stone-200 font-mono space-y-2">
                                    <p className="p-2 border border-bronze-900/50 bg-bronze-900/10 text-white">
                                        {techPack.materialManifesto}
                                    </p>
                                    <ul className="list-disc pl-4 space-y-1 text-stone-300">
                                        {techPack.manufacturingSpecs.split('. ').map((spec, i) => (
                                            <li key={i}>{spec}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>

                            {/* Right: Ortho Prompt (Now Real Schematic) */}
                            <div className="space-y-2 opacity-80 hover:opacity-100 transition-opacity">
                                <h4 className="font-serif text-lg text-stone-300">Orthographic Schematic</h4>
                                {schematic ? (
                                    <div className="border border-stone-600 bg-white p-2">
                                        <img src={schematic} alt="Technical Schematic" className="w-full h-auto mix-blend-multiply filter contrast-125" />
                                    </div>
                                ) : (
                                    <p className="text-[10px] text-stone-300 font-mono border border-stone-600 p-2">
                                        {techPack.orthographicPrompt}
                                    </p>
                                )}
                                <div className="text-[9px] uppercase tracking-widest text-bronze-400">
                                    Ready for Rodin/Meshy API
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* GENERATED RESULT OVERLAY */}
                {(generatedImage || error) && (
                    <div className="mt-12 border-t border-stone-800 pt-12 animate-slide-up">
                        <div className="max-w-md mx-auto relative group cursor-pointer" onClick={() => {
                            if (!generatedImage) return;

                            // Construct context for Beatriz (Adapting DesignComposition to expected Interface)
                            const derivedName = `${composition.metal?.name} ${composition.style || composition.type}`;
                            const derivedMaterials = [
                                composition.metal?.name,
                                composition.primaryGem?.name,
                                composition.accentGem?.name,
                                composition.finish
                            ].filter(Boolean) as string[];

                            const contextPayload = {
                                name: derivedName,
                                materials: derivedMaterials,
                                era_fusion: composition.intention || 'Contemporary',
                                imageUrl: generatedImage,
                                visual_prompt: techPack?.orthographicPrompt,
                                composition: composition // Pass full object just in case
                            };

                            onComplete(JSON.stringify(contextPayload));
                        }}>
                            {generatedImage ? (
                                <div className="space-y-8">
                                    <div className="aspect-[3/4] relative overflow-hidden shadow-2xl shadow-bronze-900/20 group-hover:scale-[1.02] transition-transform duration-500">
                                        <img src={generatedImage} alt="Generated" className="w-full h-full object-cover" />
                                    </div>

                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (!generatedImage) return;

                                            // Construct context for Beatriz (Adapting DesignComposition to expected Interface)
                                            const derivedName = `${composition.metal?.name} ${composition.style || composition.type}`;
                                            const derivedMaterials = [
                                                composition.metal?.name,
                                                composition.primaryGem?.name,
                                                composition.accentGem?.name,
                                                composition.finish
                                            ].filter(Boolean) as string[];

                                            const contextPayload = {
                                                name: derivedName,
                                                materials: derivedMaterials,
                                                era_fusion: composition.intention || 'Contemporary',
                                                imageUrl: generatedImage,
                                                visual_prompt: techPack?.orthographicPrompt,
                                                composition: composition // Pass full object just in case
                                            };

                                            onComplete(JSON.stringify(contextPayload));
                                        }}
                                        className="w-full py-4 bg-emerald-500 text-stone-900 font-bold uppercase tracking-[0.2em] hover:bg-emerald-400 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/20"
                                    >
                                        <Check size={18} /> Finalize & Export Dossier
                                    </button>
                                </div>
                            ) : (
                                <div className="p-8 border border-red-900/50 bg-red-900/10 text-center text-red-400">
                                    <AlertCircle className="mx-auto mb-2" />
                                    <p>{error}</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        );
    }

    // ------------------------------------------------------------------
    // MAIN RENDER
    // ------------------------------------------------------------------
    return (
        <div className="fixed inset-0 z-50 bg-stone-950 flex flex-col">
            {/* Header */}
            <div className="h-20 flex items-center justify-between px-12 border-b border-stone-800 bg-stone-950/50 backdrop-blur z-10">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onBack}
                        className="p-2 hover:bg-stone-900 rounded-full transition-colors text-stone-300 hover:text-stone-100"
                    >
                        <X size={20} />
                    </button>
                    <h1 className="font-serif italic text-2xl text-stone-200">
                        The Atelier <span className="not-italic text-[10px] font-sans font-bold tracking-[0.2em] text-bronze-500 ml-2 opacity-50">V.05</span>
                    </h1>
                </div>

                <div className="flex gap-4">
                    {step > 1 && (
                        <button
                            onClick={prevStep}
                            className="flex items-center gap-2 px-6 py-3 border border-stone-800 text-[10px] uppercase tracking-widest text-stone-400 hover:text-stone-200 hover:border-stone-600 transition-all"
                        >
                            <ArrowLeft size={14} /> Back
                        </button>
                    )}

                    {step < 3 ? (
                        <button
                            onClick={nextStep}
                            disabled={!canProceed()}
                            className={`flex items-center gap-2 px-8 py-3 bg-bronze-500 text-stone-950 text-[10px] items-center uppercase tracking-widest font-bold transition-all ${!canProceed() ? 'opacity-50 cursor-not-allowed' : 'hover:bg-bronze-400 hover:scale-105'
                                }`}
                        >
                            Continue <ArrowRight size={14} />
                        </button>
                    ) : (
                        <div className="px-4 py-2 text-[10px] uppercase tracking-widest text-stone-300">
                            Ready for Forge
                        </div>
                    )}
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 overflow-y-auto custom-scrollbar">
                <div className="max-w-7xl mx-auto px-6 py-12">
                    <Steps current={step} />

                    {step === 1 && renderPhase1()}
                    {step === 2 && renderPhase2()}
                    {step === 3 && renderPhase3()}
                </div>
            </div>
        </div>
    );
}
