/**
 * DossierEditor Component
 * 
 * Full-screen editor modal for editing dossiers with:
 * - Inline field editing
 * - Lock/unlock for selective regeneration
 * - Version history sidebar
 * - Revert to previous version
 */

import React, { useState, useEffect } from 'react';
import {
    X,
    Lock,
    Unlock,
    RefreshCw,
    History,
    Save,
    ChevronRight,
    Check,
    Trash2,
    ArrowLeft,
    Sparkles, // Added
    Box,      // Added
    Share2    // Added
} from 'lucide-react';
import {
    Dossier,
    DossierVersion,
    DossierLocks,
    getCurrentVersion,
    getVersionHistory
} from '../services/dossierService';
import { useDossiers } from '../context/DossierContext';
import { generateMarketingCopy } from '../services/gemini';
import { generate3DModel, CADJob } from '../services/cadService';
import { calculateBOM } from '../services/pricingService'; // New Import

interface DossierEditorProps {
    dossier: Dossier;
    onClose: () => void;
}

export default function DossierEditor({ dossier, onClose }: DossierEditorProps) {
    const { dossiers, updateDossier, updateLocks, revertToVersion, deleteDossier } = useDossiers();

    // Get live dossier from context to ensure updates (like Pricing/3D) are reflected immediately
    const liveDossier = dossiers.find(d => d.id === dossier.id) || dossier;

    // Current version data
    const currentData = getCurrentVersion(liveDossier);
    const versionHistory = getVersionHistory(liveDossier.id);


    // Editing state
    const [editName, setEditName] = useState(currentData?.pieceName || '');
    const [editNarrative, setEditNarrative] = useState(currentData?.narrative || '');
    const [editTags, setEditTags] = useState(currentData?.seoTags.join(', ') || '');
    const [locks, setLocks] = useState<DossierLocks>(liveDossier.locked);
    const [isRegenerating, setIsRegenerating] = useState<string | null>(null);
    const [showHistory, setShowHistory] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    // 3D State
    const [isGenerating3D, setIsGenerating3D] = useState(false);
    // Financial State
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    // Track changes
    useEffect(() => {
        if (!currentData) return;
        const changed =
            editName !== currentData.pieceName ||
            editNarrative !== currentData.narrative ||
            editTags !== currentData.seoTags.join(', ');
        setHasChanges(changed);

        // Sync locks if they change externally (though less likely in this modal)
        setLocks(liveDossier.locked);
    }, [editName, editNarrative, editTags, currentData, liveDossier.locked]);

    if (!currentData) {
        return null;
    }

    const handleSave = () => {
        const newTags = editTags.split(',').map(t => t.trim()).filter(t => t);

        updateDossier(dossier.id, {
            pieceName: editName,
            narrative: editNarrative,
            seoTags: newTags,
        });

        onClose();
    };

    const toggleLock = (field: keyof DossierLocks) => {
        const newLocks = { ...locks, [field]: !locks[field] };
        setLocks(newLocks);
        updateLocks(dossier.id, { [field]: !locks[field] });
    };

    const handleRegenerate = async (field: 'name' | 'narrative' | 'tags') => {
        if (locks[field]) return;

        setIsRegenerating(field);

        try {
            const context = `${currentData.pieceName}. Visual: ${currentData.visual_prompt || 'luxury jewelry'}. Materials: ${currentData.materials?.join(', ') || 'precious metals'}. Style: ${currentData.era_fusion || 'contemporary luxury'}`;

            if (field === 'narrative') {
                const result = await generateMarketingCopy(currentData.pieceName, context);
                setEditNarrative(result);
            } else if (field === 'name') {
                // For name, we'll use the current context to inspire a new name
                const result = await generateMarketingCopy('New piece name concept', context);
                // Extract a potential name from the result (first sentence or phrase)
                const newName = result.split(/[.!,]/)[0].trim().slice(0, 50) || editName;
                setEditName(newName);
            } else if (field === 'tags') {
                // Generate SEO-focused content and extract keywords
                const result = await generateMarketingCopy('SEO keywords', context);
                const words = result.toLowerCase().match(/\b[a-z]{4,}\b/g) || [];
                const uniqueTags = [...new Set(words)].slice(0, 10).join(', ');
                setEditTags(uniqueTags || editTags);
            }
        } catch (error) {
            console.error('Regeneration failed:', error);
        }

        setIsRegenerating(null);
    };

    const handleGenerate3D = async () => {
        if (!currentData.imageData) return;

        setIsGenerating3D(true);
        try {
            // Use current name/style as prompt context
            const prompt = `A 3D model of a jewelry piece: ${currentData.pieceName}. Style: ${currentData.era_fusion}. Materials: ${currentData.materials.join(', ')}.`;
            const modelUrl = await generate3DModel(currentData.imageData, prompt);

            // Save the URL to the dossier
            updateDossier(dossier.id, {
                cadModelUrl: modelUrl
            });
        } catch (error) {
            console.error('3D Generation Failed:', error);
            // Optionally add error state handling here
        } finally {
            setIsGenerating3D(false);
        }
    };



    const handleRunAnalysis = async () => {
        setIsAnalyzing(true);
        // Simulate "Forging" the numbers...
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Retroactive financial calculation for legacy dossiers
        // Construct a temporary composition object from the dossier data
        // Note: Dossier data is flatter than DesignComposition, so we do a best-effort mapping
        // or we simply pass a partial object if calculateBOM supports it.
        // Looking at pricingService, it expects DesignComposition but mainly uses:
        // type, style, metal, primaryGem, hasAccents, accentGem, isEncrusted, etc.

        // We might need to reconstruct the composition from the text/tags if detailed fields aren't saved,
        // but wait, DossierVersion DOES NOT store the full DesignComposition.
        // It stores strings: pieceName, narrative, materials[], etc.

        // CRITICAL ISSUE: The DossierVersion does not have the structured 'DesignComposition' needed for calculateBOM.
        // Beatriz saves the *result* (text).
        // However, Beatriz.tsx *now* calculates BOM because it has the context *at that moment*.

        // For legacy dossiers, we only have the `materials` array and strings.
        // We need a "Legacy Estimator" that parses the materials array.

        // SMART LEGACY PARSING
        const materials = currentData.materials || [];
        const combinedText = (currentData.pieceName + ' ' + currentData.seoTags.join(' ') + ' ' + materials.join(' ')).toLowerCase();

        const isStrand = combinedText.includes('strand');

        let foundGemCategory = null;
        if (combinedText.includes('diamond')) foundGemCategory = 'Diamond';
        else if (combinedText.includes('pearl')) foundGemCategory = 'Pearl';
        else if (combinedText.includes('emerald')) foundGemCategory = 'Precious';
        else if (combinedText.includes('sapphire')) foundGemCategory = 'Precious';
        else if (combinedText.includes('ruby')) foundGemCategory = 'Precious';
        else if (combinedText.includes('opal')) foundGemCategory = 'Semi-Precious';
        else if (combinedText.includes('gold')) foundGemCategory = null; // Don't mistake metal for gem

        const proxyComposition: any = {
            type: currentData.seoTags.find((t: string) => ['ring', 'necklace', 'earrings'].includes(t)) || 'Ring',
            style: isStrand ? 'Strand' : 'Legacy Design',
            metal: { category: materials.some(m => m.includes('Gold')) ? 'Gold' : 'Silver' },
            primaryGem: foundGemCategory ? { category: foundGemCategory, name: foundGemCategory } : null,
            primaryGemSize: isStrand ? 'Standard Strand' : 'Standard',
            hasAccents: materials.length > 2,
            additionalGems: []
        };

        const bom = calculateBOM(proxyComposition);
        const estimateId = `EST-LEGACY-${Date.now().toString(36).toUpperCase()}`;

        updateDossier(dossier.id, {
            pricing: {
                bom,
                estimateId
            }
        });

        setIsAnalyzing(false);
    };

    const handleRevert = (versionId: string) => {
        revertToVersion(dossier.id, versionId);

        // Refresh the edit state from the reverted version
        const reverted = getVersionHistory(dossier.id)[0]; // Newest = just reverted
        if (reverted) {
            setEditName(reverted.pieceName);
            setEditNarrative(reverted.narrative);
            setEditTags(reverted.seoTags.join(', '));
        }

        setShowHistory(false);
    };

    const handleDelete = () => {
        deleteDossier(dossier.id);
        onClose();
    };

    const formatDate = (timestamp: number) => {
        return new Date(timestamp).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="fixed inset-0 z-50 bg-stone-950/98 backdrop-blur-lg flex animate-fade-in">
            {/* Main Editor */}
            <div className={`flex-1 flex flex-col overflow-hidden transition-all duration-300 ${showHistory ? 'mr-80' : ''}`}>
                {/* Header */}
                <div className="h-16 flex items-center justify-between px-8 border-b border-stone-800">
                    <button
                        onClick={onClose}
                        className="text-[10px] uppercase tracking-widest text-stone-500 hover:text-stone-200 flex items-center gap-2 transition-colors group"
                    >
                        <ArrowLeft size={12} className="group-hover:-translate-x-1 transition-transform" />
                        Back to Manifesto
                    </button>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setShowHistory(!showHistory)}
                            className={`p-2 rounded-full transition-colors ${showHistory ? 'bg-bronze-500 text-stone-950' : 'hover:bg-stone-800 text-stone-500 hover:text-bronze-400'}`}
                            title="Version History"
                        >
                            <History size={18} />
                        </button>

                        <button
                            onClick={handleSave}
                            disabled={!hasChanges}
                            className={`flex items-center gap-2 px-6 py-2 text-[10px] uppercase tracking-widest font-black transition-colors ${hasChanges
                                ? 'bg-bronze-500 text-stone-950 hover:bg-bronze-400'
                                : 'bg-stone-800 text-stone-600 cursor-not-allowed'
                                }`}
                        >
                            <Save size={14} /> Save Changes
                        </button>

                        <button onClick={onClose} className="p-2 hover:bg-stone-800 rounded-full transition-colors">
                            <X size={20} className="text-stone-500" />
                        </button>
                    </div>
                </div>

                {/* Editor Content */}
                <div className="flex-1 overflow-y-auto p-8 md:p-12 max-w-4xl mx-auto w-full">
                    {/* Image Preview */}
                    {currentData.imageData && (
                        <div className="mb-8 relative group">
                            <img
                                src={currentData.imageData}
                                alt={editName}
                                className="w-full h-64 object-cover rounded-lg"
                            />
                            <button
                                onClick={() => toggleLock('image')}
                                className={`absolute top-4 right-4 p-2 rounded-full transition-all ${locks.image
                                    ? 'bg-bronze-500 text-stone-950'
                                    : 'bg-stone-950/60 text-stone-400'
                                    }`}
                            >
                                {locks.image ? <Lock size={16} /> : <Unlock size={16} />}
                            </button>
                        </div>
                    )}

                    {/* Name Field */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between mb-2">
                            <label className="text-[10px] uppercase tracking-widest text-stone-500">Piece Name</label>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => toggleLock('name')}
                                    className={`p-1.5 rounded transition-colors ${locks.name ? 'text-bronze-500' : 'text-stone-600 hover:text-stone-400'}`}
                                    title={locks.name ? 'Locked - Click to unlock' : 'Unlocked - Click to lock'}
                                >
                                    {locks.name ? <Lock size={14} /> : <Unlock size={14} />}
                                </button>
                                <button
                                    onClick={() => handleRegenerate('name')}
                                    disabled={locks.name || isRegenerating === 'name'}
                                    className={`p-1.5 rounded transition-colors ${locks.name
                                        ? 'text-stone-700 cursor-not-allowed'
                                        : 'text-stone-600 hover:text-bronze-400'
                                        }`}
                                    title="Regenerate name"
                                >
                                    <RefreshCw size={14} className={isRegenerating === 'name' ? 'animate-spin' : ''} />
                                </button>
                            </div>
                        </div>
                        <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full bg-stone-900 border border-stone-800 rounded-lg px-4 py-3 text-2xl font-serif italic text-stone-100 focus:outline-none focus:border-bronze-500 transition-colors"
                        />
                    </div>

                    {/* Narrative Field */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between mb-2">
                            <label className="text-[10px] uppercase tracking-widest text-stone-500">Narrative</label>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => toggleLock('narrative')}
                                    className={`p-1.5 rounded transition-colors ${locks.narrative ? 'text-bronze-500' : 'text-stone-600 hover:text-stone-400'}`}
                                    title={locks.narrative ? 'Locked - Click to unlock' : 'Unlocked - Click to lock'}
                                >
                                    {locks.narrative ? <Lock size={14} /> : <Unlock size={14} />}
                                </button>
                                <button
                                    onClick={() => handleRegenerate('narrative')}
                                    disabled={locks.narrative || isRegenerating === 'narrative'}
                                    className={`p-1.5 rounded transition-colors ${locks.narrative
                                        ? 'text-stone-700 cursor-not-allowed'
                                        : 'text-stone-600 hover:text-bronze-400'
                                        }`}
                                    title="Regenerate narrative"
                                >
                                    <RefreshCw size={14} className={isRegenerating === 'narrative' ? 'animate-spin' : ''} />
                                </button>
                            </div>
                        </div>
                        <textarea
                            value={editNarrative}
                            onChange={(e) => setEditNarrative(e.target.value)}
                            rows={5}
                            className="w-full bg-stone-900 border border-stone-800 rounded-lg px-4 py-3 font-serif text-stone-300 leading-relaxed focus:outline-none focus:border-bronze-500 transition-colors resize-none"
                        />
                    </div>

                    {/* Tags Field */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between mb-2">
                            <label className="text-[10px] uppercase tracking-widest text-stone-500">SEO Tags (comma-separated)</label>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => toggleLock('tags')}
                                    className={`p-1.5 rounded transition-colors ${locks.tags ? 'text-bronze-500' : 'text-stone-600 hover:text-stone-400'}`}
                                    title={locks.tags ? 'Locked - Click to unlock' : 'Unlocked - Click to lock'}
                                >
                                    {locks.tags ? <Lock size={14} /> : <Unlock size={14} />}
                                </button>
                                <button
                                    onClick={() => handleRegenerate('tags')}
                                    disabled={locks.tags || isRegenerating === 'tags'}
                                    className={`p-1.5 rounded transition-colors ${locks.tags
                                        ? 'text-stone-700 cursor-not-allowed'
                                        : 'text-stone-600 hover:text-bronze-400'
                                        }`}
                                    title="Regenerate tags"
                                >
                                    <RefreshCw size={14} className={isRegenerating === 'tags' ? 'animate-spin' : ''} />
                                </button>
                            </div>
                        </div>
                        <input
                            type="text"
                            value={editTags}
                            onChange={(e) => setEditTags(e.target.value)}
                            className="w-full bg-stone-900 border border-stone-800 rounded-lg px-4 py-3 text-stone-300 font-mono text-sm focus:outline-none focus:border-bronze-500 transition-colors"
                        />
                        <div className="flex flex-wrap gap-2 mt-3">
                            {editTags.split(',').map((tag, idx) => tag.trim() && (
                                <span key={idx} className="text-[10px] uppercase tracking-widest text-stone-600 bg-stone-900 px-2 py-1 rounded border border-stone-800">
                                    #{tag.trim()}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Prototyping Lab (3D) */}
                    <div className="mb-8 border-t border-stone-800 pt-8">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xs font-black uppercase tracking-widest text-bronze-500 flex items-center gap-2">
                                <Sparkles size={14} /> Prototyping Lab
                            </h3>
                            {currentData.cadModelUrl && (
                                <span className="text-[10px] uppercase tracking-widest text-green-500 flex items-center gap-1">
                                    <Check size={10} /> Model Ready
                                </span>
                            )}
                        </div>

                        {!currentData.cadModelUrl ? (
                            <div className="bg-stone-900/50 border border-stone-800 rounded-lg p-8 text-center">
                                <p className="font-serif text-stone-400 italic mb-6">
                                    "Transform this 2D vision into a spatial reality."
                                </p>
                                <button
                                    onClick={handleGenerate3D}
                                    disabled={isGenerating3D || !currentData.imageData}
                                    className={`mx-auto flex items-center gap-3 px-8 py-3 text-xs uppercase tracking-[0.2em] font-bold transition-all ${isGenerating3D
                                        ? 'bg-stone-800 text-stone-500 cursor-wait'
                                        : 'bg-gradient-to-r from-bronze-600 to-bronze-500 text-stone-950 hover:from-bronze-500 hover:to-bronze-400'
                                        }`}
                                >
                                    {isGenerating3D ? (
                                        <>
                                            <RefreshCw size={14} className="animate-spin" />
                                            Voxelizing...
                                        </>
                                    ) : (
                                        <>
                                            <Box size={14} />
                                            Synthesize 3D Model
                                        </>
                                    )}
                                </button>
                                {!currentData.imageData && (
                                    <p className="mt-4 text-[10px] text-red-500/60 uppercase tracking-widest">
                                        Source Visual Required
                                    </p>
                                )}
                            </div>
                        ) : (
                            <div className="bg-stone-900/50 border border-stone-800 rounded-lg overflow-hidden relative group">
                                <div className="aspect-square md:aspect-[16/9] w-full bg-stone-950 flex flex-col items-center justify-center">
                                    {/* 
                                      Using model-viewer component if available, or a simple iframe/embed.
                                      For this MVP with the placeholder URL, we will use a generic model-viewer tag 
                                      but effectively treating it as a standard HTML element.
                                      Note: React might complain about custom elements without schema, but typically harmless or suppressed.
                                      Alternatively, we can just link to it or show a 'Model Loaded' placeholder image.
                                      Let's try a simple iframe to the model viewer if it's a web viewer, or just a 3D icon representation for now if we don't have the package.
                                      Actually, model-viewer is a web component. Let's assume we can use it or fallback to a link.
                                    */}
                                    {/* 
                                      Using model-viewer component if available.
                                    */}
                                    {/* @ts-ignore */}
                                    <model-viewer
                                        src={currentData.cadModelUrl}
                                        alt={currentData.pieceName}
                                        auto-rotate
                                        camera-controls
                                        shadow-intensity="1"
                                        style={{ width: '100%', height: '100%', backgroundColor: '#0c0a09' }}
                                    >
                                        {/* @ts-ignore */}
                                    </model-viewer>
                                </div>
                                <div className="absolute top-4 right-4 flex gap-2">
                                    <button
                                        onClick={handleGenerate3D}
                                        className="p-2 bg-stone-950/50 text-white rounded-full hover:bg-stone-800 transition-colors"
                                        title="Regenerate"
                                    >
                                        <RefreshCw size={14} />
                                    </button>
                                    <a
                                        href={currentData.cadModelUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="p-2 bg-stone-950/50 text-white rounded-full hover:bg-stone-800 transition-colors"
                                        title="Download/Open"
                                    >
                                        <Share2 size={14} />
                                    </a>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Financial Modeling (Always Visible for Updates) */}
                    <div className="mb-8 border-t border-stone-800 pt-8">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xs font-black uppercase tracking-widest text-bronze-500 flex items-center gap-2">
                                <Sparkles size={14} /> Commercial Intelligence
                            </h3>
                            {currentData.pricing && (
                                <span className="text-[10px] uppercase tracking-widest text-emerald-500 flex items-center gap-1">
                                    <Check size={10} /> Model Active
                                </span>
                            )}
                        </div>
                        <div className="bg-stone-900/50 border border-stone-800 rounded-lg p-6 flex justify-between items-center">
                            <div>
                                {currentData.pricing ? (
                                    <div className="flex flex-col gap-1">
                                        <p className="text-stone-300 text-sm font-serif italic">
                                            Est. Value: ${currentData.pricing.bom.totalEstimate?.toLocaleString() || '---'}
                                        </p>
                                        <p className="text-stone-500 text-[10px] uppercase tracking-widest">
                                            {currentData.pricing.estimateId}
                                        </p>
                                    </div>
                                ) : (
                                    <p className="text-stone-400 text-xs italic">Legacy Dossier detected. Financial data is missing.</p>
                                )}
                            </div>
                            <button
                                onClick={handleRunAnalysis}
                                disabled={isAnalyzing}
                                className={`px-6 py-2 min-w-[200px] flex justify-center items-center gap-2 bg-stone-800 hover:bg-bronze-900 text-bronze-500 text-[10px] uppercase tracking-widest font-bold rounded transition-colors ${isAnalyzing ? 'cursor-wait' : ''}`}
                            >
                                {isAnalyzing ? (
                                    <div className="flex items-center gap-2">
                                        <span className="text-xl animate-[pulse_1s_ease-in-out_infinite] scale-150 transform transition-transform">🔥</span>
                                        <span className="animate-pulse">Forging...</span>
                                    </div>
                                ) : (
                                    currentData.pricing ? 'Recalculate Analysis' : 'Run Financial Analysis'
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Meta Info */}
                    <div className="border-t border-stone-800 pt-8 mt-8">
                        <div className="flex justify-between items-center text-stone-600 text-xs uppercase tracking-widest">
                            <span>Created: {formatDate(dossier.createdAt)}</span>
                            <span>{dossier.versions.length} version{dossier.versions.length !== 1 ? 's' : ''}</span>
                        </div>
                    </div>

                    {/* Delete Button */}
                    <div className="mt-8 pt-8 border-t border-stone-800">
                        {!showDeleteConfirm ? (
                            <button
                                onClick={() => setShowDeleteConfirm(true)}
                                className="text-[10px] uppercase tracking-widest text-red-500/60 hover:text-red-500 flex items-center gap-2 transition-colors"
                            >
                                <Trash2 size={14} /> Delete Dossier
                            </button>
                        ) : (
                            <div className="flex items-center gap-4">
                                <span className="text-red-500 text-sm">Delete this dossier permanently?</span>
                                <button
                                    onClick={handleDelete}
                                    className="px-4 py-2 bg-red-500 text-white text-[10px] uppercase tracking-widest font-black hover:bg-red-600 transition-colors"
                                >
                                    Yes, Delete
                                </button>
                                <button
                                    onClick={() => setShowDeleteConfirm(false)}
                                    className="px-4 py-2 bg-stone-800 text-stone-400 text-[10px] uppercase tracking-widest hover:bg-stone-700 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Version History Sidebar */}
            {showHistory && (
                <div className="w-80 border-l border-stone-800 bg-stone-900/50 flex flex-col">
                    <div className="p-4 border-b border-stone-800">
                        <h3 className="text-xs uppercase tracking-widest text-stone-500 flex items-center gap-2">
                            <History size={14} /> Version History
                        </h3>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-2">
                        {versionHistory.map((version, idx) => (
                            <div
                                key={version.id}
                                className={`p-4 rounded-lg border transition-colors ${version.id === dossier.currentVersionId
                                    ? 'border-bronze-500 bg-bronze-500/10'
                                    : 'border-stone-800 bg-stone-900/50 hover:border-stone-700'
                                    }`}
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-[10px] uppercase tracking-widest text-stone-500">
                                        {idx === 0 ? 'Current' : `v${versionHistory.length - idx}`}
                                    </span>
                                    <span className="text-[10px] text-stone-600">
                                        {formatDate(version.timestamp)}
                                    </span>
                                </div>
                                <p className="font-serif text-sm text-stone-300 italic mb-1 truncate">
                                    "{version.pieceName}"
                                </p>
                                <p className="text-[10px] text-stone-500 line-clamp-2">
                                    {version.narrative.substring(0, 80)}...
                                </p>
                                {version.id !== dossier.currentVersionId && (
                                    <button
                                        onClick={() => handleRevert(version.id)}
                                        className="mt-3 text-[9px] uppercase tracking-widest text-bronze-500 hover:text-bronze-400 flex items-center gap-1 transition-colors"
                                    >
                                        <RefreshCw size={10} /> Revert to this version
                                    </button>
                                )}
                                {version.id === dossier.currentVersionId && (
                                    <div className="mt-3 flex items-center gap-1 text-[9px] uppercase tracking-widest text-bronze-500">
                                        <Check size={10} /> Active
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
