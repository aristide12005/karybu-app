import React from 'react';
import { FilterState } from '../types';
import { X, Check } from 'lucide-react';
import { CURRENCIES, CurrencyCode } from '../services/currencyService';

interface FilterModalProps {
    isOpen: boolean;
    onClose: () => void;
    filters: FilterState;
    setFilters: (filters: FilterState) => void;
    currency: CurrencyCode;
    allAmenities: string[];
}

const PROPERTY_TYPES = ['All', 'Apartment', 'House', 'Studio', 'Condo'];

export const FilterModal: React.FC<FilterModalProps> = ({
    isOpen,
    onClose,
    filters,
    setFilters,
    currency,
    allAmenities
}) => {
    if (!isOpen) return null;

    const handleAmenityToggle = (amenity: string) => {
        const current = filters.amenities || [];
        if (current.includes(amenity)) {
            setFilters({ ...filters, amenities: current.filter(a => a !== amenity) });
        } else {
            setFilters({ ...filters, amenities: [...current, amenity] });
        }
    };

    const handleClear = () => {
        setFilters({
            ...filters,
            minPrice: 0,
            maxPrice: 10000,
            type: 'All',
            minBeds: 0,
            minBaths: 0,
            amenities: []
        });
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-white">
                    <h2 className="text-xl font-bold text-gray-900">Filters</h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <X className="w-6 h-6 text-gray-400" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 space-y-8">

                    {/* Price Range */}
                    <div>
                        <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wider">Price Range ({currency})</h3>
                        <div className="flex items-center gap-4">
                            <div className="flex-1">
                                <label className="text-xs text-gray-500 mb-1 block">Min Price</label>
                                <input
                                    type="number"
                                    value={filters.minPrice}
                                    onChange={(e) => setFilters({ ...filters, minPrice: Number(e.target.value) })}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 outline-none"
                                    placeholder="0"
                                />
                            </div>
                            <div className="text-gray-400">-</div>
                            <div className="flex-1">
                                <label className="text-xs text-gray-500 mb-1 block">Max Price</label>
                                <input
                                    type="number"
                                    value={filters.maxPrice}
                                    onChange={(e) => setFilters({ ...filters, maxPrice: Number(e.target.value) })}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 outline-none"
                                    placeholder="Any"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Property Type */}
                    <div>
                        <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wider">Property Type</h3>
                        <div className="flex flex-wrap gap-2">
                            {PROPERTY_TYPES.map(type => (
                                <button
                                    key={type}
                                    onClick={() => setFilters({ ...filters, type })}
                                    className={`px-4 py-2 rounded-full text-sm font-bold transition-all border ${filters.type === type
                                            ? 'bg-gray-900 text-white border-gray-900'
                                            : 'bg-white text-gray-600 border-gray-200 hover:border-gray-900'
                                        }`}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Rooms */}
                    <div>
                        <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wider">Rooms</h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-gray-700 font-medium">Bedrooms</span>
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => setFilters({ ...filters, minBeds: Math.max(0, filters.minBeds - 1) })}
                                        className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50"
                                    >-</button>
                                    <span className="w-4 text-center font-bold">{filters.minBeds}+</span>
                                    <button
                                        onClick={() => setFilters({ ...filters, minBeds: filters.minBeds + 1 })}
                                        className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50"
                                    >+</button>
                                </div>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-gray-700 font-medium">Bathrooms</span>
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => setFilters({ ...filters, minBaths: Math.max(0, filters.minBaths - 1) })}
                                        className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50"
                                    >-</button>
                                    <span className="w-4 text-center font-bold">{filters.minBaths}+</span>
                                    <button
                                        onClick={() => setFilters({ ...filters, minBaths: filters.minBaths + 1 })}
                                        className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50"
                                    >+</button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Amenities */}
                    <div>
                        <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wider">Amenities</h3>
                        <div className="grid grid-cols-2 gap-3">
                            {allAmenities.map(amenity => (
                                <button
                                    key={amenity}
                                    onClick={() => handleAmenityToggle(amenity)}
                                    className={`px-4 py-3 rounded-xl text-sm font-medium transition-all text-left flex items-center justify-between ${filters.amenities.includes(amenity)
                                            ? 'bg-primary-50 text-primary-700 border-primary-100 ring-1 ring-primary-500'
                                            : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                                        }`}
                                >
                                    {amenity}
                                    {filters.amenities.includes(amenity) && <Check className="w-4 h-4" />}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-between items-center">
                    <button onClick={handleClear} className="font-bold text-gray-500 hover:text-gray-900 underline text-sm">
                        Clear all
                    </button>
                    <button onClick={onClose} className="bg-gray-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-gray-800 transition-all shadow-lg">
                        Show Properties
                    </button>
                </div>
            </div>
        </div>
    );
};
