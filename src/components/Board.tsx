
import React, { useState, useEffect } from 'react';
import {
    Users,
    Activity,
    Shield,
    Gem,
    Hammer,
    DollarSign,
    Truck,
    Scale,
    Search,
    BookOpen,
    Presentation,
    AlertCircle,
    CheckCircle2
} from 'lucide-react';

interface BoardMember {
    id: string;
    name: string;
    role: string;
    status: 'active' | 'standby' | 'offline' | 'busy';
    icon: React.ElementType;
    description: string;
    lastAction?: string;
}

const BOARD_MEMBERS: BoardMember[] = [
    { id: 'beatriz', name: 'Beatriz', role: 'Narrative Director', status: 'active', icon: BookOpen, description: 'Forges the soul and story of every piece.', lastAction: 'Analyzing last user sentiment...' },
    { id: 'sienna', name: 'Sienna', role: 'Digital Strategist', status: 'active', icon: Search, description: 'Optimizes global visibility and luxury SEO algorithms.', lastAction: 'Scanning high-value keywords...' },
    { id: 'foundry', name: 'The Foundry Master', role: 'Manufacturing & CAD', status: 'active', icon: Hammer, description: 'Translates dreams into technical manufacturing specs.', lastAction: 'Calibrating shrinkage rates...' },
    { id: 'oracle', name: 'The Oracle', role: 'Commercial Intelligence', status: 'active', icon: DollarSign, description: 'Real-time market valuation and BOM analysis.', lastAction: 'Tracking gold spot prices...' },
    { id: 'archivist', name: 'The Archivist', role: 'Historical Vault', status: 'standby', icon: Users, description: 'Maintains the legacy and inspiration library.', lastAction: 'Indexing new assets...' },
    { id: 'curator', name: 'The Curator', role: 'Visual Direction', status: 'active', icon: Presentation, description: 'Generates photorealistic imagery and campaign assets.', lastAction: 'Rendering visuals...' },
    { id: 'gemologist', name: 'The Gemologist', role: 'Stone Procurement', status: 'standby', icon: Gem, description: 'Sourcing rare stones and verifying origins.', lastAction: 'Awaiting stone requests...' },
    { id: 'metallurgist', name: 'The Metallurgist', role: 'Material Science', status: 'standby', icon: Activity, description: 'Ensures alloy purity and structural integrity.', lastAction: 'Monitoring alloy mixes...' },
    { id: 'logistics', name: 'The Logistics Manager', role: 'Global Shipping', status: 'standby', icon: Truck, description: 'Manages duties, taxes, and secure transport.', lastAction: 'Calculating duties...' },
    { id: 'compliance', name: 'The Compliance Officer', role: 'Legal & Ethics', status: 'standby', icon: Scale, description: 'Kimberley Process verification and ethical sourcing.', lastAction: 'Reviewing protocols...' },
    { id: 'director', name: 'The Sales Director', role: 'Wholesale Strategy', status: 'standby', icon: Shield, description: 'Defines wholesale and retail pricing strategies.', lastAction: 'Analyzing margins...' }
];

interface BoardProps {
    onBack: () => void;
}

export default function Board({ onBack }: BoardProps) {
    const [members, setMembers] = useState(BOARD_MEMBERS);

    // Simulate "Work" being done
    useEffect(() => {
        const interval = setInterval(() => {
            setMembers(prev => prev.map(m => {
                if (Math.random() > 0.7) {
                    const actions = [
                        'Reviewing data...', 'Optimizing...', 'Syncing...', 'Calibrating...', 'Idle'
                    ];
                    return { ...m, lastAction: actions[Math.floor(Math.random() * actions.length)] };
                }
                return m;
            }));
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="min-h-screen bg-stone-950 text-stone-200 p-8 font-sans animate-fade-in">
            <div className="fixed inset-0 opacity-5 pointer-events-none z-0"
                style={{ backgroundImage: 'radial-gradient(circle, #b87e5e 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>

            <div className="max-w-7xl mx-auto relative z-10">
                {/* Header */}
                <div className="flex justify-between items-center mb-12 border-b border-stone-800 pb-8">
                    <div>
                        <h1 className="text-4xl font-serif italic text-stone-100 mb-2">The Board</h1>
                        <p className="text-xs font-mono uppercase tracking-widest text-stone-500">
                            Operational Command · {members.length} Active Directors
                        </p>
                    </div>
                    <button onClick={onBack} className="px-6 py-3 border border-stone-800 text-[10px] uppercase tracking-widest hover:bg-stone-900 transition-colors">
                        Return to HQ
                    </button>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {members.map(member => (
                        <div key={member.id} className="bg-stone-900/40 border border-stone-800 p-6 group hover:border-bronze-500/50 transition-all cursor-default">
                            <div className="flex justify-between items-start mb-4">
                                <div className={`p-3 rounded-full ${member.status === 'active' ? 'bg-bronze-900/20 text-bronze-400' : 'bg-stone-800 text-stone-500'}`}>
                                    <member.icon size={20} />
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className={`w-1.5 h-1.5 rounded-full ${member.status === 'active' ? 'bg-emerald-500 animate-pulse' : 'bg-stone-600'}`}></span>
                                    <span className="text-[9px] uppercase tracking-widest text-stone-500">{member.status}</span>
                                </div>
                            </div>

                            <h3 className="font-serif text-lg text-stone-200 mb-1 group-hover:text-bronze-200 transition-colors">{member.name}</h3>
                            <p className="text-[10px] uppercase tracking-widest text-bronze-500 mb-4">{member.role}</p>

                            <p className="text-xs text-stone-400 leading-relaxed mb-6 h-10 line-clamp-2">
                                {member.description}
                            </p>

                            <div className="pt-4 border-t border-stone-800 flex items-center justify-between">
                                <span className="text-[9px] font-mono text-stone-600 uppercase">Status</span>
                                <span className="text-[9px] font-mono text-emerald-500/80 animate-pulse">{member.lastAction}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
