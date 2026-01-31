
import React, { useState, useMemo } from 'react';
import { ArrowLeft, Search, Archive } from 'lucide-react';
import vaultData from '../data/vault_manifest.json';

interface VaultAsset {
    id: string;
    title: string;
    path: string;
    type: string;
}

interface VaultProps {
    onBack: () => void;
}

export default function Vault({ onBack }: VaultProps) {
    const [search, setSearch] = useState('');

    const assets = (vaultData as VaultAsset[]) || [];

    const filtered = useMemo(() => {
        if (!search) return assets;
        const q = search.toLowerCase();
        return assets.filter(item =>
            item.title.toLowerCase().includes(q)
        );
    }, [search, assets]);

    return (
        <div className="min-h-screen bg-stone-950 text-bronze-100 p-6 md:p-12 font-mono selection:bg-bronze-900 selection:text-bronze-50">
            {/* Header */}
            <div className="max-w-7xl mx-auto mb-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onBack}
                        className="p-2 hover:bg-bronze-900/20 rounded-full transition-colors group"
                    >
                        <ArrowLeft className="w-6 h-6 text-bronze-400 group-hover:text-bronze-200" />
                    </button>
                    <div>
                        <h1 className="text-4xl md:text-5xl font-thin tracking-wider text-bronze-200">
                            THE VAULT
                        </h1>
                        <p className="text-xs text-amber-400 mt-2 tracking-[0.2em] uppercase">
                            Deep Archive Index // {assets.length} Artifacts
                        </p>
                    </div>
                </div>

                {/* Search */}
                <div className="relative w-full md:w-96">
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="SEARCH ARCHIVE..."
                        className="w-full bg-stone-900/50 border border-bronze-900/30 text-bronze-200 px-4 py-3 pl-12 text-sm tracking-widest focus:outline-none focus:border-bronze-700/50 transition-colors uppercase placeholder:text-stone-500"
                    />
                    <Search className="w-4 h-4 text-amber-400 absolute left-4 top-1/2 -translate-y-1/2" />
                </div>
            </div>

            {/* Grid */}
            <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8">
                {filtered.map((asset) => (
                    <div
                        key={asset.id}
                        className="group relative aspect-square bg-stone-900/30 border border-bronze-900/10 hover:border-bronze-500/30 transition-all duration-500 overflow-hidden"
                    >
                        {/* Image */}
                        <div className="absolute inset-0">
                            <img
                                src={asset.path}
                                alt={asset.title}
                                className="w-full h-full object-cover opacity-60 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 grayscale group-hover:grayscale-0"
                                loading="lazy"
                            />
                            {/* Overlay Gradient */}
                            <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-transparent to-transparent opacity-80 group-hover:opacity-40 transition-opacity" />
                        </div>

                        {/* Info Overlay */}
                        <div className="absolute inset-x-0 bottom-0 p-4 translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
                            <h3 className="text-xs font-bold text-bronze-200 tracking-widest truncate">
                                {asset.title}
                            </h3>
                            <div className="h-px w-0 group-hover:w-full bg-bronze-500/50 mt-2 transition-all duration-700 delay-100" />
                        </div>

                        {/* ID Badge */}
                        <div className="absolute top-2 right-2 text-[10px] text-amber-400/60 group-hover:text-amber-300 font-mono opacity-0 group-hover:opacity-100 transition-opacity">
                            #{asset.id.substring(0, 6)}
                        </div>
                    </div>
                ))}

                {filtered.length === 0 && (
                    <div className="col-span-full py-24 text-center text-amber-400">
                        <Archive className="w-12 h-12 mx-auto mb-4 opacity-40" />
                        <p className="tracking-widest text-sm">NO ARTIFACTS FOUND IN SECTOR</p>
                    </div>
                )}
            </div>
        </div>
    );
}
