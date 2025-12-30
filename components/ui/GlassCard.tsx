import React, { ReactNode } from 'react';

interface GlassCardProps {
    children: ReactNode;
    className?: string;
    intensity?: 'low' | 'medium' | 'high';
    hoverEffect?: boolean;
}

const GlassCard: React.FC<GlassCardProps> = ({
    children,
    className = '',
    intensity = 'medium',
    hoverEffect = false
}) => {
    const getIntensityClass = () => {
        switch (intensity) {
            case 'low': return 'bg-secondary-50/60 backdrop-blur-md border border-white/50 shadow-sm';
            case 'medium': return 'bg-secondary-50/80 backdrop-blur-xl border border-white/60 shadow-lg shadow-primary-900/5';
            case 'high': return 'bg-secondary-50/95 backdrop-blur-2xl border border-white/70 shadow-xl shadow-primary-900/10';
            default: return 'bg-secondary-50/70 backdrop-blur-md border-white/50';
        }
    };

    return (
        <div className={`
            relative 
            rounded-2xl 
            border 
            transition-all duration-300 ease-out
            ${getIntensityClass()}
            ${hoverEffect ? 'hover:scale-[1.02] hover:shadow-2xl hover:shadow-primary-900/10 hover:bg-white/80' : ''}
            ${className}
        `}>
            {children}
        </div>
    );
};

export default GlassCard;
