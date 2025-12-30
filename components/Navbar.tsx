import React, { useState } from 'react';
import { User, FilterState, ViewState } from '../types';
import { CURRENCIES, CurrencyCode } from '../services/currencyService';
import { Home, Search, Filter, Globe, UserCircle2, LayoutDashboard, LogOut } from 'lucide-react';
import GlassCard from './ui/GlassCard';

interface NavbarProps {
    currentUser: User;
    view: ViewState;
    setView: (view: ViewState) => void;
    filters: FilterState;
    setFilters: (filters: FilterState) => void;
    currency: CurrencyCode;
    setCurrency: (code: CurrencyCode) => void;
    isScrolled: boolean;
    onLogout: () => void;
    onShowFilters: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
    currentUser, view, setView, filters, setFilters,
    currency, setCurrency, isScrolled, onLogout, onShowFilters
}) => {
    const [showUserMenu, setShowUserMenu] = useState(false);

    return (
        <div className={`sticky top-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-surface-elevated/95 backdrop-blur-xl shadow-sm py-4' : 'py-5 bg-transparent'}`}>
            <div className="max-w-7xl mx-auto px-6 lg:px-8">

                {/* Top Row: Logo - Search (Small) - User */}
                <div className="flex justify-between items-center relative z-10">

                    {/* Logo */}
                    <button onClick={() => setView(ViewState.HOME)} className="flex items-center gap-3 group outline-none">
                        <div className="bg-gradient-to-br from-primary-600 to-primary-800 p-2.5 rounded-xl shadow-lg shadow-primary-900/10 group-hover:shadow-primary-900/20 transition-all duration-500 group-hover:rotate-3">
                            <Home className="text-white w-5 h-5 stroke-[2.5px]" />
                        </div>
                        <div className="flex flex-col text-left">
                            <span className={`font-serif font-bold text-2xl hidden md:block tracking-tight leading-none transition-colors ${isScrolled ? 'text-primary-900' : 'text-primary-900'}`}>
                                NextPad
                            </span>
                        </div>
                    </button>

                    {/* Center: Small Search Bar (Interactive pill) */}
                    {view === ViewState.HOME && (
                        <div className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm transition-all duration-300 origin-center ${isScrolled ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-95 pointer-events-none'}`}>
                            <button
                                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                                className="w-full bg-secondary-100/50 border border-secondary-200 rounded-full py-2.5 px-4 flex items-center justify-between hover:bg-white hover:shadow-md transition-all group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-1.5 bg-white rounded-full shadow-sm text-primary-600">
                                        <Search className="w-3.5 h-3.5" />
                                    </div>
                                    <span className="text-sm font-medium text-secondary-900 truncate">
                                        {filters.search || "Start your search"}
                                    </span>
                                </div>
                            </button>
                        </div>
                    )}

                    {/* Right: User Profile & Actions */}
                    <div className="flex items-center gap-4">
                        {/* Currency Selector */}
                        <div className="relative group hidden sm:block">
                            <button className="flex items-center gap-2 px-3 py-2 text-sm font-medium hover:bg-white/50 rounded-full transition-colors text-secondary-600">
                                <Globe className="w-4 h-4" />
                                <span>{currency}</span>
                            </button>
                            <div className="absolute top-full right-0 mt-2 w-32 hidden group-hover:block pt-2">
                                <div className="bg-white rounded-xl shadow-xl border border-secondary-100 overflow-hidden p-1">
                                    {Object.keys(CURRENCIES).map((c) => (
                                        <button
                                            key={c}
                                            onClick={() => setCurrency(c as CurrencyCode)}
                                            className={`w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-secondary-50 flex items-center gap-2 ${currency === c ? 'bg-primary-50 text-primary-700 font-bold' : 'text-secondary-600'}`}
                                        >
                                            {c}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* User Menu */}
                        <div className="relative">
                            <button
                                onClick={() => setShowUserMenu(!showUserMenu)}
                                className="flex items-center gap-2 p-1 pl-2 pr-1 bg-white border border-secondary-200 rounded-full hover:shadow-md transition-all"
                            >
                                <div className="w-5 h-5 text-secondary-400 ml-1">
                                    <UserCircle2 className="w-full h-full" />
                                </div>
                                <img src={currentUser.image} alt="user" className="w-8 h-8 rounded-full object-cover border border-secondary-100" />
                            </button>

                            {showUserMenu && (
                                <div className="absolute top-full right-0 mt-3 w-56 bg-white rounded-xl shadow-xl border border-secondary-100 overflow-hidden animate-fade-in p-1">
                                    <div className="px-4 py-3 border-b border-secondary-50 mb-1">
                                        <p className="text-sm font-bold text-secondary-900 truncate">{currentUser.name}</p>
                                        <p className="text-xs text-secondary-500 truncate">{currentUser.email}</p>
                                    </div>
                                    <button
                                        onClick={() => { setView(ViewState.DASHBOARD); setShowUserMenu(false); }}
                                        className="w-full text-left px-4 py-2.5 text-sm md:text-sm hover:bg-secondary-50 rounded-lg flex items-center gap-2 text-secondary-700"
                                    >
                                        <LayoutDashboard className="w-4 h-4" />
                                        Dashboard
                                    </button>
                                    <button
                                        onClick={() => { onLogout(); setShowUserMenu(false); }}
                                        className="w-full text-left px-4 py-2.5 text-sm md:text-sm hover:bg-red-50 text-red-600 rounded-lg flex items-center gap-2 mt-1"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        Sign out
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Bottom Row: Big Search Bar (Hero) */}
                <div className={`transition-all duration-500 ease-in-out origin-top ${!isScrolled && view === ViewState.HOME ? 'max-h-32 opacity-100 translate-y-0 mt-6' : 'max-h-0 opacity-0 -translate-y-4 overflow-hidden pointer-events-none'}`}>
                    <div className="max-w-3xl mx-auto">
                        {/* Search Tabs */}
                        <div className="flex justify-center gap-8 mb-6">
                            <button
                                onClick={() => setView(ViewState.HOME)}
                                className={`text-sm font-bold pb-2 border-b-2 transition-all ${view === ViewState.HOME ? 'text-secondary-900 border-secondary-900' : 'text-secondary-500 border-transparent hover:text-secondary-700'}`}
                            >
                                Discover
                            </button>
                            <button
                                onClick={() => setView(ViewState.DASHBOARD)}
                                className={`text-sm font-bold pb-2 border-b-2 transition-all ${view === ViewState.DASHBOARD ? 'text-secondary-900 border-secondary-900' : 'text-secondary-500 border-transparent hover:text-secondary-700'}`}
                            >
                                Management
                            </button>
                        </div>

                        {/* Search Bar Input */}
                        <div className="bg-white/80 backdrop-blur-xl rounded-full shadow-lg shadow-primary-900/5 p-2 flex items-center border border-white/60 ring-1 ring-black/5 relative hover:shadow-xl transition-all duration-300">
                            <div className="flex-[1.5] px-6 py-2.5 relative group cursor-text">
                                <label className="text-[10px] font-extrabold text-secondary-900 block uppercase tracking-wider mb-0.5">Location</label>
                                <input
                                    type="text"
                                    placeholder="Where to?"
                                    className="w-full bg-transparent border-none outline-none text-base text-secondary-900 placeholder:text-secondary-400 font-medium truncate"
                                    value={filters.search}
                                    onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                                />
                            </div>

                            <div className="w-px h-8 bg-secondary-200 mx-2"></div>

                            <button
                                onClick={onShowFilters}
                                className="flex-1 px-6 py-2.5 text-left hover:bg-secondary-50 rounded-full transition-colors group"
                            >
                                <label className="text-[10px] font-extrabold text-secondary-900 block uppercase tracking-wider mb-0.5">Filters</label>
                                <div className="text-sm font-medium text-secondary-500 group-hover:text-secondary-700">Add dates, price...</div>
                            </button>

                            <button className="ml-2 bg-gradient-to-r from-accent-500 to-accent-600 text-white rounded-full p-3.5 shadow-lg shadow-accent-500/20 hover:shadow-accent-500/40 hover:scale-105 active:scale-95 transition-all">
                                <Search className="w-5 h-5 stroke-[2.5px]" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
