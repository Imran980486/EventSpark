import React from "react";
import EventSkeleton from "./EventSkeleton";

// Displays a grid of skeleton cards while events are loading
const EventSkeletonGrid = ({ count = 6 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 md:gap-6">
      {[...Array(count)].map((_, index) => (
        <EventSkeleton key={index} />
      ))}
    </div>
  );
};

export default EventSkeletonGrid; 