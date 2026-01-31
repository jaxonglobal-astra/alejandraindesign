
import React, { useState } from 'react';
import {
    ArrowLeft,
    Sparkles,
    Share2,
    Download,
    Eye,
    Printer,
    Edit3,
    Activity
} from 'lucide-react';
import DossierPrint from './DossierPrint';
import DossierEditor from './DossierEditor';
import { AuthModal } from './AuthModal';
import { Dossier, DossierVersion, getCurrentVersion } from '../services/dossierService';
import { useAuth } from '../context/AuthContext';
import { DesignService } from '../services/designService';
import { Cloud, Check, Loader2 } from 'lucide-react';

interface ManifestoProps {
    onBack: () => void;
    dossiers: Dossier[];
}

// Helper to get current version data from a dossier
function getCurrentData(dossier: Dossier): DossierVersion | undefined {
    return getCurrentVersion(dossier);
}

export default function Manifesto({ onBack, dossiers }: ManifestoProps) {
    const [selectedDossier, setSelectedDossier] = useState<Dossier | null>(null);
    const [editingDossier, setEditingDossier] = useState<Dossier | null>(null);
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [pendingSaveId, setPendingSaveId] = useState<string | null>(null);
    const [savingId, setSavingId] = useState<string | null>(null);
    const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

    const { user } = useAuth();

    // Auto-save pending dossier after login
    React.useEffect(() => {
        if (user && pendingSaveId) {
            const dossier = dossiers.find(d => d.id === pendingSaveId);
            if (dossier) {
                handleSaveToVault(dossier);
            }
            setPendingSaveId(null);
        }
    }, [user, pendingSaveId, dossiers]);

    const handleSaveToVault = async (dossier: Dossier) => {
        if (!user) {
            setPendingSaveId(dossier.id);
            setIsAuthModalOpen(true);
            return;
        }

        const data = getCurrentData(dossier);
        if (!data) return;

        setSavingId(dossier.id);

        // Convert Dossier Data to DesignComposition shape for storage
        // Note: Ideally we'd map this perfectly, but for now we store the robust data
        const composition: any = {
            name: data.pieceName,
            materials: data.materials,
            era_fusion: data.era_fusion,
            narrative: data.narrative,
            techPack: data.techPack,
            pricing: data.pricing,
            boardReport: data.boardReport,
            imageData: data.imageData,
            visual_prompt: data.visual_prompt,
            seoTags: data.seoTags
        };

        const { error } = await DesignService.saveDesign(composition, data.pieceName, user.id);

        if (!error) {
            setSavedIds(prev => new Set(prev).add(dossier.id));
        } else {
            alert('Failed to save to vault');
        }
        setSavingId(null);
    };

    const handlePrint = (dossier: Dossier) => {
        setSelectedDossier(dossier);
    };

    const handleDownload = (dossier: Dossier) => {
        const data = getCurrentData(dossier);
        if (!data) return;

        // Create a clean export object
        const exportData = {
            pieceName: data.pieceName,
            narrative: data.narrative,
            seoTags: data.seoTags,
            era_fusion: data.era_fusion,
            materials: data.materials,
            visual_prompt: data.visual_prompt,
            createdAt: new Date(dossier.createdAt).toISOString(),
            updatedAt: new Date(dossier.updatedAt).toISOString(),
            versionCount: dossier.versions.length,
            source: 'AlejandraInDesign'
        };

        // Create and trigger download
        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${data.pieceName.replace(/\s+/g, '_').toLowerCase()}_dossier.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleShare = async (dossier: Dossier) => {
        const data = getCurrentData(dossier);
        if (!data) return;

        const shareText = `${data.pieceName}\n\n${data.narrative}\n\nTags: ${data.seoTags.map(t => '#' + t).join(' ')}\n\n— Created with AlejandraInDesign`;

        // Try Web Share API first (mobile/modern browsers)
        if (navigator.share) {
            try {
                await navigator.share({
                    title: data.pieceName,
                    text: shareText,
                });
            } catch (err) {
                // User cancelled or error
                console.log('Share cancelled or failed');
            }
        } else {
            // Fallback: copy to clipboard
            try {
                await navigator.clipboard.writeText(shareText);
                alert('Dossier copied to clipboard!');
            } catch (err) {
                // Final fallback
                const textArea = document.createElement('textarea');
                textArea.value = shareText;
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand('copy');
                document.body.removeChild(textArea);
                alert('Dossier copied to clipboard!');
            }
        }
    };

    return (
        <div className="min-h-screen bg-stone-950 text-stone-200 font-sans selection:bg-bronze-500/30 selection:text-bronze-200 animate-fade-in relative">
            <div className="fixed inset-0 opacity-10 pointer-events-none z-0"
                style={{ backgroundImage: 'radial-gradient(circle, #b87e5e 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>

            {/* Print Modal */}
            {selectedDossier && (
                <DossierPrint dossier={selectedDossier} onClose={() => setSelectedDossier(null)} />
            )}

            {/* Editor Modal */}
            {editingDossier && (
                <DossierEditor dossier={editingDossier} onClose={() => setEditingDossier(null)} />
            )}

            {/* Auth Modal */}
            <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />

            {/* Header */}
            <div className="pt-24 pb-12 px-6 md:px-12 max-w-7xl mx-auto relative z-10">
                <button onClick={onBack} className="text-[10px] uppercase tracking-widest text-stone-300 hover:text-stone-100 flex items-center gap-2 mb-8 transition-colors group">
                    <ArrowLeft size={12} className="group-hover:-translate-x-1 transition-transform" /> Return to Archive
                </button>
                <h1 className="text-4xl md:text-6xl font-serif italic text-stone-100 flex items-center gap-4 mb-4">
                    The Manifesto <span className="text-amber-400 not-italic text-xs font-sans font-bold tracking-[0.2em] opacity-70 border border-amber-400/30 rounded-full px-3 py-1">COLLECTION</span>
                </h1>
                <p className="font-mono text-[10px] uppercase tracking-widest text-stone-300 max-w-2xl leading-relaxed">
                    Forged in the Atelier. Narrated by Beatriz. Ready for the World.
                </p>
            </div>

            {/* Grid */}
            <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-24 relative z-10">
                {dossiers.length === 0 ? (
                    <div className="col-span-full py-24 text-center border border-stone-800 border-dashed rounded-lg bg-stone-900/20">
                        <Sparkles className="w-12 h-12 mx-auto mb-4 text-stone-500" />
                        <p className="font-serif text-2xl text-stone-400 italic mb-2">The Manifesto is Waiting...</p>
                        <p className="font-mono text-[10px] uppercase tracking-widest text-stone-400">Enter the Atelier to forge your first piece.</p>
                    </div>
                ) : (
                    dossiers.map((dossier, idx) => {
                        const data = getCurrentData(dossier);
                        if (!data) return null;

                        return (
                            <div key={dossier.id} className="bg-stone-900/40 border border-stone-800 backdrop-blur group hover:border-bronze-500/30 transition-all duration-500 flex flex-col overflow-hidden">
                                {/* Image Preview */}
                                {data.imageData && (
                                    <div className="h-40 bg-stone-800 relative overflow-hidden">
                                        <img
                                            src={data.imageData}
                                            alt={data.pieceName}
                                            className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-stone-900 via-transparent to-transparent" />
                                    </div>
                                )}

                                <div className="p-8 flex-1">
                                    <div className="flex justify-between items-start mb-4">
                                        <span className="text-[9px] font-black uppercase tracking-widest text-amber-400">Manifesto Item #{String(idx + 1).padStart(3, '0')}</span>
                                        <span className="text-[8px] uppercase tracking-widest text-stone-400">{dossier.versions.length} version{dossier.versions.length !== 1 ? 's' : ''}</span>
                                    </div>
                                    <h3 className="text-2xl font-serif text-stone-100 italic mb-6 group-hover:text-bronze-200 transition-colors">"{data.pieceName}"</h3>
                                    <p className="font-serif text-sm text-stone-300 leading-relaxed line-clamp-4 mb-6 opacity-90">
                                        {data.narrative}
                                    </p>
                                    <div className="flex flex-wrap gap-2 mb-6">
                                        {data.seoTags.map((tag, tIdx) => (
                                            <span key={tIdx} className="text-[9px] uppercase tracking-widest text-stone-400 bg-stone-950 px-2 py-1 rounded border border-stone-800">#{tag}</span>
                                        ))}
                                    </div>

                                    {/* Board Intelligence Summary */}
                                    {data.boardReport && (
                                        <div className="border-t border-stone-800 pt-4 mt-4">
                                            <p className="text-[9px] font-black uppercase tracking-widest text-amber-400 mb-3 flex items-center gap-2">
                                                <Activity size={10} /> Board Intelligence
                                            </p>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <span className="block text-[8px] uppercase tracking-widest text-stone-400">Retail Target</span>
                                                    <span className="font-serif text-lg text-stone-200">
                                                        ${data.boardReport.financials.suggestedRetail.toLocaleString()}
                                                    </span>
                                                </div>
                                                <div>
                                                    <span className="block text-[8px] uppercase tracking-widest text-stone-400">Landed Cost</span>
                                                    <span className="font-serif text-lg text-stone-200">
                                                        ${data.boardReport.logistics.totalLandedCost.toLocaleString()}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="mt-3 flex items-center justify-between">
                                                <span className={`text-[9px] uppercase tracking-widest px-2 py-1 rounded ${data.boardReport.compliance.kimberleyProcess ? 'bg-emerald-900/20 text-emerald-400' : 'bg-red-900/20 text-red-400'}`}>
                                                    {data.boardReport.compliance.kimberleyProcess ? 'Kimberley Verified' : 'Compliance Pending'}
                                                </span>
                                                <span className="text-[9px] uppercase tracking-widest text-stone-400">
                                                    Liq. Score: {data.boardReport.financials.liquidityScore}/100
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="p-4 border-t border-stone-800 bg-stone-950/50 flex items-center justify-between">
                                    <button
                                        onClick={() => handlePrint(dossier)}
                                        className="text-[10px] uppercase tracking-widest text-stone-300 hover:text-amber-400 flex items-center gap-2 transition-colors"
                                    >
                                        <Printer size={12} /> Print Dossier
                                    </button>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => setEditingDossier(dossier)}
                                            className="p-2 hover:bg-stone-800 rounded-full text-stone-300 hover:text-amber-400 transition-colors"
                                            title="Edit Dossier"
                                        >
                                            <Edit3 size={14} />
                                        </button>
                                        <button
                                            onClick={() => handleDownload(dossier)}
                                            className="p-2 hover:bg-stone-800 rounded-full text-stone-300 hover:text-amber-400 transition-colors"
                                            title="Export JSON"
                                        >
                                            <Download size={14} />
                                        </button>
                                        <button
                                            onClick={() => handleShare(dossier)}
                                            className="p-2 hover:bg-stone-800 rounded-full text-stone-300 hover:text-amber-400 transition-colors"
                                            title="Share"
                                        >
                                            <Share2 size={14} />
                                        </button>

                                        <div className="w-px h-4 bg-stone-800 mx-2"></div>

                                        <button
                                            onClick={() => handleSaveToVault(dossier)}
                                            disabled={savingId === dossier.id || savedIds.has(dossier.id)}
                                            className={`p-2 rounded-full transition-all ${savedIds.has(dossier.id)
                                                    ? 'bg-emerald-900/30 text-emerald-400 cursor-default'
                                                    : 'hover:bg-stone-800 text-stone-300 hover:text-bronze-400'
                                                }`}
                                            title={savedIds.has(dossier.id) ? "Saved to Vault" : "Save to Vault"}
                                        >
                                            {savingId === dossier.id ? (
                                                <Loader2 size={14} className="animate-spin" />
                                            ) : savedIds.has(dossier.id) ? (
                                                <Check size={14} />
                                            ) : (
                                                <Cloud size={14} />
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
