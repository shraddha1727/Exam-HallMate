import React from 'react';

interface SkeletonLoaderProps {
  className?: string;
  count?: number; // Number of skeleton lines/elements to render
  height?: string; // e.g., 'h-4', 'h-8'
  width?: string; // e.g., 'w-full', 'w-3/4'
  rounded?: string; // e.g., 'rounded-md', 'rounded-full'
}

const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  className = '',
  count = 1,
  height = 'h-4',
  width = 'w-full',
  rounded = 'rounded-xl',
}) => {
  return (
    <div className={`animate-pulse ${className} space-y-3`}>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className={`bg-slate-200/60 ${height} ${width} ${rounded} last:mb-0`}
        ></div>
      ))}
    </div>
  );
};

export default SkeletonLoader;
