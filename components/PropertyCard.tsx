import React, { useState } from 'react';
import { Property } from '../types';
import { Heart, Star, MapPin, BedDouble, Bath, Square } from 'lucide-react';
import { CurrencyCode, formatPrice } from '../services/currencyService';

interface PropertyCardProps {
  property: Property;
  onClick: (property: Property) => void;
  currency: CurrencyCode;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ property, onClick, currency }) => {
  const [isLiked, setIsLiked] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <div
      onClick={() => onClick(property)}
      className="group cursor-pointer bg-white rounded-2xl p-3 border border-secondary-200 transition-all duration-500 hover:shadow-xl hover:shadow-primary-900/5 hover:-translate-y-1 relative"
    >
      {/* 4:3 Aspect Ratio - Premium Image Container */}
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-secondary-100 mb-4">
        {/* Skeleton Loader */}
        {!imageLoaded && <div className="absolute inset-0 bg-secondary-200 animate-pulse" />}

        <img
          src={property.images[0]}
          alt={property.title}
          onLoad={() => setImageLoaded(true)}
          className={`w-full h-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-110 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
        />

        {/* Floating Actions */}
        <button
          onClick={(e) => { e.stopPropagation(); setIsLiked(!isLiked); }}
          className="absolute top-3 right-3 p-2.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 transition-all hover:scale-110 active:scale-95 hover:bg-white/20 group/heart z-10"
        >
          <Heart className={`w-5 h-5 transition-colors duration-300 ${isLiked ? 'fill-accent-500 text-accent-500' : 'text-white fill-transparent'}`} />
        </button>

        {/* Guest Favorite / Badge */}
        {property.badge && (
          <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md text-primary-900 font-bold text-[10px] px-3 py-1.5 rounded-full shadow-sm border border-white/50 uppercase tracking-widest font-sans">
            {property.badge}
          </div>
        )}

        {/* Gradient Overlay for Text Clarity if needed, but keeping clean for Apple style */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>

      <div className="flex flex-col px-1 pb-1">
        {/* Price & Rating Row */}
        <div className="flex justify-between items-baseline mb-1">
          <div className="flex items-baseline gap-1">
            <span className="font-bold text-accent-DEFAULT text-xl tracking-tight">
              {formatPrice(property.price, currency)}
            </span>
            <span className="text-secondary-400 text-xs font-medium uppercase tracking-wide">/ month</span>
          </div>
          <div className="flex items-center gap-1 text-xs font-bold text-secondary-900">
            <Star className="w-3.5 h-3.5 fill-accent-400 text-accent-400" />
            <span>{property.rating || 'New'}</span>
          </div>
        </div>

        {/* Title - Serif Font */}
        <h3 className="font-serif font-bold text-secondary-900 text-lg leading-tight truncate mb-1 group-hover:text-primary-600 transition-colors">
          {property.title}
        </h3>

        {/* Location */}
        <p className="text-secondary-500 text-sm flex items-center gap-1.5 mb-4 font-medium">
          <MapPin className="w-3.5 h-3.5 text-secondary-400" />
          {property.neighborhood}, {property.city}
        </p>

        {/* Specs Divider */}
        <div className="border-t border-secondary-100 pt-3 flex items-center gap-4 text-xs font-medium text-secondary-500">
          <span className="flex items-center gap-1.5">
            <Square className="w-3.5 h-3.5" />
            {property.type}
          </span>
          <span className="flex items-center gap-1.5">
            <BedDouble className="w-3.5 h-3.5" />
            {property.bedrooms} Beds
          </span>
          <span className="flex items-center gap-1.5">
            <Bath className="w-3.5 h-3.5" />
            {property.bathrooms} Baths
          </span>
        </div>
      </div>
    </div>
  );
};
