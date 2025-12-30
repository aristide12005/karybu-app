
import React, { useState } from 'react';
import { User, Property, VisitRequest, RequestStatus } from '../types';
import { CurrencyCode, formatPrice } from '../services/currencyService';
import {
    BookOpen,
    Calendar,
    CheckCircle,
    Clock,
    DollarSign,
    GraduationCap,
    Home,
    LayoutDashboard,
    LogOut,
    MapPin,
    Search,
    Star,
    UserPlus,
    Users,
    ArrowRight
} from 'lucide-react';
import GlassCard from './ui/GlassCard';
import { useToast } from './ui/Toast';
import { ConfirmationModal } from './ui/ConfirmationModal';

interface StudentDashboardProps {
    user: User;
    properties: Property[];
    requests: VisitRequest[];
    currency: CurrencyCode;
    onStatusUpdate: (id: string, status: RequestStatus) => void;
    onCancelRequest: (id: string) => void;
    onViewProperty: (property: Property) => void;
    onGoHome: () => void;
    onLogout: () => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
    user,
    properties,
    requests,
    currency,
    onStatusUpdate,
    onCancelRequest,
    onViewProperty,
    onGoHome,
    onLogout
}) => {
    const myRequests = requests.filter(r => r.tenantId === user.id);
    const [activeTab, setActiveTab] = useState('match');
    const { showToast } = useToast();
    const [confirmModal, setConfirmModal] = useState<{ isOpen: boolean; title: string; message: string; onConfirm: () => void }>({ isOpen: false, title: '', message: '', onConfirm: () => { } });

    const handleRoommateAction = (action: string) => {
        showToast("Roommate matching feature coming soon!", 'info');
    };

    const handleLogout = async () => {
        const { supabase } = await import('../lib/supabaseClient');
        const { error } = await supabase.auth.signOut();
        if (error) {
            showToast('Error logging out', 'error');
        }
        else {
            showToast('Logged out successfully', 'success');
            onLogout();
        }
    };

    // Mock "Student Plan" milestones
    const planSteps = [
        { id: 1, title: 'Set Budget', status: 'completed', icon: DollarSign },
        { id: 2, title: 'Find Roommates', status: 'in-progress', icon: Users },
        { id: 3, title: 'Book Visits', status: 'pending', icon: Calendar },
        { id: 4, title: 'Sign Lease', status: 'pending', icon: BookOpen },
    ];

    // Filter properties suitable for students (mock logic: mostly 'Apartment' or 'Studio' and cheap)
    const studentPicks = properties.filter(p =>
        (p.type === 'Apartment' || p.type === 'Studio') && p.price < 5000
    ).slice(0, 3);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                        <span className="bg-primary-100 p-2 rounded-xl text-primary-600">
                            <GraduationCap className="w-8 h-8" />
                        </span>
                        Student Portal
                    </h1>
                    <p className="text-gray-500 mt-1 ml-14">Manage your housing plan and find the perfect pad.</p>
                </div>

                <div className="flex gap-3">
                    <button onClick={onGoHome} className="text-primary-600 font-medium hover:text-primary-700 flex items-center gap-2">
                        Find More Homes <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors md:hidden"
                    >
                        <LogOut className="w-4 h-4" /> Logout
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Profile & Plan */}
                <div className="space-y-6 lg:col-span-1">
                    {/* Profile Card */}
                    <GlassCard className="p-6">
                        <div className="flex flex-col items-center text-center">
                            <div className="w-24 h-24 rounded-full border-4 border-white shadow-md overflow-hidden mb-4">
                                <img src={user.image} alt={user.name} className="w-full h-full object-cover" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">{user.name}</h2>
                            <p className="text-sm text-primary-600 font-medium bg-primary-50 px-3 py-1 rounded-full mt-2">Student Account</p>
                        </div>
                        <div className="mt-6 space-y-4">
                            <div className="flex justify-between items-center p-3 bg-white/50 rounded-lg">
                                <span className="text-sm text-gray-500">University</span>
                                <span className="font-semibold text-gray-900">Makerere Univ.</span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-white/50 rounded-lg">
                                <span className="text-sm text-gray-500">Year</span>
                                <span className="font-semibold text-gray-900">Year 3</span>
                            </div>
                        </div>
                    </GlassCard>

                    {/* My Housing Plan */}
                    <GlassCard className="p-6" intensity="high">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-bold text-gray-900">My Housing Plan</h3>
                            <span className="text-xs bg-green-100 text-green-700 font-bold px-2 py-1 rounded-full">On Track</span>
                        </div>
                        <div className="space-y-4 relative">
                            {/* Vertical Line */}
                            <div className="absolute left-6 top-4 bottom-4 w-0.5 bg-gray-200"></div>

                            {planSteps.map((step, idx) => (
                                <div key={step.id} className="relative flex items-center gap-4">
                                    <div className={`
                                        w-12 h-12 rounded-full flex items-center justify-center border-4 border-white shadow-sm z-10 transition-colors
                                        ${step.status === 'completed' ? 'bg-green-500 text-white' :
                                            step.status === 'in-progress' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-400'}
                                    `}>
                                        <step.icon className="w-5 h-5" />
                                    </div>
                                    <div className="flex-1">
                                        <p className={`font-semibold ${step.status === 'pending' ? 'text-gray-400' : 'text-gray-900'}`}>{step.title}</p>
                                        <p className="text-xs text-gray-500 capitalize">{step.status.replace('-', ' ')}</p>
                                    </div>
                                    {step.status === 'in-progress' && (
                                        <button className="text-xs bg-blue-50 text-blue-600 font-bold px-2 py-1 rounded-md">Continue</button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </GlassCard>
                </div>

                {/* Right Column: Active Stuff */}
                <div className="lg:col-span-2 space-y-6">

                    {/* Roommate Finder Teaser */}
                    <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg flex flex-col sm:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="bg-white/20 p-3 rounded-full">
                                <UserPlus className="w-8 h-8 text-white" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold">Need a Roommate?</h3>
                                <p className="text-indigo-100 text-sm">Find other students to share rent and save money.</p>
                            </div>
                        </div>
                        <button onClick={() => handleRoommateAction('find')} className="bg-white text-indigo-600 px-6 py-2 rounded-xl font-bold shadow-md hover:bg-gray-50 transition-colors whitespace-nowrap">
                            Find Roommates
                        </button>
                    </div>

                    {/* Active Requests */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                            <h3 className="font-bold text-gray-800">My Applications</h3>
                            <span className="text-gray-500 text-sm">{myRequests.length} Active</span>
                        </div>
                        {myRequests.length === 0 ? (
                            <div className="p-8 text-center text-gray-400">
                                <Search className="w-12 h-12 mx-auto mb-2 opacity-20" />
                                <p>No active applications.</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-100">
                                {myRequests.map(req => (
                                    <div key={req.id} className="p-4 flex items-center gap-4 hover:bg-gray-50 transition-colors">
                                        <img src={req.propertyImage} className="w-16 h-16 rounded-lg object-cover" alt="prop" />
                                        <div className="flex-1">
                                            <h4 className="font-bold text-gray-900">{req.propertyTitle}</h4>
                                            <p className="text-xs text-gray-500">{req.date}</p>
                                        </div>
                                        <div className="flex flex-col items-end gap-2">
                                            <span className={`px-2 py-1 rounded-md text-xs font-bold ${req.status === 'ACCEPTED' ? 'bg-green-100 text-green-700' :
                                                req.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                                                }`}>
                                                {req.status}
                                            </span>
                                            {req.status !== 'REJECTED' && (
                                                <button
                                                    onClick={() => setConfirmModal({
                                                        isOpen: true,
                                                        title: 'Cancel Visit Request',
                                                        message: 'Are you sure you want to cancel this visit request? This action cannot be undone.',
                                                        onConfirm: () => {
                                                            onCancelRequest(req.id);
                                                            setConfirmModal({ ...confirmModal, isOpen: false });
                                                        }
                                                    })}
                                                    className="text-xs text-red-500 hover:text-red-700 font-medium"
                                                >
                                                    Cancel
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Recommended Student Housing */}
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="font-bold text-gray-800 text-lg">Top Student Picks</h3>
                            <button onClick={onGoHome} className="text-primary-600 text-sm font-medium hover:underline">View All</button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {studentPicks.map(p => (
                                <button key={p.id} className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all cursor-pointer overflow-hidden group text-left" onClick={() => onViewProperty(p)}>
                                    <div className="h-32 bg-gray-200 relative">
                                        <img src={p.images[0]} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="prop" />
                                        <div className="absolute top-2 right-2 bg-white/90 px-2 py-1 rounded-full text-xs font-bold shadow-sm">
                                            {formatPrice(p.price, currency)}
                                        </div>
                                    </div>
                                    <div className="p-3">
                                        <h4 className="font-bold text-gray-900 text-sm truncate">{p.title}</h4>
                                        <div className="flex items-center gap-1 text-gray-500 text-xs mt-1">
                                            <MapPin className="w-3 h-3" />
                                            <span className="truncate">{p.city}</span>
                                        </div>
                                        <div className="mt-3 flex gap-2">
                                            <span className="bg-primary-50 text-primary-700 text-[10px] font-bold px-2 py-1 rounded-full">Student Friendly</span>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
            {/* Floating "Next Step" FAB for Mobile if needed? No, sticking to clean layout */}

            <ConfirmationModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                onConfirm={confirmModal.onConfirm}
                title={confirmModal.title}
                message={confirmModal.message}
            />
        </div>
    );
};
