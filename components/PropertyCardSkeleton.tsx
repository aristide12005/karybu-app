import React from 'react';

export const PropertyCardSkeleton = () => {
    return (
        <div className="flex flex-col gap-2.5 animate-pulse">
            {/* Image Placeholder */}
            <div className="aspect-[4/3] rounded-xl bg-gray-200 w-full relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 animate-slide-right opacity-50" />
            </div>

            <div className="flex flex-col gap-2 px-1">
                {/* Title & Rating */}
                <div className="flex justify-between items-start">
                    <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                    <div className="h-3 bg-gray-200 rounded w-8"></div>
                </div>

                {/* Price */}
                <div className="h-6 bg-gray-200 rounded w-1/3 mt-1"></div>

                {/* Meta */}
                <div className="h-3 bg-gray-100 rounded w-1/2"></div>
            </div>
        </div>
    );
};
