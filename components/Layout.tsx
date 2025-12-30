import React, { ReactNode } from 'react';
import AnimatedBackground from './ui/AnimatedBackground';

interface LayoutProps {
    children: ReactNode;
}

import { ToastProvider } from './ui/Toast';

export const Layout: React.FC<LayoutProps> = ({ children }) => {
    return (
        <ToastProvider>
            <div className="relative min-h-screen font-sans text-gray-900 overflow-x-hidden selection:bg-primary-200 selection:text-primary-900">
                <AnimatedBackground />
                <div className="relative z-0 flex flex-col min-h-screen">
                    {children}
                </div>
            </div>
        </ToastProvider>
    );
};
