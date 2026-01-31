
import React, { useState, useEffect } from 'react';
import { X, Zap, CheckCircle2, Loader2, Instagram, Globe, Mail } from 'lucide-react';

interface DeploymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    campaignName: string;
    platform: 'INSTAGRAM' | 'SHOPIFY' | 'EMAIL';
}

const PLATFORM_CONFIG = {
    INSTAGRAM: { icon: Instagram, color: 'text-pink-500', bgColor: 'bg-pink-500/10', borderColor: 'border-pink-500/30' },
    SHOPIFY: { icon: Globe, color: 'text-green-500', bgColor: 'bg-green-500/10', borderColor: 'border-green-500/30' },
    EMAIL: { icon: Mail, color: 'text-blue-500', bgColor: 'bg-blue-500/10', borderColor: 'border-blue-500/30' },
};

export default function DeploymentModal({ isOpen, onClose, campaignName, platform }: DeploymentModalProps) {
    const [stage, setStage] = useState<'DEPLOYING' | 'COMPLETE'>('DEPLOYING');
    const [progress, setProgress] = useState(0);

    const config = PLATFORM_CONFIG[platform];
    const PlatformIcon = config.icon;

    useEffect(() => {
        if (!isOpen) {
            setStage('DEPLOYING');
            setProgress(0);
            return;
        }

        const interval = setInterval(() => {
            setProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval);
                    setStage('COMPLETE');
                    return 100;
                }
                return prev + 5;
            });
        }, 100);

        return () => clearInterval(interval);
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in">
            <div className={`w-full max-w-lg border ${config.borderColor} ${config.bgColor} p-8 relative`}>
                <button onClick={onClose} className="absolute top-4 right-4 text-stone-500 hover:text-white transition-colors">
                    <X size={20} />
                </button>

                <div className="text-center">
                    <div className={`h-20 w-20 ${config.bgColor} rounded-full flex items-center justify-center mx-auto mb-6 border ${config.borderColor}`}>
                        <PlatformIcon className={`${config.color}`} size={40} />
                    </div>

                    <h2 className="text-2xl font-black text-white italic tracking-tighter uppercase mb-2">
                        {stage === 'DEPLOYING' ? 'Deploying...' : 'Deployment Complete'}
                    </h2>
                    <p className="text-xs text-stone-500 font-mono uppercase tracking-widest mb-8">
                        {campaignName} &rarr; {platform}
                    </p>

                    {stage === 'DEPLOYING' ? (
                        <div className="space-y-4">
                            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                <div
                                    className={`h-full ${config.color.replace('text-', 'bg-')} transition-all duration-100`}
                                    style={{ width: `${progress}%` }}
                                ></div>
                            </div>
                            <p className="text-[10px] text-stone-500 font-mono uppercase tracking-widest animate-pulse">
                                Uploading assets to {platform}...
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <CheckCircle2 className={`mx-auto ${config.color}`} size={48} />
                            <p className="text-sm text-stone-300">
                                Your campaign is now live on the network.
                            </p>
                            <button
                                onClick={onClose}
                                className="bg-white text-black font-black uppercase tracking-widest text-xs px-8 py-4 hover:bg-stone-200 transition-colors"
                            >
                                Return to War Room
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
