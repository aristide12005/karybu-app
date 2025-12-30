import React from 'react';
import { Star, Quote, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import GlassCard from './ui/GlassCard';

const TESTIMONIALS = [
    {
        id: 1,
        name: "Sarah M.",
        role: "Tenant",
        location: "Kigali, Rwanda",
        image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150&h=150",
        quote: "NextPad made finding my dream apartment so easy! The virtual tours saved me so much time.",
        rating: 5
    },
    {
        id: 2,
        name: "James K.",
        role: "Landlord",
        location: "Nairobi, Kenya",
        image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150&h=150",
        quote: "Managing my properties has never been smoother. The dashboard gives me all the insights I need.",
        rating: 5
    },
    {
        id: 3,
        name: "Grace L.",
        role: "Tenant",
        location: "Kampala, Uganda",
        image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150&h=150",
        quote: "I love the secure payment system. It gave me peace of mind when booking my first home.",
        rating: 4
    }
];

export const HappyUsers = () => {
    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 animate-fade-in">
            <div className="text-center mb-16">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-100/50 text-primary-700 text-xs font-bold uppercase tracking-wider mb-4">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    Community Stories
                </div>
                <h1 className="text-4xl md:text-5xl font-serif font-bold text-secondary-900 mb-6 tracking-tight">
                    Trusted by Thousands
                </h1>
                <p className="text-xl text-secondary-500 max-w-2xl mx-auto leading-relaxed">
                    Hear from the community of tenants and landlords who have found their perfect match on NextPad.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
                {TESTIMONIALS.map((testimonial, index) => (
                    <motion.div
                        key={testimonial.id}
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.15 }}
                    >
                        <GlassCard className="h-full p-8 flex flex-col items-center text-center group hover:-translate-y-2 transition-transform duration-500" intensity="low" hoverEffect>
                            <div className="relative mb-6">
                                <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-lg ring-2 ring-primary-100">
                                    <img src={testimonial.image} alt={testimonial.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                </div>
                                <div className="absolute -bottom-2 -right-2 bg-gradient-to-r from-primary-600 to-primary-500 text-white p-2 rounded-full shadow-md">
                                    <Quote className="w-4 h-4 fill-current" />
                                </div>
                            </div>

                            <div className="flex gap-1 mb-6">
                                {[...Array(5)].map((_, i) => (
                                    <Star key={i} className={`w-4 h-4 ${i < testimonial.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} />
                                ))}
                            </div>

                            <p className="text-secondary-600 italic mb-8 text-lg leading-relaxed font-serif">
                                "{testimonial.quote}"
                            </p>

                            <div className="mt-auto">
                                <h3 className="font-bold text-secondary-900 text-lg">{testimonial.name}</h3>
                                <div className="flex items-center justify-center gap-2 text-sm text-secondary-500 mt-1 font-medium">
                                    <span className="text-primary-600">{testimonial.role}</span>
                                    <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {testimonial.location}</span>
                                </div>
                            </div>
                        </GlassCard>
                    </motion.div>
                ))}
            </div>

            {/* CTA Section */}
            <div className="relative rounded-[2.5rem] overflow-hidden shadow-2xl group">
                {/* Premium Gradient Background */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary-900 to-primary-800 transition-all duration-700 group-hover:scale-105"></div>

                {/* Decorative Overlay */}
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:20px_20px]"></div>

                <div className="relative z-10 px-8 py-20 text-center">
                    <h2 className="text-3xl md:text-5xl font-serif font-bold mb-6 text-white tracking-tight">
                        Join 10,000+ Happy Users
                    </h2>
                    <p className="text-primary-100 mb-10 max-w-xl mx-auto text-lg">
                        Whether you're looking for a home or managing properties, start your journey today with the #1 platform in Africa.
                    </p>
                    <button className="bg-white text-primary-900 px-10 py-4 rounded-full font-bold text-lg hover:bg-gray-50 transition-all transform hover:scale-105 shadow-xl shadow-black/20">
                        Get Started
                    </button>
                </div>
            </div>
        </div>
    );
};
