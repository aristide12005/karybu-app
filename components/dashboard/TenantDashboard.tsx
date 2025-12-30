import React, { useMemo } from 'react';
import { User, VisitRequest } from '../../types';
import { ArrowRight, Search, Clock, CheckCircle, XCircle, LogOut, Calendar } from 'lucide-react';

interface TenantDashboardProps {
    user: User;
    requests: VisitRequest[];
    onCancelRequest: (id: string) => void;
    onGoHome: () => void;
    onLogout: () => void;
}

export const TenantDashboard: React.FC<TenantDashboardProps> = ({
    user,
    requests,
    onCancelRequest,
    onGoHome,
    onLogout
}) => {

    const myRequests = requests.filter(r => r.tenantId === user.id);
    const activeVisitsCount = myRequests.filter(r => r.status === 'ACCEPTED').length;
    const completedVisitsCount = myRequests.filter(r => r.status === 'COMPLETED').length;

    const stats = [
        { label: 'Active Visits', value: activeVisitsCount, icon: Calendar, color: 'bg-emerald-50 text-emerald-600' },
        { label: 'History', value: completedVisitsCount, icon: CheckCircle, color: 'bg-purple-50 text-purple-600' }
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
            <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 font-serif">My Account</h1>
                    <p className="text-gray-500 mt-1">Manage your home search and visits.</p>
                </div>
                <div className="flex gap-4">
                    <button
                        onClick={onLogout}
                        className="hidden md:flex text-red-600 font-medium hover:bg-red-50 px-4 py-2 rounded-lg transition-colors items-center gap-2"
                    >
                        <LogOut className="w-4 h-4" /> Logout
                    </button>
                    <button onClick={onGoHome} className="bg-primary-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-primary-700 shadow-lg shadow-primary-500/20 flex items-center gap-2 self-start md:self-auto transition-all">
                        Find More Homes <ArrowRight className="w-4 h-4" />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* LEFT COLUMN - INFO Sidebar */}
                <div className="lg:col-span-1">
                    <div className="bg-white border border-gray-100 rounded-3xl p-8 h-full flex flex-col relative overflow-hidden shadow-sm">
                        {/* Decorative Background */}
                        <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-emerald-100 to-transparent rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 opacity-60"></div>

                        <div className="relative z-10 flex flex-col items-center text-center mb-8">
                            <div className="w-24 h-24 rounded-full border-4 border-white shadow-xl overflow-hidden mb-4 ring-2 ring-emerald-50">
                                <img src={user.image} alt={user.name} className="w-full h-full object-cover" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900">{user.name}</h2>
                            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full mt-2 inline-block border border-emerald-100">Tenant Account</p>
                        </div>

                        <div className="space-y-4 flex-1">
                            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Email</p>
                                <p className="font-semibold text-gray-900 break-all">{user.email || 'No email linked'}</p>
                            </div>
                            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Mobile</p>
                                <p className="font-semibold text-gray-900">{user.phone || 'N/A'}</p>
                            </div>
                            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Location preference</p>
                                <p className="font-semibold text-gray-900">{user.location || 'Not set'}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN - Stats & Search */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Stats Row */}
                    <div className="grid grid-cols-2 gap-6">
                        {stats.map((stat, index) => (
                            <div key={index} className="bg-white p-6 rounded-3xl shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100 flex items-center gap-5">
                                <div className={`${stat.color} p-4 rounded-2xl`}>
                                    <stat.icon className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 font-medium mb-1">{stat.label}</p>
                                    <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Request List */}
                    <div className="bg-white rounded-3xl shadow-[0_2px_15px_rgba(0,0,0,0.03)] border border-gray-100 overflow-hidden">
                        <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center">
                            <h2 className="text-xl font-bold text-gray-900">Your Visits Journey</h2>
                        </div>

                        {myRequests.length === 0 ? (
                            <div className="p-16 text-center">
                                <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <Search className="w-8 h-8 text-gray-400" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">No requests yet</h3>
                                <p className="text-gray-500 mb-8 max-w-md mx-auto">You haven't requested any visits yet. Search for your dream home and schedule a viewing!</p>
                                <button onClick={onGoHome} className="bg-primary-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-primary-700 transition-colors shadow-lg shadow-primary-500/30">
                                    Browse Properties
                                </button>
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-50">
                                {myRequests.map(req => (
                                    <div key={req.id} className="p-6 md:p-8 flex flex-col md:flex-row items-center gap-6 hover:bg-gray-50/50 transition-colors group">
                                        <div className="relative w-full md:w-32 h-48 md:h-24 rounded-2xl overflow-hidden shrink-0 shadow-sm">
                                            <img src={req.propertyImage} alt={req.propertyTitle} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                            <div className="absolute inset-0 bg-black/5 block md:hidden"></div>
                                        </div>

                                        <div className="flex-grow text-center md:text-left w-full">
                                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
                                                <h3 className="text-lg font-bold text-gray-900 group-hover:text-primary-600 transition-colors">{req.propertyTitle}</h3>
                                                <span className="text-xs font-medium text-gray-400">{req.date}</span>
                                            </div>

                                            <div className="flex items-center justify-center md:justify-start gap-3 mb-4 md:mb-0">
                                                {req.status === 'PENDING' && <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-yellow-50 text-yellow-700 border border-yellow-100"><Clock className="w-3.5 h-3.5" /> Pending Approval</span>}
                                                {req.status === 'ACCEPTED' && <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-100"><CheckCircle className="w-3.5 h-3.5" /> Visit Approved</span>}
                                                {req.status === 'REJECTED' && <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-100"><XCircle className="w-3.5 h-3.5" /> Declined</span>}
                                            </div>
                                        </div>

                                        <div className="flex gap-3 w-full md:w-auto">
                                            {req.status === 'PENDING' && (
                                                <button onClick={() => onCancelRequest(req.id)} className="flex-1 md:flex-none px-5 py-2.5 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 font-bold text-sm transition-colors">
                                                    Cancel Request
                                                </button>
                                            )}
                                            {req.status === 'ACCEPTED' && (
                                                <button onClick={() => onCancelRequest(req.id)} className="flex-1 md:flex-none px-5 py-2.5 bg-primary-600 text-white rounded-xl hover:bg-primary-700 font-bold text-sm transition-colors shadow-lg shadow-primary-500/20">
                                                    Mark Done
                                                </button>
                                            )}
                                            {req.status === 'REJECTED' && (
                                                <button onClick={() => onCancelRequest(req.id)} className="flex-1 md:flex-none px-5 py-2.5 border border-red-100 text-red-600 rounded-xl hover:bg-red-50 font-bold text-sm transition-colors">
                                                    Dismiss
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Mobile Only Logout */}
                <div className="mt-4 md:hidden w-full">
                    <button
                        onClick={onLogout}
                        className="w-full bg-white text-red-600 border border-red-100 px-5 py-4 rounded-2xl font-bold hover:bg-red-50 transition-all flex items-center justify-center gap-2 shadow-sm"
                    >
                        <LogOut className="w-5 h-5" /> Logout
                    </button>
                </div>
            </div>
        </div>
    );
};
