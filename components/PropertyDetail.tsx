import React, { useState } from 'react';
import { Property, RequestStatus, User } from '../types';
import { ApplicationModal } from './ApplicationModal';
import {
    ArrowLeft, Share2, Heart, MapPin, CheckCircle, Star,
    Calendar, ShieldCheck, Sun, ChevronRight, Edit, Clock,
    XCircle, Info, BadgeCheck, Phone, MessageCircle, Home,
    Wind, Maximize, Lock, FileText, Sparkles, AlertCircle
} from 'lucide-react';
import { useToast } from './ui/Toast';
import { CurrencyCode, formatPrice } from '../services/currencyService';

interface PropertyDetailProps {
    property: Property;
    onBack: () => void;
    currency: CurrencyCode;
    onRequestVisit: (property: Property) => void;
    requestStatus?: RequestStatus;
    canRequest: boolean;
    activeRequestCount: number;
    user: User;
    onEdit?: (property: Property) => void;
    onContactLandlord?: (id: string, name: string) => void;
}

export const PropertyDetail: React.FC<PropertyDetailProps> = ({
    property,
    onBack,
    currency,
    onRequestVisit,
    requestStatus,
    canRequest,
    activeRequestCount,
    user,
    onEdit,
    onContactLandlord
}) => {
    const [activeImage, setActiveImage] = useState(0);
    const [isApplicationModalOpen, setIsApplicationModalOpen] = useState(false);
    const { showToast } = useToast();

    // Favorites Logic
    const [isFavorite, setIsFavorite] = useState(() => {
        const saved = localStorage.getItem('favorites');
        return saved ? JSON.parse(saved).includes(property.id) : false;
    });

    const isOwner = user.role === 'LANDLORD' && user.id === property.ownerId;
    const isLandlord = user.role === 'LANDLORD';
    const hasPendingRequest = requestStatus === 'PENDING';

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: property.title,
                    text: `Check out this property in ${property.city} on NextPad Africa!`,
                    url: window.location.href,
                });
            } catch (err) {
                console.log('Error sharing:', err);
            }
        } else {
            navigator.clipboard.writeText(window.location.href);
            showToast('Link copied to clipboard!', 'success');
        }
    };

    const toggleFavorite = () => {
        const saved = JSON.parse(localStorage.getItem('favorites') || '[]');
        let newFavorites;
        if (isFavorite) {
            newFavorites = saved.filter((id: string) => id !== property.id);
            showToast('Removed from favorites', 'info');
        } else {
            newFavorites = [...saved, property.id];
            showToast('Added to favorites', 'success');
        }
        localStorage.setItem('favorites', JSON.stringify(newFavorites));
        setIsFavorite(!isFavorite);
    };

    const handleRequestClick = () => {
        if (canRequest) {
            setIsApplicationModalOpen(true);
        }
    };

    const submitRequest = async () => {
        try {
            const { supabase } = await import('../lib/supabaseClient');
            const { error } = await supabase
                .from('visit_requests')
                .insert({
                    property_id: property.id,
                    tenant_id: user.id,
                    landlord_id: property.ownerId,
                    status: 'PENDING'
                });

            if (error) throw error;

            onRequestVisit(property);
            setIsApplicationModalOpen(false);
            showToast("Visit request sent successfully!", 'success');
        } catch (err) {
            console.error("Error sending request:", err);
            showToast("Failed to send request.", 'error');
        }
    };

    // Calculate Financials
    const depositAmount = property.price * (property.depositMonths || 0);
    const advanceAmount = property.price * (property.advanceMonths || 0);
    const agencyFeeAmount = property.price * ((property.agencyFeePercentage || 0) / 100);
    const totalMoveIn = property.price + depositAmount + advanceAmount + agencyFeeAmount;

    // --- RENDER HELPERS ---

    const renderActionButton = () => {
        if (isOwner) {
            return (
                <button
                    onClick={() => onEdit && onEdit(property)}
                    className="w-full bg-gray-900 text-white font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-2 hover:bg-gray-800 transition-all shadow-lg shadow-gray-200 active:scale-[0.98]"
                >
                    <Edit className="w-5 h-5" /> Manage Listing
                </button>
            );
        }
        if (isLandlord) {
            return (
                <div className="bg-gray-50 text-gray-500 font-medium py-4 px-6 rounded-xl text-center text-sm border border-gray-100 italic">
                    Switch to a Tenant account to request visits.
                </div>
            );
        }
        if (requestStatus === 'PENDING') {
            return (
                <button disabled className="w-full bg-yellow-50 text-yellow-700 border border-yellow-100 font-bold py-4 px-6 rounded-xl cursor-not-allowed flex items-center justify-center gap-2">
                    <Clock className="w-5 h-5" /> Request Pending
                </button>
            );
        }
        if (requestStatus === 'ACCEPTED') {
            return (
                <button disabled className="w-full bg-emerald-50 text-emerald-700 border border-emerald-100 font-bold py-4 px-6 rounded-xl cursor-not-allowed flex items-center justify-center gap-2">
                    <CheckCircle className="w-5 h-5" /> Visit Scheduled
                </button>
            );
        }
        if (requestStatus === 'REJECTED') {
            return (
                <button disabled className="w-full bg-red-50 text-red-600 border border-red-100 font-bold py-4 px-6 rounded-xl cursor-not-allowed flex items-center justify-center gap-2">
                    <XCircle className="w-5 h-5" /> Request Rejected
                </button>
            );
        }
        if (!canRequest) {
            return (
                <button disabled className="w-full bg-gray-50 text-gray-400 font-bold py-4 px-6 rounded-xl cursor-not-allowed border border-gray-100 flex items-center justify-center gap-2">
                    <AlertCircle className="w-5 h-5" /> Max 3 Requests Active
                </button>
            );
        }
        return (
            <button
                onClick={handleRequestClick}
                className="w-full bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 text-white font-bold py-4 px-6 rounded-xl transition-all shadow-xl shadow-primary-500/20 transform hover:-translate-y-0.5 active:translate-y-0"
            >
                <Clock className="w-5 h-5 mr-2" /> Request Visit
            </button>
        );
    };

    return (
        <div className="animate-fade-in bg-white min-h-screen relative pb-20">

            {/* Top Navigation Bar */}
            <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 supports-[backdrop-filter]:bg-white/60">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <button
                            onClick={onBack}
                            className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors group"
                            aria-label="Go back"
                        >
                            <ArrowLeft className="w-5 h-5 text-gray-600 group-hover:text-gray-900 transition-colors" />
                        </button>

                        <div className="flex gap-2">
                            <button
                                onClick={handleShare}
                                className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-600 hover:text-gray-900"
                            >
                                <Share2 className="w-5 h-5" />
                            </button>
                            <button
                                onClick={toggleFavorite}
                                className={`p-2 rounded-full transition-all ${isFavorite ? 'bg-red-50 text-red-500' : 'hover:bg-gray-100 text-gray-600 hover:text-red-500'}`}
                            >
                                <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

                {/* Hero Section: Gallery */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-2 h-[400px] md:h-[500px] rounded-3xl overflow-hidden mb-10 shadow-sm border border-gray-100">
                    {/* Main Large Image */}
                    <div className="md:col-span-3 relative h-full bg-gray-100 group cursor-pointer" onClick={() => setActiveImage(0)}>
                        <img
                            src={property.images[0] || 'https://images.unsplash.com/photo-1600596542815-27838d2072a2?auto=format&fit=crop&w=1200&q=80'}
                            alt={property.title}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-60"></div>
                        {property.isVerified && (
                            <div className="absolute top-6 left-6 bg-white/95 backdrop-blur shadow-sm text-emerald-700 px-3 py-1.5 rounded-full font-bold text-xs flex items-center uppercase tracking-wide">
                                <BadgeCheck className="w-4 h-4 mr-1.5 text-emerald-500 " /> Verified Home
                            </div>
                        )}
                    </div>

                    {/* Side Thumbnails */}
                    <div className="hidden md:flex flex-col gap-2 h-full">
                        {[1, 2].map((idx) => (
                            <div key={idx} className="relative flex-1 bg-gray-100 overflow-hidden cursor-pointer group" onClick={() => setActiveImage(idx)}>
                                <img
                                    src={property.images[idx] || `https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OXx8aG91c2V8ZW58MHx8MHx8fDA%3D`}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                    alt="Gallery thumbnail"
                                />
                                {idx === 2 && property.images.length > 3 && (
                                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                        <span className="text-white font-bold text-lg">+{property.images.length - 3}</span>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">

                    {/* LEFT COLUMN: Content */}
                    <div className="lg:col-span-8 space-y-12">

                        {/* Title & Address */}
                        <div>
                            <div className="flex items-center gap-3 text-primary-600 font-medium text-sm mb-3 uppercase tracking-wider">
                                <span className="px-3 py-1 bg-primary-50 rounded-full">{property.type}</span>
                                <span className="flex items-center"><MapPin className="w-4 h-4 mr-1" /> {property.city}</span>
                            </div>
                            <h1 className="text-4xl md:text-5xl font-serif text-gray-900 leading-tight mb-4">
                                {property.title}
                            </h1>
                            <p className="text-xl text-gray-500 font-light max-w-2xl">
                                {property.address}
                            </p>
                        </div>

                        {/* Stats Bar */}
                        <div className="flex flex-wrap gap-8 py-8 border-y border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-gray-50 rounded-xl text-gray-900 border border-gray-100">
                                    <Home className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 font-medium">Bedrooms</p>
                                    <p className="text-lg font-bold text-gray-900">{property.bedrooms}</p>
                                </div>
                            </div>
                            <div className="w-px h-12 bg-gray-100 hidden sm:block"></div>
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-gray-50 rounded-xl text-gray-900 border border-gray-100">
                                    <Maximize className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 font-medium">Size</p>
                                    <p className="text-lg font-bold text-gray-900">{property.sqft} m²</p>
                                </div>
                            </div>
                            <div className="w-px h-12 bg-gray-100 hidden sm:block"></div>
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-gray-50 rounded-xl text-gray-900 border border-gray-100">
                                    <ShieldCheck className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 font-medium">Safety Score</p>
                                    <div className="flex items-center gap-1">
                                        <p className="text-lg font-bold text-gray-900">{property.safetyRating || 4.5}</p>
                                        <Star className="w-4 h-4 text-emerald-500 fill-emerald-500" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Description */}
                        <div className="prose prose-lg text-gray-600 max-w-none">
                            <h3 className="text-2xl font-bold text-gray-900 font-sans mb-4">About this home</h3>
                            <p className="whitespace-pre-line leading-relaxed">
                                {property.description}
                            </p>
                        </div>

                        {/* Amenities */}
                        <div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-6">What this place offers</h3>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                {property.amenities.map((amenity, idx) => (
                                    <div key={idx} className="flex items-center gap-3 p-4 rounded-2xl bg-gray-50 border border-gray-100/50 hover:border-gray-200 transition-colors">
                                        <div className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-primary-600">
                                            <CheckCircle className="w-4 h-4" />
                                        </div>
                                        <span className="font-medium text-gray-700">{amenity}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Rental Policies (NEW SECTION) */}
                        <div className="bg-white border border-gray-200 rounded-3xl p-8 shadow-sm">
                            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                <FileText className="w-5 h-5 text-gray-500" /> Rental Policy
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Minimum Lease</p>
                                    <p className="font-medium text-gray-900">12 Months</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Deposit Required</p>
                                    <p className="font-medium text-gray-900">{property.depositMonths ? `${property.depositMonths} Months Rent` : 'Standard Deposit'}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Available From</p>
                                    <p className="font-medium text-gray-900">{property.availabilityDate ? new Date(property.availabilityDate).toLocaleDateString() : 'Immediately'}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Pets</p>
                                    <p className="font-medium text-gray-900">Cats allowed, Dogs conditional</p>
                                </div>
                            </div>
                        </div>

                        {/* Location Placeholder */}
                        <div className="rounded-3xl overflow-hidden shadow-sm border border-gray-200 relative group h-80">
                            <img
                                src="https://images.mapbox.com/api/mv/v1/page/static-maps-hero/1200x630.jpg"
                                className="w-full h-full object-cover grayscale opacity-30 group-hover:grayscale-0 group-hover:opacity-50 transition-all duration-700"
                                alt="Map Location"
                            />
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="text-center p-8 bg-white/90 backdrop-blur-xl rounded-3xl shadow-xl transform group-hover:scale-105 transition-transform">
                                    <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <MapPin className="w-6 h-6" />
                                    </div>
                                    <h4 className="font-bold text-gray-900 text-lg mb-1">{property.city}</h4>
                                    <p className="text-gray-500 text-sm mb-4">Exact location provided after booking visit</p>
                                    <a
                                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${property.address}, ${property.city}`)}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center text-primary-600 font-bold hover:text-primary-700"
                                    >
                                        Open in Google Maps <ChevronRight className="w-4 h-4 ml-1" />
                                    </a>
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* RIGHT COLUMN: Sticky Action Card */}
                    <div className="lg:col-span-4">
                        <div className="sticky top-24 space-y-6">

                            {/* Main Action Card */}
                            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-gray-100">

                                <div className="mb-6">
                                    <p className="text-gray-500 text-sm font-medium mb-1">Monthly Rent</p>
                                    <div className="flex items-baseline gap-1">
                                        <h2 className="text-4xl font-bold text-gray-900 tracking-tight">
                                            {formatPrice(property.price, currency)}
                                        </h2>
                                    </div>
                                    <div className="mt-2 inline-flex items-center px-2 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-lg">
                                        <Sparkles className="w-3 h-3 mr-1" /> Best Price Guaranteed
                                    </div>
                                </div>

                                {/* Financial Breakdown */}
                                <div className="space-y-3 mb-8 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Move-in Costs</h4>

                                    <div className="flex justify-between text-sm text-gray-600">
                                        <span>First Month Rent</span>
                                        <span className="font-medium text-gray-900">{formatPrice(property.price, currency)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm text-gray-600">
                                        <span>Deposit ({property.depositMonths || 0} mo)</span>
                                        <span className="font-medium text-gray-900">{formatPrice(depositAmount, currency)}</span>
                                    </div>
                                    {(property.advanceMonths || 0) > 0 && (
                                        <div className="flex justify-between text-sm text-gray-600">
                                            <span>Advance ({property.advanceMonths} mo)</span>
                                            <span className="font-medium text-gray-900">{formatPrice(advanceAmount, currency)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between text-sm text-gray-600">
                                        <span>Agency Fee {property.agencyFeePercentage ? `(${property.agencyFeePercentage}%)` : '(Direct)'}</span>
                                        <span className="font-medium text-gray-900">{property.agencyFeePercentage ? formatPrice(agencyFeeAmount, currency) : 'Free'}</span>
                                    </div>

                                    <div className="h-px bg-gray-200 my-2"></div>

                                    <div className="flex justify-between items-center">
                                        <span className="font-bold text-gray-900">Total Required</span>
                                        <span className="font-bold text-xl text-primary-600">{formatPrice(totalMoveIn, currency)}</span>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="space-y-3">
                                    {renderActionButton()}

                                    {!isLandlord && (
                                        <a
                                            href={`https://wa.me/${property.ownerPhone?.replace(/\D/g, '') || '221770000000'}?text=${encodeURIComponent(`Hello ${property.ownerName}, I saw your property "${property.title}" on NextPad Africa. Is it still available?`)}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="w-full py-4 bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-colors shadow-lg shadow-green-500/20"
                                        >
                                            <MessageCircle className="w-5 h-5 fill-current" /> Chat on WhatsApp
                                        </a>
                                    )}
                                </div>

                                {/* Owner Profile (Mini) */}
                                <div className="mt-8 pt-6 border-t border-gray-100 flex items-center gap-4">
                                    <div className="relative">
                                        <img
                                            src={property.ownerImage || 'https://i.pravatar.cc/150?u=owner'}
                                            alt={property.ownerName}
                                            className="w-12 h-12 rounded-full object-cover ring-2 ring-white shadow-md"
                                        />
                                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Listed by</p>
                                        <p className="font-bold text-gray-900">{property.ownerName}</p>
                                    </div>
                                    <button className="px-3 py-1.5 text-xs font-bold text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
                                        Profile
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </main>

            {/* Application Modal */}
            {isApplicationModalOpen && (
                <ApplicationModal
                    property={property}
                    onClose={() => setIsApplicationModalOpen(false)}
                    onSubmit={submitRequest}
                    activeCount={activeRequestCount}
                />
            )}

            {/* Mobile Bottom Action Bar (Sticky) */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200 z-50 flex items-center gap-4 safe-area-bottom shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
                <div className="flex-1">
                    <p className="text-xs text-gray-500 font-medium">Monthly Rent</p>
                    <p className="text-xl font-bold text-gray-900">{formatPrice(property.price, currency)}</p>
                </div>
                {!isLandlord ? (
                    <button
                        onClick={handleRequestClick}
                        disabled={!canRequest}
                        className={`px-6 py-3 rounded-xl font-bold text-white shadow-lg ${canRequest
                                ? 'bg-primary-600 hover:bg-primary-700 shadow-primary-500/30'
                                : 'bg-gray-300 cursor-not-allowed'
                            }`}
                    >
                        {hasPendingRequest ? 'Pending...' : 'Request Visit'}
                    </button>
                ) : (
                    <button className="px-6 py-3 bg-gray-900 text-white rounded-xl font-bold">
                        View Analytics
                    </button>
                )}
            </div>

        </div>
    );
};
