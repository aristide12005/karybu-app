import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { motion } from 'framer-motion';
import { Quote, Play, ArrowLeft, Star, TrendingUp } from 'lucide-react';
import GlassCard from './ui/GlassCard';

interface HappyClient {
    id: string;
    title: string;
    type: 'youtube' | 'video' | 'image';
    media_url: string;
    content?: string;
    is_breaking?: boolean;
    created_at?: string;
}

export const HappyClientsPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
    const [clients, setClients] = useState<HappyClient[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchClients = async () => {
            const { data } = await supabase.from('happy_clients').select('*').order('created_at', { ascending: false });
            if (data) setClients(data as HappyClient[]);
            setLoading(false);
        };
        fetchClients();
    }, []);

    return (
        <div className="min-h-screen bg-secondary-50 font-sans text-secondary-900 pb-20">
            {/* Hero Section */}
            <div className="relative bg-gradient-to-br from-primary-900 via-primary-800 to-black text-white px-4 py-20 md:py-32 overflow-hidden">
                {/* Abstract Background Shapes */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-primary-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent-500/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

                <div className="max-w-7xl mx-auto relative z-10">
                    <button
                        onClick={onBack}
                        className="flex items-center gap-2 text-primary-200 hover:text-white transition-colors mb-8 group"
                    >
                        <div className="p-1.5 rounded-full bg-white/10 group-hover:bg-white/20 transition-all">
                            <ArrowLeft className="w-4 h-4" />
                        </div>
                        <span className="font-semibold text-sm tracking-wide">Back to Home</span>
                    </button>

                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="max-w-3xl"
                    >
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-500/30 border border-primary-400/30 backdrop-blur-md text-primary-100 text-xs font-bold uppercase tracking-wider mb-6">
                            <Star className="w-3.5 h-3.5 fill-current" />
                            Success Stories
                        </div>
                        <h1 className="text-5xl md:text-7xl font-serif font-bold leading-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white via-primary-100 to-primary-200">
                            Real Stories.<br />Real Happiness.
                        </h1>
                        <p className="text-lg md:text-xl text-primary-200 max-w-2xl leading-relaxed">
                            Discover how NextPad is transforming lives across Africa, one key at a time. From first-time renters to property moguls, hear their journeys.
                        </p>
                    </motion.div>
                </div>
            </div>

            {/* Main Content Grid */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 relative z-20">
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[1, 2, 3].map(i => <div key={i} className="h-96 bg-gray-200 rounded-2xl animate-pulse"></div>)}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                        {/* Featured Story (Span 8) */}
                        {clients.length > 0 && (
                            <div className="lg:col-span-8">
                                <GlassCard className="h-full overflow-hidden hover:shadow-2xl transition-all duration-500 group" intensity="high">
                                    <div className="relative aspect-video w-full overflow-hidden">
                                        {clients[0].type === 'youtube' ? (
                                            <iframe
                                                src={clients[0].media_url}
                                                className="w-full h-full"
                                                title="Featured Video"
                                                frameBorder="0"
                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                allowFullScreen
                                            />
                                        ) : clients[0].type === 'video' ? (
                                            <video src={clients[0].media_url} controls className="w-full h-full object-cover" />
                                        ) : (
                                            <img src={clients[0].media_url} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt={clients[0].title} />
                                        )}
                                        <div className="absolute top-4 left-4">
                                            <div className="bg-accent-600 text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg animate-pulse">
                                                <TrendingUp className="w-3.5 h-3.5" />
                                                FEATURED STORY
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-8">
                                        <h2 className="text-3xl font-serif font-bold text-secondary-900 mb-4 group-hover:text-primary-600 transition-colors">
                                            {clients[0].title}
                                        </h2>
                                        <p className="text-gray-600 text-lg leading-relaxed">
                                            {clients[0].content}
                                        </p>
                                    </div>
                                </GlassCard>
                            </div>
                        )}

                        {/* Recent Stories Sidebar (Span 4) */}
                        <div className="lg:col-span-4 space-y-6">
                            <h3 className="text-xl font-bold text-secondary-900 flex items-center gap-2 pl-2">
                                <Quote className="w-5 h-5 text-primary-500" />
                                Recent Testimonials
                            </h3>
                            {clients.slice(1).map((client, idx) => (
                                <motion.div
                                    key={client.id}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                >
                                    <GlassCard className="p-4 hover:bg-white/80 transition-colors cursor-pointer group" intensity="medium">
                                        <div className="flex gap-4">
                                            <div className="w-24 h-24 flex-shrink-0 rounded-xl overflow-hidden bg-gray-100 relative">
                                                {client.type === 'youtube' ? (
                                                    <img src={`https://img.youtube.com/vi/${client.media_url.split('/embed/')[1]?.split('?')[0]}/0.jpg`} className="w-full h-full object-cover" alt={client.title} />
                                                ) : client.type === 'video' ? (
                                                    <div className="w-full h-full bg-primary-900 flex items-center justify-center text-white">
                                                        <Play className="w-8 h-8 opacity-80" />
                                                    </div>
                                                ) : (
                                                    <img src={client.media_url} className="w-full h-full object-cover" alt={client.title} />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-bold text-secondary-900 line-clamp-2 md:line-clamp-1 mb-2 group-hover:text-primary-600 transition-colors">
                                                    {client.title}
                                                </h4>
                                                <p className="text-sm text-gray-500 line-clamp-2 mb-3">
                                                    {client.content}
                                                </p>
                                                <div className="flex items-center gap-1 text-xs font-semibold text-primary-500">
                                                    <span>Watch Story</span>
                                                    <Play className="w-3 h-3 fill-current" />
                                                </div>
                                            </div>
                                        </div>
                                    </GlassCard>
                                </motion.div>
                            ))}
                            {clients.length <= 1 && (
                                <div className="p-8 text-center text-secondary-500 bg-white/50 rounded-2xl border border-dashed border-secondary-300">
                                    More inspiring stories coming soon!
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};
