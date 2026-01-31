
import React, { useRef, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
    ArrowLeft,
    Printer,
    X,
    Share2
} from 'lucide-react';
import { Dossier, getCurrentVersion } from '../services/dossierService';

interface DossierPrintProps {
    dossier: Dossier;
    onClose: () => void;
}

export default function DossierPrint({ dossier, onClose }: DossierPrintProps) {
    const printRef = useRef<HTMLDivElement>(null);
    const data = getCurrentVersion(dossier);

    const handlePrint = () => {
        window.print();
    };

    // If no version data, show nothing
    if (!data) {
        return null;
    }

    // Portal Logic: Ensure we render outside the main app flow for print isolation
    const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(null);

    useEffect(() => {
        let el = document.getElementById('dossier-portal-root');
        if (!el) {
            el = document.createElement('div');
            el.id = 'dossier-portal-root';
            document.body.appendChild(el);
        }
        setPortalContainer(el);
        return () => {
            // Optional: cleanup if needed, but keeping it is fine
        }
    }, []);

    if (!portalContainer) return null;

    return createPortal(
        <div className="fixed inset-0 z-[100] bg-stone-950/95 backdrop-blur-lg flex flex-col animate-fade-in print:relative print:w-full print:max-w-[210mm] print:mx-auto print:bg-white print:text-black print:block print:p-8">
            {/* Header (Hidden in Print) */}
            <div className="h-16 flex items-center justify-between px-8 border-b border-stone-800 print:hidden">
                <button onClick={onClose} className="text-[10px] uppercase tracking-widest text-stone-500 hover:text-stone-200 flex items-center gap-2 transition-colors group">
                    <ArrowLeft size={12} className="group-hover:-translate-x-1 transition-transform" /> Close Preview
                </button>
                <div className="flex items-center gap-4">
                    <button onClick={handlePrint} className="bg-bronze-500 text-stone-950 px-6 py-2 text-[10px] uppercase tracking-widest font-black hover:bg-bronze-400 transition-colors flex items-center gap-2">
                        <Printer size={14} /> Print Dossier
                    </button>
                    <button onClick={onClose} className="p-2 hover:bg-stone-800 rounded-full transition-colors">
                        <X size={20} className="text-stone-500" />
                    </button>
                </div>
            </div>

            {/* Printable Content */}
            <div className="flex-1 overflow-y-auto p-8 flex justify-center print:overflow-visible print:h-auto print:p-0 print:block">
                <div ref={printRef} className="w-full max-w-3xl bg-white text-stone-900 p-12 shadow-2xl print:shadow-none print:p-0 print:max-w-none print:w-full relative">
                    {/* Document Header */}
                    <div className="border-b-2 border-stone-200 pb-8 mb-8 print:pb-4 print:mb-4">
                        <div className="flex justify-between items-start">
                            <div>
                                <h1 className="text-4xl font-serif text-stone-900 mb-2">Alejandra In Design</h1>
                                <p className="text-sm uppercase tracking-[0.3em] text-stone-500">Product Dossier</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-stone-500 uppercase tracking-widest">Generated</p>
                                <p className="text-sm text-stone-700">{new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                            </div>
                        </div>
                    </div>

                    {/* Hero Image */}
                    {/* Hero Image - Magazine Float Layout for Print */}
                    {data.imageData && (
                        <div className="mb-12 print:mb-2 print:float-left print:w-[45%] print:mr-8 border border-stone-100 shadow-sm overflow-hidden flex justify-center bg-stone-50 print:border-none print:shadow-none print:bg-transparent print:block">
                            <img
                                src={data.imageData}
                                alt={data.pieceName}
                                className="w-full aspect-[4/3] object-cover print:aspect-square print:rounded-sm print:object-cover"
                            />
                        </div>
                    )}

                    {/* Title Section */}
                    <div className="mb-10 print:mb-4">
                        <p className="text-[10px] uppercase tracking-[0.5em] text-bronze-600 mb-4 print:mb-2 font-bold">{data.era_fusion || 'Original Design'}</p>
                        <h2 className="text-6xl print:text-4xl font-serif italic text-stone-900 leading-[1.1] mb-6 print:mb-4">
                            "{data.pieceName}"
                        </h2>
                    </div>

                    {/* Narrative Section */}
                    <div className="mb-8">
                        <h3 className="text-xs font-black uppercase tracking-widest text-stone-500 border-b border-stone-200 pb-2 mb-4">Narrative</h3>
                        <p className="font-serif text-lg text-stone-700 leading-relaxed">
                            {data.narrative}
                        </p>
                    </div>

                    {/* Visual DNA */}
                    {data.visual_prompt && (
                        <div className="mb-8 print:clear-none">
                            <h3 className="text-xs font-black uppercase tracking-widest text-stone-500 border-b border-stone-200 pb-2 mb-4">Visual DNA</h3>
                            <p className="font-mono text-sm text-stone-600 leading-relaxed bg-stone-100 p-4 print:bg-transparent print:p-0 print:text-xs">
                                {data.visual_prompt}
                            </p>
                        </div>
                    )}

                    <div className="print:clear-both" />

                    {/* Materials (Compact for Print) */}
                    {data.materials && data.materials.length > 0 && (
                        <div className="mb-8 print:mb-2 print:clear-both">
                            <h3 className="text-xs font-black uppercase tracking-widest text-stone-500 border-b border-stone-200 pb-2 mb-4 print:hidden">Materials</h3>
                            <div className="flex flex-wrap gap-2 print:gap-1">
                                {data.materials.map((mat, idx) => (
                                    <span key={idx} className="text-xs uppercase tracking-widest text-stone-700 bg-stone-100 px-3 py-1 border border-stone-200 print:bg-transparent print:border-stone-300 print:text-[10px] print:px-2 print:py-0">
                                        {mat}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* SEO Tags (Hidden in Print) */}
                    <div className="mb-8 print:hidden">
                        <h3 className="text-xs font-black uppercase tracking-widest text-stone-500 border-b border-stone-200 pb-2 mb-4">SEO Tags</h3>
                        <div className="flex flex-wrap gap-2">
                            {data.seoTags.map((tag, idx) => (
                                <span key={idx} className="text-xs text-stone-600 bg-stone-50 px-2 py-1 border border-stone-200">
                                    #{tag}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Factory Protocol (The Foundry) */}
                    {data.techPack && (
                        <div className="mb-12 print:break-before-page border-t-4 border-black pt-8 mt-16">
                            <div className="flex justify-between items-end mb-8">
                                <h3 className="text-xl font-black uppercase tracking-[0.2em] text-stone-900">Factory Protocol</h3>
                                <div className="text-right">
                                    <p className="text-[10px] uppercase tracking-widest text-stone-500">Classification</p>
                                    <p className="font-mono text-xs font-bold">CONFIDENTIAL // MANUFACTURING ONLY</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-8">
                                {/* Material Manifesto */}
                                <div>
                                    <h4 className="text-xs font-bold uppercase tracking-widest text-stone-500 border-b border-stone-200 pb-2 mb-4">Material Manifesto</h4>
                                    <div className="bg-stone-50 p-4 border border-stone-200 font-mono text-xs text-stone-700 leading-relaxed">
                                        {data.techPack.materialManifesto}
                                    </div>
                                </div>

                                {/* Fabrication Specs */}
                                <div>
                                    <h4 className="text-xs font-bold uppercase tracking-widest text-stone-500 border-b border-stone-200 pb-2 mb-4">Fabrication Specs</h4>
                                    <ul className="list-disc pl-4 space-y-2 font-mono text-xs text-stone-700">
                                        {data.techPack.manufacturingSpecs.split('. ').map((spec, i) => spec && (
                                            <li key={i}>{spec.replace(/\.$/, '')}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>

                            {/* Orthographic Visual Reference */}
                            <div className="mt-8">
                                <h4 className="text-xs font-bold uppercase tracking-widest text-stone-500 border-b border-stone-200 pb-2 mb-4">Visual Schema</h4>
                                <div className="p-4 border border-stone-200 bg-white">
                                    <p className="font-mono text-[10px] text-stone-400 mb-2">PROMPT REFERENCE ID: {Math.random().toString(36).substring(7).toUpperCase()}</p>
                                    <p className="font-mono text-xs text-stone-800">{data.techPack.orthographicPrompt}</p>
                                </div>
                            </div>
                        </div>
                    )}



                    {/* Commercial Intelligence (The Boardroom) */}
                    {data.pricing && (
                        <div className="mb-12 print:mb-4 border-t-4 border-stone-400 pt-8 print:pt-4 mt-16 print:mt-4">
                            <div className="flex justify-between items-end mb-8 print:mb-4">
                                <h3 className="text-xl print:text-lg font-black uppercase tracking-[0.2em] text-stone-900">Commercial Intelligence</h3>
                                <div className="text-right">
                                    <p className="text-[10px] uppercase tracking-widest text-stone-500">Document ID</p>
                                    <p className="font-mono text-xs font-bold text-stone-900">{data.pricing.estimateId}</p>
                                </div>
                            </div>

                            <div className="border border-stone-200 bg-stone-50 p-8 print:p-4">
                                <div className="grid grid-cols-1 print:grid-cols-2 gap-6 print:gap-4 mb-8 print:mb-4">
                                    {/* Line Items */}
                                    <div className="flex justify-between items-center border-b border-stone-200 pb-4 print:pb-2 print:border-b-0 print:block">
                                        <div>
                                            <p className="text-xs uppercase tracking-widest font-bold text-stone-900">Capital (Metals)</p>
                                            <p className="text-[10px] text-stone-500 italic">Net: {data.pricing.bom.weightEstimate}g</p>
                                        </div>
                                        <p className="font-mono text-sm text-stone-900 mt-1">${data.pricing.bom.metalCost.toLocaleString()}</p>
                                    </div>

                                    <div className="flex justify-between items-center border-b border-stone-200 pb-4 print:pb-2 print:border-b-0 print:block">
                                        <div>
                                            <p className="text-xs uppercase tracking-widest font-bold text-stone-900">Gem Assets</p>
                                            <p className="text-[10px] text-stone-500 italic">Acquisitions</p>
                                        </div>
                                        <p className="font-mono text-sm text-stone-900 mt-1">${data.pricing.bom.stoneCost.toLocaleString()}</p>
                                    </div>

                                    <div className="flex justify-between items-center border-b border-stone-200 pb-4 print:pb-2 print:border-b-0 print:block">
                                        <div>
                                            <p className="text-xs uppercase tracking-widest font-bold text-stone-900">Labor</p>
                                            <p className="text-[10px] text-stone-500 italic">Artisanal</p>
                                        </div>
                                        <p className="font-mono text-sm text-stone-900 mt-1">${data.pricing.bom.laborCost.toLocaleString()}</p>
                                    </div>

                                    {/* Logistics & Acquisition (New) */}
                                    {(data.pricing.bom as any).logistics && (
                                        <div className="flex justify-between items-center border-b border-stone-200 pb-4 print:pb-2 print:border-b-0 print:block">
                                            <div>
                                                <p className="text-xs uppercase tracking-widest font-bold text-stone-900">Logistics</p>
                                                <p className="text-[10px] text-stone-500 italic">
                                                    {(data.pricing.bom as any).logistics.origin}
                                                </p>
                                            </div>
                                            <p className="font-mono text-sm text-stone-900 mt-1">
                                                ${(data.pricing.bom as any).logisticsCost?.toLocaleString() || '0'}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {/* Total & Retail Strategy */}
                                <div className="border-t-2 border-stone-900 pt-4 mt-6">
                                    <div className="flex justify-between items-end mb-2">
                                        <p className="text-xs uppercase tracking-widest text-stone-500">Production Cost</p>
                                        <p className="font-serif text-2xl font-bold text-stone-900">${data.pricing.bom.totalEstimate.toLocaleString()}</p>
                                    </div>

                                    {(data.pricing.bom as any).msrp && (
                                        <div className="flex justify-between items-end border-t border-stone-200 pt-2 mt-2">
                                            <div>
                                                <p className="text-xs uppercase tracking-widest text-bronze-600 font-bold">Recommended Retail (MSRP)</p>
                                                <p className="text-[9px] text-stone-400 uppercase tracking-widest">Marked at 3.5x</p>
                                            </div>
                                            <p className="font-serif text-3xl print:text-xl font-black text-bronze-600">${(data.pricing.bom as any).msrp.toLocaleString()}</p>
                                        </div>
                                    )}
                                </div>

                                <p className="mt-4 text-[9px] text-stone-400 uppercase tracking-widest text-center">
                                    * Q1 2026 Spot Rates. Subject to assay.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Footer */}
                    <div className="border-t-2 border-stone-200 pt-8 mt-8 text-center print:mt-4 print:pt-4">
                        <p className="text-xs uppercase tracking-[0.3em] text-stone-400 mb-2">Powered by</p>
                        <p className="font-serif text-sm text-stone-600 italic">Beatriz · Narrative Architect</p>
                    </div>
                </div>
            </div>
        </div>,
        portalContainer
    );

}
