import React, { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { UserRole } from '../../types';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Eye, EyeOff, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';

interface AuthPageProps {
    onAuthSuccess: (user: any) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onAuthSuccess }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [role, setRole] = useState<UserRole>('TENANT');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            if (isLogin) {
                const { error } = await supabase.auth.signInWithPassword({ email, password });
                if (error) throw error;
                // Session listener in App.tsx handles transition
            } else {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: { role, name: name || email.split('@')[0] }
                    }
                });
                if (error) throw error;
                setSuccessMessage("Please check your email to confirm your account.");
            }
        } catch (err: any) {
            setError(err.message === 'Invalid login credentials' ? 'Incorrect email or password.' : err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-secondary-50 flex flex-col items-center justify-center p-4 selection:bg-primary-100 selection:text-primary-900">
            {/* Professional Brand Header */}
            <div className="mb-8 text-center animate-fade-in">
                <span className="font-serif text-2xl font-bold text-primary-900 tracking-tight">NextPad</span>
                <span className="text-secondary-500 font-sans text-sm ml-2 tracking-widest uppercase font-medium text-[10px]">Africa</span>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md bg-white rounded-3xl shadow-xl shadow-primary-900/5 border border-white/60 overflow-hidden relative"
            >
                {/* Progress Bar (Loading State) */}
                {loading && <div className="absolute top-0 left-0 w-full h-1 bg-primary-100"><div className="h-full bg-primary-600 animate-slide-up w-1/3"></div></div>}

                <div className="p-8 md:p-10">
                    <div className="text-center mb-8">
                        <h1 className="font-serif text-3xl font-bold text-secondary-900 mb-2">
                            {isLogin ? 'Welcome Back' : 'Join NextPad'}
                        </h1>
                        <p className="text-secondary-500 text-sm">
                            {isLogin ? 'Enter your credentials to access your dashboard.' : 'Start your premium real estate journey today.'}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {!isLogin && (
                            <div className="grid grid-cols-2 gap-2 bg-secondary-50 p-1 rounded-xl">
                                {(['TENANT', 'LANDLORD'] as const).map((r) => (
                                    <button
                                        key={r}
                                        type="button"
                                        onClick={() => setRole(r)}
                                        className={`py-2 text-xs font-bold rounded-lg transition-all duration-200 ${role === r ? 'bg-white text-primary-900 shadow-sm ring-1 ring-black/5' : 'text-secondary-400 hover:text-secondary-600'}`}
                                    >
                                        {r}
                                    </button>
                                ))}
                            </div>
                        )}

                        {!isLogin && (
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-secondary-900 uppercase tracking-wider ml-1">Full Name</label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full px-4 py-3 bg-secondary-50 border border-transparent rounded-xl focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none text-secondary-900 placeholder:text-secondary-400"
                                    placeholder="Jane Doe"
                                    required
                                />
                            </div>
                        )}

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-secondary-900 uppercase tracking-wider ml-1">Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-4 py-3 bg-secondary-50 border border-transparent rounded-xl focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none text-secondary-900 placeholder:text-secondary-400"
                                placeholder="name@example.com"
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-secondary-900 uppercase tracking-wider ml-1">Password</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full px-4 py-3 bg-secondary-50 border border-transparent rounded-xl focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none text-secondary-900 placeholder:text-secondary-400"
                                    placeholder="••••••••"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-3 text-secondary-400 hover:text-primary-600 transition-colors"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <AnimatePresence>
                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="flex items-center gap-2 p-3 rounded-lg bg-red-50 text-red-600 text-sm font-medium"
                                >
                                    <AlertCircle className="w-4 h-4 shrink-0" />
                                    {error}
                                </motion.div>
                            )}
                            {successMessage && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="flex items-center gap-2 p-3 rounded-lg bg-green-50 text-green-700 text-sm font-medium"
                                >
                                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                                    {successMessage}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3.5 px-4 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl shadow-lg shadow-primary-900/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (isLogin ? 'Sign In' : 'Create Account')}
                            {!loading && <ArrowRight className="w-4 h-4" />}
                        </button>
                    </form>

                    <div className="mt-8 text-center">
                        <p className="text-secondary-500 text-sm">
                            {isLogin ? "Don't have an account? " : "Already have an account? "}
                            <button
                                onClick={() => setIsLogin(!isLogin)}
                                className="font-bold text-primary-600 hover:text-primary-800 transition-colors"
                            >
                                {isLogin ? 'Sign up' : 'Log in'}
                            </button>
                        </p>
                    </div>
                </div>
            </motion.div>

            <div className="mt-8 flex items-center gap-6 text-xs font-medium text-secondary-400">
                <a href="#" className="hover:text-primary-600 transition-colors">Privacy Policy</a>
                <span className="w-1 h-1 rounded-full bg-secondary-300"></span>
                <a href="#" className="hover:text-primary-600 transition-colors">Terms of Service</a>
            </div>
        </div>
    );
};
