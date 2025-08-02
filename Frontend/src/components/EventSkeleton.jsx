import React from "react";

const EventSkeleton = () => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Event image placeholder */}
      <div className="h-40 sm:h-48 w-full bg-slate-200 animate-pulse relative">
        <div className="absolute top-4 left-4">
          {/* Category badge placeholder */}
          <div className="w-16 h-6 bg-slate-300 rounded-full animate-pulse"></div>
        </div>
      </div>
      
      {/* Event content placeholder */}
      <div className="p-4">
        {/* Event title placeholder */}
        <div className="h-6 bg-slate-200 rounded mb-2 animate-pulse"></div>
        <div className="h-4 bg-slate-200 rounded mb-2 animate-pulse w-3/4"></div>
        
        {/* Date and venue info placeholder */}
        <div className="space-y-2 mb-3">
          <div className="flex items-center">
            <div className="w-4 h-4 bg-slate-200 rounded mr-2 animate-pulse"></div>
            <div className="h-3 bg-slate-200 rounded w-24 animate-pulse"></div>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-4 bg-slate-200 rounded mr-2 animate-pulse"></div>
            <div className="h-3 bg-slate-200 rounded w-32 animate-pulse"></div>
          </div>
        </div>
        
        {/* Description placeholder */}
        <div className="space-y-1 mb-3">
          <div className="h-3 bg-slate-200 rounded animate-pulse"></div>
          <div className="h-3 bg-slate-200 rounded w-2/3 animate-pulse"></div>
        </div>
        
        {/* Price and availability placeholder */}
        <div className="flex items-center justify-between">
          <div className="h-5 bg-slate-200 rounded w-16 animate-pulse"></div>
          <div className="h-3 bg-slate-200 rounded w-20 animate-pulse"></div>
        </div>
      </div>
    </div>
  );
};

export default EventSkeleton; 