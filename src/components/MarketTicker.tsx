import React from 'react';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';

// Simulated Market Data
const MARKET_DATA = [
    { symbol: 'XAU/USD', name: 'Gold Spot', price: '2,045.50', change: '+0.85%', up: true },
    { symbol: 'XAG/USD', name: 'Silver', price: '24.12', change: '+1.20%', up: true },
    { symbol: 'XPT/USD', name: 'Platinum', price: '980.00', change: '-0.45%', up: false },
    { symbol: 'MUZO', name: 'Colombian Emerald', price: 'Idx 4,500', change: '+2.1%', up: true },
    { symbol: 'GAB', name: 'Botswana Diamond', price: 'Idx 12,200', change: '+0.05%', up: true },
    { symbol: 'RAT', name: 'Ceylon Sapphire', price: 'Idx 3,100', change: '-0.12%', up: false },
    { symbol: 'KOBE', name: 'Akoya Pearl', price: 'Idx 1,850', change: '+0.9%', up: true },
    { symbol: 'LME', name: 'Copper Futures', price: '3.85', change: '-0.2%', up: false },
];

export default function MarketTicker() {
    return (
        <div className="fixed bottom-0 left-0 w-full z-40 bg-stone-950 border-t border-stone-800 h-10 flex items-center overflow-hidden pointer-events-none select-none">
            {/* Ticker Track */}
            <div className="flex animate-ticker whitespace-nowrap hover:pause">
                {/* Double the list for seamless loop */}
                {[...MARKET_DATA, ...MARKET_DATA, ...MARKET_DATA].map((item, idx) => (
                    <div key={idx} className="flex items-center gap-4 px-8 border-r border-amber-900/30">
                        <span className="font-serif text-[10px] text-amber-200/80 uppercase tracking-widest" style={{ textShadow: '0 0 8px rgba(251, 191, 36, 0.3)' }}>
                            {item.name}
                        </span>
                        <div className="flex items-center gap-2">
                            <span className="font-mono text-xs text-amber-100 font-medium" style={{ textShadow: '0 0 10px rgba(251, 191, 36, 0.4)' }}>
                                {item.price}
                            </span>
                            <span className={`flex items-center text-[9px] font-bold ${item.up ? 'text-emerald-400' : 'text-rose-400'}`} style={{ textShadow: item.up ? '0 0 6px rgba(52, 211, 153, 0.5)' : '0 0 6px rgba(251, 113, 133, 0.5)' }}>
                                {item.up ? '▲' : '▼'} {item.change}
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Live Indicator */}
            <div className="absolute left-0 top-0 bottom-0 bg-stone-950/90 pl-6 pr-4 flex items-center gap-2 border-r border-stone-800 z-10">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-[9px] font-black uppercase tracking-widest text-emerald-500">Live Market</span>
            </div>

            {/* Fade Out Edge */}
            <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-stone-950 to-transparent z-10"></div>
        </div>
    );
}
