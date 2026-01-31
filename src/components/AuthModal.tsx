import React, { useState } from 'react';
import { X, Mail, Loader2, ArrowRight, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AuthModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
    const { signIn } = useAuth();
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSent, setIsSent] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (!isOpen) return null;

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            const { error } = await signIn(email);
            if (error) throw error;
            setIsSent(true);
        } catch (err: any) {
            setError(err.message || 'Failed to send login link');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
            <div className="bg-stone-900 border border-stone-800 rounded-xl max-w-md w-full p-8 relative shadow-2xl shadow-black">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-stone-500 hover:text-white transition-colors"
                >
                    <X size={20} />
                </button>

                <div className="text-center mb-8">
                    <h2 className="font-serif text-2xl text-white mb-2">Access The Vault</h2>
                    <p className="text-stone-400 text-sm">
                        Sign in to save your designs and build your legacy collection.
                    </p>
                </div>

                {!isSent ? (
                    <form onSubmit={handleLogin} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs uppercase tracking-wider text-stone-500">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" size={18} />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-stone-950 border border-stone-800 rounded-lg py-3 pl-12 pr-4 text-white focus:outline-none focus:border-bronze-500 transition-colors"
                                    placeholder="alejandra@example.com"
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="text-red-400 text-xs bg-red-900/20 p-3 rounded border border-red-900/50">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-bronze-600 hover:bg-bronze-500 text-white font-bold uppercase tracking-widest py-4 rounded-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? <Loader2 className="animate-spin" /> : <span>Send Magic Link</span>}
                        </button>
                    </form>
                ) : (
                    <div className="text-center animate-fade-in py-8">
                        <div className="w-16 h-16 bg-green-900/30 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-900/50">
                            <Check size={32} />
                        </div>
                        <h3 className="text-xl text-white font-serif mb-2">Check your email</h3>
                        <p className="text-stone-400 text-sm mb-8">
                            We've sent a magic link to <strong>{email}</strong>.<br />
                            Click it to securely sign in.
                        </p>
                        <button
                            onClick={onClose}
                            className="text-stone-500 hover:text-white text-sm underline underline-offset-4"
                        >
                            Close Window
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
