import React, { useState, useMemo } from 'react';
import { User, Property, VisitRequest, RequestStatus } from '../../types';
import { Building, Clock, PieChart, LogOut, Plus, MapPin, Edit2, Users, Search, TrendingUp, DollarSign, CheckCircle } from 'lucide-react';
import { AnalyticsCharts } from './AnalyticsCharts';
import { ConfirmationModal } from '../ui/ConfirmationModal';
import { supabase } from '../../lib/supabaseClient';
import { useToast } from '../ui/Toast';

interface LandlordDashboardProps {
    user: User;
    properties: Property[];
    requests: VisitRequest[];
    onStatusUpdate: (id: string, status: RequestStatus) => void;
    onAddProperty: () => void;
    onEditProperty: (property: Property) => void;
    onViewProperty: (property: Property) => void;
    onLogout: () => void;
}

export const LandlordDashboard: React.FC<LandlordDashboardProps> = ({
    user,
    properties,
    requests,
    onStatusUpdate,
    onAddProperty,
    onEditProperty,
    onViewProperty,
    onLogout
}) => {
    const { showToast } = useToast();
    const [confirmModal, setConfirmModal] = useState<{ isOpen: boolean; title: string; message: string; onConfirm: () => void }>({
        isOpen: false, title: '', message: '', onConfirm: () => { }
    });

    // Filter Logic
    const myProperties = properties.filter(p => p.ownerId === user.id);
    const incomingRequests = requests.filter(r => r.landlordId === user.id);
    const pendingRequestsCount = incomingRequests.filter(r => r.status === 'PENDING').length;
    const activeTenants = myProperties.reduce((acc, p) => acc + (p.availabilityDate === 'Occupied' ? 1 : 0), 0);

    // Calculate total potential monthly revenue
    const totalPotentialRevenue = myProperties.reduce((sum, p) => sum + p.price, 0);

    const stats = [
        { label: 'Properties', value: myProperties.length, icon: Building, color: 'bg-indigo-50 text-indigo-600', sub: 'Listed Homes' },
        { label: 'Pending', value: pendingRequestsCount, icon: Clock, color: 'bg-amber-50 text-amber-600', sub: 'Action Required' },
        { label: 'Est. Revenue', value: `$${totalPotentialRevenue.toLocaleString()}`, icon: DollarSign, color: 'bg-emerald-50 text-emerald-600', sub: 'Monthly Potential' }
    ];

    const confirmAction = (title: string, message: string, action: () => void) => {
        setConfirmModal({ isOpen: true, title, message, onConfirm: action });
    };

    const handleConfirmMoveIn = (req: VisitRequest) => {
        confirmAction(
            'Confirm Move-in',
            `Confirm that ${req.tenantName} has moved in? This will verify the tenancy and update the property status.`,
            async () => {
                const { error } = await supabase.from('tenancies').insert({
                    property_id: req.propertyId,
                    tenant_id: req.tenantId,
                    landlord_id: user.id
                });
                if (error) {
                    showToast('Error confirming move-in: ' + error.message, 'error');
                } else {
                    onStatusUpdate(req.id, 'COMPLETED');
                    showToast('Move-in confirmed and tenancy verified!', 'success');
                }
            }
        );
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between md:items-end gap-6 mb-10">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 font-serif">Landlord Portal</h1>
                    <p className="text-gray-500 mt-1">Manage your portfolio and tenant relationships.</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                    <button
                        onClick={onLogout}
                        className="hidden md:flex justify-center bg-white text-gray-700 border border-gray-200 px-5 py-3 rounded-xl font-semibold hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition-all items-center gap-2"
                    >
                        <LogOut className="w-4 h-4" /> Logout
                    </button>
                    <button
                        onClick={onAddProperty}
                        className="justify-center bg-gray-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-gray-800 transition-all flex items-center gap-2 shadow-lg shadow-gray-200 w-full md:w-auto"
                    >
                        <Plus className="w-5 h-5" /> Add New Listing
                    </button>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                {stats.map((stat, index) => (
                    <div key={index} className="bg-white p-6 rounded-3xl shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100 flex items-center gap-5 hover:shadow-md transition-shadow">
                        <div className={`${stat.color} p-4 rounded-2xl`}>
                            <stat.icon className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 font-medium mb-0.5">{stat.label}</p>
                            <div className="flex items-baseline gap-2">
                                <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                                <span className="text-xs text-gray-400 font-medium">{stat.sub}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Analytics Section */}
            <div className="mb-10 bg-white rounded-3xl border border-gray-100 shadow-[0_2px_15px_rgba(0,0,0,0.02)] overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/30">
                    <h3 className="font-bold text-gray-900 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-emerald-600" /> Performance Insights
                    </h3>
                </div>
                <div className="p-2">
                    <AnalyticsCharts properties={properties} requests={requests} />
                </div>
            </div>

            {/* Main Content: Split View */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 min-h-[500px]">

                {/* 1. Property Portfolio */}
                <div className="bg-white rounded-3xl shadow-sm border border-gray-200 flex flex-col overflow-hidden h-[600px]">
                    <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2">
                            <Building className="w-4 h-4" /> Properties
                        </h3>
                        <div className="flex gap-2">
                            <button className="text-xs font-bold text-gray-500 hover:text-gray-900 bg-white border border-gray-200 px-3 py-1.5 rounded-lg transition-colors">
                                View Map
                            </button>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                        {myProperties.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-center p-8">
                                <div className="bg-gray-50 p-4 rounded-full mb-4">
                                    <Building className="w-8 h-8 text-gray-300" />
                                </div>
                                <h4 className="text-lg font-bold text-gray-900">No properties listed</h4>
                                <p className="text-gray-500 mb-6 text-sm">Add your first property to start receiving inquiries.</p>
                                <button onClick={onAddProperty} className="text-primary-600 font-bold text-sm hover:underline">Create Listing</button>
                            </div>
                        ) : (
                            myProperties.map(p => (
                                <div
                                    key={p.id}
                                    className="group flex gap-4 p-3 rounded-2xl border border-gray-100 hover:border-primary-100 hover:bg-primary-50/30 transition-all cursor-pointer"
                                    onClick={() => onViewProperty(p)}
                                >
                                    <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 shadow-sm relative">
                                        <img src={p.images[0]} className="w-full h-full object-cover" />
                                        {p.isVerified && <div className="absolute top-1 left-1 w-2 h-2 bg-emerald-500 rounded-full ring-2 ring-white"></div>}
                                    </div>
                                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                                        <div className="flex justify-between items-start mb-1">
                                            <h4 className="font-bold text-gray-900 truncate pr-2 group-hover:text-primary-700 transition-colors">{p.title}</h4>
                                            <span className="shrink-0 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">${p.price}</span>
                                        </div>
                                        <p className="text-xs text-gray-500 truncate mb-3">{p.address}</p>

                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <div className="h-1.5 w-24 bg-gray-100 rounded-full overflow-hidden">
                                                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: '100%' }}></div>
                                                </div>
                                                <span className="text-[10px] font-bold text-gray-400 uppercase">Active</span>
                                            </div>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); onEditProperty(p); }}
                                                className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-white rounded-lg transition-all shadow-sm border border-transparent hover:border-gray-100"
                                            >
                                                <Edit2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* 2. Tenant Management */}
                <div className="bg-white rounded-3xl shadow-sm border border-gray-200 flex flex-col overflow-hidden h-[600px]">
                    <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2">
                            <Users className="w-4 h-4" /> Requests & Tenants
                        </h3>
                        <span className="text-xs font-bold text-gray-500 bg-white border border-gray-200 px-2.5 py-1 rounded-md shadow-sm">
                            {activeTenants} Active
                        </span>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4">
                        {incomingRequests.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-center p-8">
                                <Search className="w-12 h-12 text-gray-200 mb-4" />
                                <h4 className="text-lg font-bold text-gray-900">No requests yet</h4>
                                <p className="text-gray-500 text-sm">Tenant inquiries will appear here.</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {incomingRequests.map(req => (
                                    <div key={req.id} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-[0_4px_20px_rgba(0,0,0,0.05)] transition-all">
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-100 to-primary-50 text-indigo-600 flex items-center justify-center font-bold text-lg border border-white shadow-sm">
                                                    {req.tenantName.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-900">{req.tenantName}</p>
                                                    <p className="text-xs text-gray-500 font-medium">{req.propertyTitle}</p>
                                                </div>
                                            </div>
                                            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wide ${req.status === 'PENDING' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                                                req.status === 'ACCEPTED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                                                    req.status === 'REJECTED' ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-gray-100 text-gray-700'
                                                }`}>
                                                {req.status === 'COMPLETED' ? 'Moved In' : req.status}
                                            </span>
                                        </div>

                                        {req.status === 'PENDING' && (
                                            <div className="flex gap-3">
                                                <button onClick={() => onStatusUpdate(req.id, 'ACCEPTED')} className="flex-1 py-2.5 bg-gray-900 text-white text-xs font-bold rounded-xl hover:bg-gray-800 transition-colors shadow-lg shadow-gray-200">
                                                    Accept Request
                                                </button>
                                                <button onClick={() => onStatusUpdate(req.id, 'REJECTED')} className="flex-1 py-2.5 bg-white border border-gray-200 text-gray-700 text-xs font-bold rounded-xl hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition-colors">
                                                    Decline
                                                </button>
                                            </div>
                                        )}

                                        {req.status === 'ACCEPTED' && (
                                            <div className="pt-2">
                                                <button
                                                    onClick={() => handleConfirmMoveIn(req)}
                                                    className="w-full py-2.5 bg-emerald-600 text-white text-xs font-bold rounded-xl hover:bg-emerald-700 shadow-lg shadow-emerald-200 transition-all flex items-center justify-center gap-2"
                                                >
                                                    <CheckCircle className="w-3.5 h-3.5" /> Confirm Move-in
                                                </button>
                                            </div>
                                        )}

                                        {req.status === 'COMPLETED' && (
                                            <div className="pt-2 flex gap-2">
                                                <button className="flex-1 py-2 bg-gray-50 text-gray-600 text-xs font-bold rounded-lg hover:bg-gray-100 transition-colors">
                                                    View Lease
                                                </button>
                                                <button className="flex-1 py-2 bg-gray-50 text-gray-600 text-xs font-bold rounded-lg hover:bg-gray-100 transition-colors">
                                                    Message
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Mobile Only Logout */}
                <div className="mt-8 md:hidden">
                    <button
                        onClick={onLogout}
                        className="w-full bg-white text-red-600 border border-red-100 px-5 py-3 rounded-xl font-semibold hover:bg-red-50 transition-all flex items-center justify-center gap-2"
                    >
                        <LogOut className="w-5 h-5" /> Logout
                    </button>
                </div>

            </div>

            {/* Confirmation Modal */}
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


