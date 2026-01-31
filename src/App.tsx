import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Menu,
  X,
  Search,
  Grid,
  List,
  Filter,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { ArmoryIntel } from './types';
import armoryData from './data/armory_manifest.json';
import Atelier from './components/Atelier';
import Beatriz from './components/Beatriz';
import Vault from './components/Vault';
import Manifesto from './components/Manifesto';

import { DossierProvider, useDossiers } from './context/DossierContext';
import { AuthProvider } from './context/AuthContext';
import MarketTicker from './components/MarketTicker';
import Board from './components/Board';

// Fallback data if manifest is empty/loading
const MOCK_INTEL: ArmoryIntel[] = [
  {
    id: 'DEMO_001',
    filename: 'pearl_necklace_vintage.jpg',
    path: '',
    visual_tags: ['Baroque', 'Classic', 'Organic'],
    materials_detected: ['Pearl', 'Gold', 'Silk'],
    era_context: 'Vintage 2005',
    aesthetic_score: 9.8,
    description: 'A timeless classic from the early collection, featuring hand-knotted silk.'
  }
];

const Navigation = ({ onEnterAtelier, onOpenVault, onOpenManifesto, onOpenBoard, collectionCount }: { onEnterAtelier: () => void, onOpenVault: () => void, onOpenManifesto: () => void, onOpenBoard: () => void, collectionCount: number }) => (
  <nav className="fixed top-0 w-full z-50 bg-stone-950/90 backdrop-blur border-b border-stone-800 transition-all duration-500">
    <div className="max-w-[1800px] mx-auto px-6 md:px-12 h-20 flex justify-between items-center">
      <div className="flex flex-col cursor-pointer hover:opacity-70 transition-opacity">
        <span className="font-sans text-sm md:text-base font-bold tracking-[0.3em] text-stone-100 leading-none">ALEJANDRA</span>
        <span className="font-serif italic text-[10px] text-amber-400 tracking-wider text-right mt-1">In Design</span>
      </div>

      <div className="hidden md:flex gap-8 text-[11px] uppercase tracking-[0.2em] text-stone-200 font-medium">
        <button onClick={onOpenVault} className="hover:text-bronze-400 transition-colors uppercase tracking-[0.2em]">The Vault</button>
        <button onClick={onEnterAtelier} className="hover:text-bronze-400 transition-colors uppercase tracking-[0.2em]">Atelier</button>
        <button onClick={onOpenManifesto} className="hover:text-bronze-400 transition-colors uppercase tracking-[0.2em]">Manifesto ({collectionCount})</button>
        <button onClick={onOpenBoard} className="text-amber-400 hover:text-amber-300 transition-colors uppercase tracking-[0.2em] flex items-center gap-2">
          The Board <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
        </button>
      </div>

      <div className="flex items-center gap-6">
        <button onClick={onEnterAtelier} className="text-stone-300 hover:text-amber-400 transition-colors hover:scale-110 active:scale-95 duration-200" title="Enter Atelier">
          <Sparkles size={16} />
        </button>
        <Search size={18} className="text-stone-300 hover:text-stone-100 cursor-pointer transition-colors" />
        <ShoppingBag size={18} className="text-stone-300 hover:text-stone-100 cursor-pointer transition-colors" />
      </div>
    </div>
  </nav>
);

const AssetCard: React.FC<{ intel: ArmoryIntel }> = ({ intel }) => {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="group cursor-pointer">
      <div className="relative aspect-[3/4] bg-stone-900 overflow-hidden mb-4 shadow-sm hover:shadow-xl hover:shadow-bronze-500/10 transition-shadow duration-500">
        {/* Real Image */}
        {intel.path && !imageError ? (
          <img
            src={intel.path}
            alt={intel.description || intel.filename}
            loading="lazy"
            onError={() => setImageError(true)}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-stone-600 font-serif italic text-sm bg-stone-800">
            <span className="opacity-50">{intel.filename}</span>
          </div>
        )}

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-stone-950/90 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-center items-center p-6 text-center">
          <p className="font-serif text-xl text-stone-100 mb-2">{intel.era_context}</p>
          <div className="w-8 h-px bg-bronze-500 mb-4"></div>
          <p className="font-sans text-[10px] uppercase tracking-widest text-stone-300 mb-6">{intel.materials_detected?.slice(0, 3).join(' · ')}</p>
          <button className="text-[10px] uppercase tracking-widest border border-bronze-500 text-bronze-400 px-6 py-2 hover:bg-bronze-500 hover:text-stone-950 transition-colors">
            View Dossier
          </button>
        </div>
      </div>

      <div className="text-center">
        <h3 className="font-serif text-lg text-stone-200">{intel.visual_tags?.[0] || 'Untitled'}</h3>
        <p className="text-[10px] uppercase tracking-widest text-stone-400 mt-1">
          {intel.materials_detected?.[0] || 'Unknown Material'}
        </p>
      </div>
    </div>
  );
};

// Main App wrapped in provider
export default function App() {
  return (
    <AuthProvider>
      <DossierProvider>
        <AppContent />
      </DossierProvider>
    </AuthProvider>
  );
}

function AppContent() {
  const { dossiers, addDossier } = useDossiers();
  const [intelData, setIntelData] = useState<ArmoryIntel[]>(MOCK_INTEL);
  const [showAtelier, setShowAtelier] = useState(false);
  const [showBeatriz, setShowBeatriz] = useState(false);
  const [showVault, setShowVault] = useState(false);
  const [showManifesto, setShowManifesto] = useState(false);
  const [showBoard, setShowBoard] = useState(false);
  const [atelierContext, setAtelierContext] = useState<string | undefined>(undefined);

  useEffect(() => {
    // @ts-ignore
    if (armoryData && Array.isArray(armoryData) && armoryData.length > 0) {
      setIntelData(armoryData as unknown as ArmoryIntel[]);
    }
  }, []);

  // Vault Flow
  if (showVault) {
    return <Vault onBack={() => setShowVault(false)} />;
  }

  // Manifesto Flow
  if (showManifesto) {
    return <Manifesto onBack={() => setShowManifesto(false)} dossiers={dossiers} />
  }

  // Board Flow
  if (showBoard) {
    return <Board onBack={() => setShowBoard(false)} />;
  }

  // Atelier Flow
  if (showBeatriz) {
    return <Beatriz
      onBack={() => setShowBeatriz(false)}
      onDossierComplete={(dossierInput) => {
        // Use context to persist the dossier
        addDossier(dossierInput);
        setShowBeatriz(false);
        setShowAtelier(false);
        setShowManifesto(true); // Auto-navigate to Manifesto on success
      }}
      atelierContext={atelierContext}
    />;
  }

  if (showAtelier) {
    return <Atelier
      onBack={() => setShowAtelier(false)}
      onComplete={(ctx) => {
        setAtelierContext(ctx);
        setShowBeatriz(true);
      }}
    />;
  }

  return (
    <div className="min-h-screen bg-stone-950 text-stone-200 font-sans selection:bg-bronze-500/30 selection:text-bronze-200">
      <Navigation
        onEnterAtelier={() => setShowAtelier(true)}
        onOpenVault={() => setShowVault(true)}
        onOpenManifesto={() => setShowManifesto(true)}
        onOpenBoard={() => setShowBoard(true)}
        collectionCount={dossiers.length}
      />

      {/* Hero Section */}
      <header className="pt-32 pb-20 px-6 text-center relative overflow-hidden">
        <div className="max-w-4xl mx-auto relative z-10">
          <span className="text-[10px] uppercase tracking-[0.4em] text-amber-400 font-bold mb-4 block animate-fade-in">The Living Archive</span>
          <h1 className="font-serif text-6xl md:text-8xl text-stone-100 mb-8 leading-tight animate-slide-up">
            Curated <span className="italic text-stone-400">History</span>
          </h1>
          <p className="font-serif text-xl text-stone-300 max-w-2xl mx-auto leading-relaxed animate-slide-up" style={{ animationDelay: '0.2s' }}>
            An AI-curated retrospective of twenty years of organic design.
            Merging the tactility of the velvet tray with the precision of the digital age.
          </p>
        </div>
        {/* Background Texture */}
        <div className="absolute top-0 right-0 w-full h-full opacity-10 pointer-events-none -z-10"
          style={{ backgroundImage: 'radial-gradient(circle, #b87e5e 1px, transparent 1px)', backgroundSize: '40px 40px' }}>
        </div>
      </header>

      {/* Filter Bar */}
      <div className="sticky top-20 z-40 bg-stone-950/95 backdrop-blur border-y border-stone-800 py-4 px-6 md:px-12">
        <div className="max-w-[1800px] mx-auto flex justify-between items-center">
          <div className="flex items-center gap-8 text-[10px] uppercase tracking-widest text-stone-300">
            <button className="flex items-center gap-2 hover:text-stone-200 transition-colors">
              <Filter size={14} /> Filter (All Eras)
            </button>
            <span className="hidden md:inline">{intelData.length} Assets Indexed</span>
          </div>
          <div className="flex gap-2">
            <button className="p-2 hover:bg-stone-800 rounded-full transition-colors"><Grid size={16} /></button>
            <button className="p-2 hover:bg-stone-800 rounded-full transition-colors"><List size={16} /></button>
          </div>
        </div>
      </div>

      {/* Grid */}
      <main className="max-w-[1800px] mx-auto px-6 md:px-12 py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-20">
          {intelData.map((item, idx) => (
            <AssetCard key={item.id || idx} intel={item} />
          ))}
        </div>
      </main>

      <footer className="border-t border-stone-800 py-20 bg-stone-900 text-center">
        <p className="font-serif italic text-stone-300 text-2xl mb-4">"We do not build forms. We build weapons for growth."</p>
        <p className="text-[10px] uppercase tracking-widest text-stone-400">Powered by Thunderstrike Protocol</p>
      </footer>

      {/* Global Market Ticker - TABLED: Re-enable when live data is integrated */}
      {/* <MarketTicker /> */}
    </div>
  );
}
