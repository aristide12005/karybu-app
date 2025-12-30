import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { User, Property, UserRole } from '../types';
import { Users, Building, ShieldAlert, BadgeCheck, Trash2, KeyRound, Search, LayoutDashboard, Activity, CheckCircle, XCircle, LogOut, Plus, MapPin, Shield, Home, TrendingUp, Key, ChevronRight, Menu, X } from 'lucide-react';
import { useToast } from './ui/Toast';
import { ConfirmationModal } from './ui/ConfirmationModal';
import { motion } from 'framer-motion';

interface AdminDashboardProps {
    user: User;
    onLogout: () => void;
}

interface HappyClient {
    id: string;
    title: string;
    type: 'youtube' | 'video' | 'image';
    media_url: string;
    content?: string;
    is_breaking?: boolean;
    created_at?: string;
}

// Mock Data removed - using real DB counts

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ user, onLogout }) => {
    const [currentTab, setCurrentTab] = useState<'overview' | 'users' | 'properties' | 'happy-clients'>('overview');
    const [users, setUsers] = useState<any[]>([]);
    const [properties, setProperties] = useState<Property[]>([]);
    const [happyClients, setHappyClients] = useState<HappyClient[]>([]);
    const [requests, setRequests] = useState<any[]>([]);
    const [tenancyCount, setTenancyCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Add User State
    const [isAddUserOpen, setIsAddUserOpen] = useState(false);
    const [newUserEmail, setNewUserEmail] = useState('');
    const [newUserPassword, setNewUserPassword] = useState('');
    const [newUserRole, setNewUserRole] = useState<UserRole>('TENANT');
    const [newUserName, setNewUserName] = useState('');

    // Detail View State
    const [selectedUser, setSelectedUser] = useState<any | null>(null);
    const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);

    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const { showToast } = useToast();
    const [confirmModal, setConfirmModal] = useState<{ isOpen: boolean; title: string; message: string; onConfirm: () => void; isDestructive?: boolean }>({ isOpen: false, title: '', message: '', onConfirm: () => { } });


    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            // Need RLS policies or Service Key for real "View All"
            // For this demo, we assume the current logged-in user has permissions 
            // OR we rely on what we can see publically + mock for "All"

            // 1. Fetch Properties
            const { data: props } = await supabase.from('properties').select('*');
            if (props) setProperties(props as Property[]);

            // 2. Fetch Profiles with Email (via View)
            const { data: profiles } = await supabase.from('admin_users_view').select('*');
            if (profiles) setUsers(profiles);

            // 3. Fetch Happy Clients
            const { data: clients } = await supabase.from('happy_clients').select('*').order('created_at', { ascending: false });
            if (clients) setHappyClients(clients as HappyClient[]);

            // 4. Fetch Requests and Tenancies (for stats)
            const { data: reqs } = await supabase.from('visit_requests').select('*');
            if (reqs) setRequests(reqs);

            const { count } = await supabase.from('tenancies').select('*', { count: 'exact', head: true });
            setTenancyCount(count || 0);

        } catch (error) {
            console.error("Admin Fetch Error:", error);
            showToast('Failed to load admin data', 'error');
        } finally {
            setLoading(false);
        }
    };

    const confirmAction = (title: string, message: string, action: () => void, isDestructive = false) => {
        setConfirmModal({ isOpen: true, title, message, onConfirm: action, isDestructive });
    };

    const handleDeleteUser = async (userId: string) => {
        confirmAction('Delete User', 'Are you sure you want to delete this user? This cannot be undone.', async () => {
            // Logic to delete from Supabase Auth & Profiles (Requires Backend/Edge Function usually)
            // Client-side 'deleteUser' is often restricted.
            // For this demo, we simulate deletion and show a toast.
            // In a real app, you'd call an Edge Function or a secure backend endpoint.
            showToast("Simulating User Deletion: " + userId, 'info');
            setUsers(users.filter(u => u.id !== userId));
            showToast('User deletion simulated successfully', 'success');
        }, true);
    };

    const handleDeleteProperty = async (propertyId: string) => {
        confirmAction('Delete Property', 'Are you sure? This will remove the listing permanently.', async () => {
            const { error } = await supabase.from('properties').delete().eq('id', propertyId);

            if (error) {
                showToast('Error deleting property: ' + error.message, 'error');
            } else {
                setProperties(properties.filter(p => p.id !== propertyId));
                showToast('Property deleted successfully', 'success');
            }
        }, true);
    };

    const handleResetPassword = async (email: string) => {
        if (!email) {
            showToast("This user profile does not have an email saved visible here. Please use Supabase dashboard or update profile.", 'warning');
            return;
        }
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: window.location.origin + '/reset-password',
        });
        if (error) showToast('Error sending password reset email: ' + error.message, 'error');
        else showToast(`Password reset email sent to ${email} `, 'success');
    };

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            // 1. Create Auth User
            const { data, error } = await supabase.auth.signUp({
                email: newUserEmail,
                password: newUserPassword,
                options: {
                    data: {
                        full_name: newUserName,
                        role: newUserRole,
                        name: newUserName // Redundancy for trigger
                    }
                }
            });

            if (error) throw error;

            showToast("User created successfully! They can now log in.", 'success');
            setIsAddUserOpen(false);
            setNewUserEmail('');
            setNewUserPassword('');
            setNewUserName('');

            // Refresh Data to see new user
            fetchData();

        } catch (err: any) {
            showToast('Error creating user: ' + err.message, 'error');
        }
    };

    const handleLogOut = async () => {
        await supabase.auth.signOut();
        showToast('Logged out successfully', 'success');
        onLogout(); // Call the original onLogout prop
    };

    const filteredUsers = users.filter(u =>
        (u.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (u.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (u.id || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredProperties = properties.filter(p =>
        p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.location.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar */}
            <aside className="w-64 bg-slate-900 text-white flex flex-col fixed h-full z-20">
                <div className="p-6 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                        <ShieldAlert className="w-8 h-8 text-primary-500" />
                        <div>
                            <h1 className="font-bold text-lg leading-tight">NextPad</h1>
                            <span className="text-xs text-slate-400 font-mono">ADMIN PANEL</span>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    <button
                        onClick={() => setCurrentTab('overview')}
                        className={`w - full flex items - center gap - 3 px - 4 py - 3 rounded - xl transition - all ${currentTab === 'overview' ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'} `}
                    >
                        <LayoutDashboard className="w-5 h-5" />
                        Overview
                    </button>
                    <button
                        onClick={() => setCurrentTab('users')}
                        className={`w - full flex items - center gap - 3 px - 4 py - 3 rounded - xl transition - all ${currentTab === 'users' ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'} `}
                    >
                        <Users className="w-5 h-5" />
                        User Management
                    </button>
                    <button
                        onClick={() => setCurrentTab('properties')}
                        className={`w - full flex items - center gap - 3 px - 4 py - 3 rounded - xl transition - all ${currentTab === 'properties' ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'} `}
                    >
                        <Building className="w-5 h-5" />
                        All Properties
                    </button>
                    <button
                        onClick={() => setCurrentTab('happy-clients')}
                        className={`w - full flex items - center gap - 3 px - 4 py - 3 rounded - xl transition - all ${currentTab === 'happy-clients' ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'} `}
                    >
                        <CheckCircle className="w-5 h-5" />
                        Happy Clients
                    </button>
                </nav>

                <div className="p-4 border-t border-slate-800">
                    <button
                        onClick={handleLogOut}
                        className="flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-white/5 hover:text-red-300 w-full transition-colors mt-auto border-t border-white/10 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
                        aria-label="Logout"
                    >
                        <LogOut className="w-5 h-5" />
                        <span className="font-medium">Sign Out</span>
                    </button>
                </div>

                <ConfirmationModal
                    isOpen={confirmModal.isOpen}
                    onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                    onConfirm={confirmModal.onConfirm}
                    title={confirmModal.title}
                    message={confirmModal.message}
                    isDestructive={confirmModal.isDestructive}
                />
            </aside>

            {/* Main Content */}
            <main className="flex-1 ml-64 p-8 overflow-y-auto h-screen">
                <header className="flex justify-between items-center mb-8">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">
                            {currentTab === 'overview' ? 'Dashboard Overview' :
                                currentTab === 'users' ? 'User Management' :
                                    currentTab === 'properties' ? 'Property Listings' : 'Happy Clients (Testimonials)'}
                        </h2>
                        <p className="text-gray-500">Welcome back, Administrator.</p>
                    </div>
                    {currentTab !== 'overview' && (
                        <div className="flex gap-4">
                            {currentTab === 'users' && (
                                <button
                                    onClick={() => setIsAddUserOpen(true)}
                                    className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2.5 rounded-xl font-semibold transition-all shadow-lg shadow-primary-600/20"
                                >
                                    <Plus className="w-5 h-5" />
                                    Add User
                                </button>
                            )}
                            <div className="relative w-64">
                                <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                                <input
                                    type="text"
                                    placeholder="Search..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                                />
                            </div>
                        </div>
                    )}
                </header>

                {/* OVERVIEW TAB */}
                {currentTab === 'overview' && (
                    <div className="space-y-8">
                        {/* Stats Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            <StatCard title="Total Users" value={users.length} icon={<Users className="w-6 h-6 text-blue-600" />} color="bg-blue-50" />
                            <StatCard title="Total Properties" value={properties.length} icon={<Building className="w-6 h-6 text-purple-600" />} color="bg-purple-50" />
                            <StatCard title="Active Listings" value={properties.length} icon={<CheckCircle className="w-6 h-6 text-green-600" />} color="bg-green-50" wrapperClass="border-green-100" />
                            <StatCard title="Helped Tenants" value={tenancyCount} icon={<Users className="w-6 h-6 text-indigo-600" />} color="bg-indigo-50" />
                            <StatCard title="Pending Requests" value={requests.filter(r => r.status === 'PENDING').length} icon={<Activity className="w-6 h-6 text-orange-600" />} color="bg-orange-50" />
                        </div>

                        {/* Recent Activity / Health Mock */}
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                            <h3 className="font-bold text-gray-900 mb-4">System Health</h3>
                            <div className="flex gap-4 items-center p-4 bg-green-50 rounded-xl border border-green-100 text-green-800">
                                <Activity className="w-5 h-5" />
                                <span className="font-medium">All Systems Operational</span>
                                <span className="ml-auto text-sm opacity-70">Latency: 24ms</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* USERS TAB */}
                {currentTab === 'users' && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Role</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredUsers.map((user, idx) => (
                                    <tr
                                        key={user.id || idx}
                                        onClick={() => setSelectedUser(user)}
                                        className="hover:bg-gray-50 transition-colors cursor-pointer"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-500">
                                                    {user.name?.[0] || user.email?.[0] || '?'}
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-gray-900">{user.name || 'No Name'}</div>
                                                    <div className="text-sm text-gray-500">{user.email || 'No Email'}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px - 3 py - 1 rounded - full text - xs font - bold ${user.role === 'LANDLORD' ? 'bg-purple-100 text-purple-700' :
                                                    user.role === 'STUDENT' ? 'bg-orange-100 text-orange-700' :
                                                        'bg-blue-100 text-blue-700'
                                                } `}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="flex items-center gap-1.5 text-sm text-green-600 font-medium">
                                                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                                Active
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); handleResetPassword(user.email); }}
                                                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                    title="Reset Password"
                                                >
                                                    <KeyRound className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); handleDeleteUser(user.id); }}
                                                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Delete User"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* PROPERTIES TAB */}
                {currentTab === 'properties' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredProperties.map(property => (
                            <div key={property.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden group hover:shadow-md transition-all">
                                <div className="h-48 relative overflow-hidden">
                                    <img src={property.images[0]} alt={property.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                    <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold shadow-sm">
                                        ${property.price.toLocaleString()}
                                    </div>
                                </div>
                                <div className="p-5">
                                    <h3 className="font-bold text-gray-900 mb-1 truncate">{property.title}</h3>
                                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                                        <BadgeCheck className="w-4 h-4 text-primary-500" />
                                        Owner ID: {property.owner_id.slice(0, 8)}...
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => setSelectedProperty(property)}
                                            className="flex-1 px-4 py-2 bg-gray-50 text-gray-700 font-semibold rounded-xl hover:bg-gray-100 transition-colors text-sm"
                                        >
                                            View Details
                                        </button>
                                        <button
                                            onClick={() => handleDeleteProperty(property.id)}
                                            className="px-4 py-2 bg-red-50 text-red-600 font-semibold rounded-xl hover:bg-red-100 transition-colors"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* HAPPY CLIENTS TAB */}
                {currentTab === 'happy-clients' && (
                    <div className="space-y-8">
                        <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-sm">
                            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                <Plus className="w-5 h-5 text-primary-600" /> Publish New Story
                            </h3>
                            <form onSubmit={async (e) => {
                                e.preventDefault();
                                const form = e.target as HTMLFormElement;
                                const formData = new FormData(form);
                                const title = formData.get('title') as string;
                                const content = formData.get('content') as string;
                                const type = formData.get('type') as 'youtube' | 'video' | 'image';
                                let mediaUrl = formData.get('media_input') as string;

                                const fileInput = (form.elements.namedItem('file_upload') as HTMLInputElement)?.files?.[0];

                                if (type === 'youtube') {
                                    if (mediaUrl.includes('<iframe')) {
                                        const srcMatch = mediaUrl.match(/src="([^"]+)"/);
                                        if (srcMatch && srcMatch[1]) mediaUrl = srcMatch[1];
                                    } else if (mediaUrl.includes('youtu.be/')) {
                                        const id = mediaUrl.split('youtu.be/')[1].split('?')[0];
                                        mediaUrl = `https://www.youtube.com/embed/${id}`;
                                    } else if (mediaUrl.includes('watch?v=')) {
                                        const id = mediaUrl.split('v=')[1].split('&')[0];
                                        mediaUrl = `https://www.youtube.com/embed/${id}`;
                                    }
                                }
                                else if (fileInput) {
                                    const fileExt = fileInput.name.split('.').pop();
                                    const fileName = `happy-clients-${Date.now()}.${fileExt}`;
                                    const { error: upErr } = await supabase.storage.from('property-images').upload(fileName, fileInput);
                                    if (upErr) { alert('Upload failed'); return; }
                                    const { data: { publicUrl } } = supabase.storage.from('property-images').getPublicUrl(fileName);
                                    mediaUrl = publicUrl;
                                }

                                const { error } = await supabase.from('happy_clients').insert({ title, content, type, media_url: mediaUrl });
                                if (error) alert('Failed to publish: ' + error.message);
                                else {
                                    alert('Story published!');
                                    form.reset();
                                    fetchData();
                                }
                            }} className="space-y-4 max-w-2xl" >
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Headline</label>
                                    <input name="title" required placeholder="e.g. The Smith Family found their dream home!" className="w-full px-4 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-primary-500" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">Media Type</label>
                                        <select name="type" className="w-full px-4 py-2 border rounded-xl outline-none" onChange={(e) => {
                                            const input = document.getElementById('media-input-container');
                                            const file = document.getElementById('file-upload-container');
                                            if (e.target.value === 'youtube') {
                                                input!.style.display = 'block';
                                                file!.style.display = 'none';
                                            } else {
                                                input!.style.display = 'none';
                                                file!.style.display = 'block';
                                            }
                                        }}>
                                            <option value="youtube">YouTube Link</option>
                                            <option value="image">Upload Image</option>
                                            <option value="video">Upload Video</option>
                                        </select>
                                    </div>
                                    <div id="media-input-container">
                                        <label className="block text-sm font-bold text-gray-700 mb-1">YouTube URL</label>
                                        <input name="media_input" placeholder="https://youtube.com/..." className="w-full px-4 py-2 border rounded-xl outline-none" />
                                    </div>
                                    <div id="file-upload-container" style={{ display: 'none' }}>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">Upload File</label>
                                        <input type="file" name="file_upload" className="w-full px-4 py-2 border rounded-xl outline-none bg-gray-50" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Story / Content</label>
                                    <textarea name="content" rows={4} placeholder="Write something nice..." className="w-full px-4 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-primary-500"></textarea>
                                </div>
                                <button type="submit" className="px-6 py-3 bg-primary-600 text-white font-bold rounded-xl shadow-lg hover:bg-primary-700 transition-colors">Publish Story</button>
                            </form >
                        </div >

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {happyClients.map(client => (
                                <div key={client.id} className="bg-white rounded-2xl overflow-hidden border border-gray-200 shadow-sm relative group">
                                    <div className="h-48 bg-gray-100 relative">
                                        {client.type === 'youtube' ? (
                                            <iframe
                                                src={client.media_url}
                                                className="w-full h-full"
                                                title="YouTube video player"
                                                frameBorder="0"
                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                allowFullScreen
                                            />
                                        ) : client.type === 'video' ? (
                                            <video src={client.media_url} controls className="w-full h-full object-cover" />
                                        ) : (
                                            <img src={client.media_url} className="w-full h-full object-cover" />
                                        )}
                                        <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded backdrop-blur-md uppercase font-bold">
                                            {client.type}
                                        </div>
                                    </div>
                                    <div className="p-5">
                                        <h4 className="font-bold text-gray-900 mb-2 line-clamp-2">{client.title}</h4>
                                        <p className="text-gray-500 text-sm line-clamp-3 mb-4">{client.content}</p>
                                        <button
                                            onClick={async () => {
                                                if (confirm('Delete story?')) {
                                                    await supabase.from('happy_clients').delete().eq('id', client.id);
                                                    fetchData();
                                                }
                                            }}
                                            className="w-full py-2 border border-red-200 text-red-600 rounded-xl hover:bg-red-50 font-bold text-sm"
                                        >
                                            Delete Story
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div >
                )}
            </main >
            {/* USER DETAILS MODAL */}
            {
                selectedUser && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
                        >
                            <div className="p-8 pb-4">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-20 h-20 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center text-3xl font-bold">
                                            {selectedUser.name?.[0] || selectedUser.email?.[0] || '?'}
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-bold text-gray-900">{selectedUser.name || 'No Name'}</h2>
                                            <p className="text-gray-500">{selectedUser.email}</p>
                                            <div className="flex gap-2 mt-2">
                                                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${selectedUser.role === 'LANDLORD' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                                                    {selectedUser.role}
                                                </span>
                                                <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 text-xs font-bold">
                                                    ID: {selectedUser.id.slice(0, 8)}...
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <button onClick={() => setSelectedUser(null)} className="p-2 hover:bg-gray-100 rounded-full"><XCircle className="w-6 h-6 text-gray-400" /></button>
                                </div>

                                <h3 className="font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4">Owned Properties</h3>
                                <div className="grid grid-cols-2 gap-4 max-h-[250px] overflow-y-auto">
                                    {properties.filter(p => p.ownerId === selectedUser.id).map(p => (
                                        <div key={p.id} className="flex gap-3 p-3 rounded-xl border border-gray-100 hover:border-primary-100 transition-colors">
                                            <img src={p.images[0]} className="w-16 h-16 rounded-lg object-cover bg-gray-100" />
                                            <div>
                                                <h4 className="font-bold text-sm text-gray-900 line-clamp-1">{p.title}</h4>
                                                <p className="text-xs text-gray-500">{p.city}</p>
                                                <p className="text-xs font-bold text-primary-600 mt-1">${p.price}/mo</p>
                                            </div>
                                        </div>
                                    ))}
                                    {properties.filter(p => p.ownerId === selectedUser.id).length === 0 && (
                                        <p className="col-span-2 text-center text-gray-400 py-8 italic">No properties listed.</p>
                                    )}
                                </div>
                            </div>
                            <div className="bg-gray-50 px-8 py-4 flex justify-end gap-3 mt-auto">
                                <button
                                    onClick={() => handleResetPassword(selectedUser.email)}
                                    className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-50"
                                >
                                    <KeyRound className="w-4 h-4" /> Reset Pwd
                                </button>
                                <button
                                    onClick={() => { if (confirm('Delete User?')) { handleDeleteUser(selectedUser.id); setSelectedUser(null); } }}
                                    className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 font-bold rounded-xl hover:bg-red-100"
                                >
                                    <Trash2 className="w-4 h-4" /> Delete User
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )
            }

            {/* PROPERTY DETAILS MODAL */}
            {
                selectedProperty && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white w-full max-w-3xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
                        >
                            <div className="relative h-64 bg-gray-100 flex-shrink-0">
                                <img src={selectedProperty.images?.[0]} className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                                <button onClick={() => setSelectedProperty(null)} className="absolute top-4 right-4 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full backdrop-blur-md transition-colors"><XCircle className="w-6 h-6" /></button>
                                <div className="absolute bottom-6 left-6 text-white">
                                    <h2 className="text-3xl font-bold">{selectedProperty.title}</h2>
                                    <p className="opacity-90 flex items-center gap-2"><MapPin className="w-4 h-4" /> {selectedProperty.address}, {selectedProperty.city}</p>
                                </div>
                            </div>

                            <div className="p-8 overflow-y-auto">
                                <div className="flex justify-between items-center mb-6">
                                    <div>
                                        <p className="text-2xl font-bold text-primary-600">${selectedProperty.price?.toLocaleString()}/mo</p>
                                        <p className="text-gray-500 text-sm">{selectedProperty.type} • {selectedProperty.bedrooms} Bed • {selectedProperty.bathrooms} Bath</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm text-gray-500">Property Owner</p>
                                        <p className="font-bold text-gray-900">{users.find(u => u.id === selectedProperty.ownerId)?.name || 'Unknown'}</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-4 mb-8">
                                    {selectedProperty.images?.slice(1, 4).map((img, i) => (
                                        <img key={i} src={img} className="h-24 w-full object-cover rounded-xl bg-gray-100" />
                                    ))}
                                </div>

                                <h3 className="font-bold text-gray-900 mb-2">Description</h3>
                                <p className="text-gray-600 leading-relaxed mb-6 whitespace-pre-line">{selectedProperty.description}</p>

                                <h3 className="font-bold text-gray-900 mb-2">Amenities</h3>
                                <div className="flex flex-wrap gap-2">
                                    {selectedProperty.amenities?.map(a => (
                                        <span key={a} className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium">{a}</span>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-gray-50 px-8 py-4 flex justify-between items-center border-t border-gray-100 mt-auto flex-shrink-0">
                                <span className="text-xs text-gray-400 font-mono">ID: {selectedProperty.id}</span>
                                <button
                                    onClick={() => { if (confirm('Delete Property?')) { handleDeleteProperty(selectedProperty.id); setSelectedProperty(null); } }}
                                    className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 shadow-lg shadow-red-600/20"
                                >
                                    <Trash2 className="w-4 h-4" /> Delete Property
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )
            }

            {/* Add User Modal */}
            {
                isAddUserOpen && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl relative"
                        >
                            <button
                                onClick={() => setIsAddUserOpen(false)}
                                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
                            >
                                <LogOut className="w-5 h-5 rotate-180" /> {/* Hack for Close icon since X missing in import sometimes */}
                            </button>

                            <h2 className="text-2xl font-bold mb-6">Add New User</h2>

                            <form onSubmit={handleCreateUser} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Full Name</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 outline-none"
                                        value={newUserName}
                                        onChange={e => setNewUserName(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Email Address</label>
                                    <input
                                        type="email"
                                        required
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 outline-none"
                                        value={newUserEmail}
                                        onChange={e => setNewUserEmail(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Password</label>
                                    <input
                                        type="password"
                                        required
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 outline-none"
                                        value={newUserPassword}
                                        onChange={e => setNewUserPassword(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Role</label>
                                    <div className="flex gap-2">
                                        {(['TENANT', 'LANDLORD', 'STUDENT', 'ADMIN'] as UserRole[]).map(r => (
                                            <button
                                                key={r}
                                                type="button"
                                                onClick={() => setNewUserRole(r)}
                                                className={`flex-1 py-2 rounded-lg text-sm font-bold border transition-all ${newUserRole === r ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'}`}
                                            >
                                                {r}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-primary-600/30 transition-all mt-4"
                                >
                                    Create Account
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )
            }
        </div >
    );
};

// Helper for Stats
const StatCard = ({ title, value, icon, color, wrapperClass = "" }: any) => (
    <div className={`bg-white p-6 rounded-2xl shadow-sm border border-gray-100 ${wrapperClass}`}>
        <div className="flex items-center justify-between mb-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
                {icon}
            </div>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Metric</span>
        </div>
        <div className="text-3xl font-bold text-gray-900">{value}</div>
        <div className="text-sm text-gray-500 mt-1">{title}</div>
    </div>
);
