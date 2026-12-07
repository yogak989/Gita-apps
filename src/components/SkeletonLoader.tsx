/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

export const SkeletonLoader: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 animate-pulse space-y-8">
      {/* Chapter Header Skeleton */}
      <div className="space-y-4 border-b border-emerald-500/20 pb-6">
        <div className="flex items-center gap-2">
          <div className="h-6 w-24 bg-emerald-500/20 rounded-md" />
          <div className="h-4 w-32 bg-slate-300 dark:bg-slate-700/50 rounded-md" />
        </div>
        <div className="h-10 w-3/4 bg-slate-300 dark:bg-slate-700/60 rounded-lg" />
        <div className="h-5 w-1/2 bg-slate-200 dark:bg-slate-700/40 rounded-md" />
      </div>

      {/* Featured Image Skeleton */}
      <div className="h-64 sm:h-80 w-full max-w-2xl mx-auto bg-slate-200 dark:bg-slate-800/70 rounded-xl" />

      {/* Introduction Card Skeleton */}
      <div className="p-6 rounded-xl bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/40 space-y-3">
        <div className="h-5 w-1/3 bg-emerald-500/20 rounded" />
        <div className="h-4 w-full bg-slate-200 dark:bg-slate-700/50 rounded" />
        <div className="h-4 w-5/6 bg-slate-200 dark:bg-slate-700/50 rounded" />
        <div className="h-4 w-4/6 bg-slate-200 dark:bg-slate-700/40 rounded" />
      </div>

      {/* Table of Contents Skeleton */}
      <div className="p-6 rounded-xl bg-slate-100 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/40 space-y-3">
        <div className="h-6 w-44 bg-slate-200 dark:bg-slate-700/60 rounded" />
        <div className="space-y-2 pt-2">
          <div className="h-12 w-full bg-slate-200 dark:bg-slate-700/30 rounded-lg" />
          <div className="h-12 w-full bg-slate-200 dark:bg-slate-700/30 rounded-lg" />
          <div className="h-12 w-full bg-slate-200 dark:bg-slate-700/30 rounded-lg" />
        </div>
      </div>

      {/* Slokas Repeat Skeletons */}
      {[1, 2, 3].map((i) => (
        <div key={i} className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800/60">
          <div className="h-5 w-16 bg-emerald-500/20 rounded" />
          <div className="p-4 rounded-lg bg-emerald-50 dark:bg-slate-800/30 border-l-4 border-emerald-500/40 space-y-2">
            <div className="h-4 w-11/12 bg-slate-200 dark:bg-slate-700/50 rounded italic" />
            <div className="h-4 w-9/12 bg-slate-200 dark:bg-slate-700/50 rounded italic" />
          </div>
          <div className="h-4 w-full bg-slate-200 dark:bg-slate-700/40 rounded" />
          <div className="h-4 w-4/5 bg-slate-200 dark:bg-slate-700/40 rounded" />
        </div>
      ))}
    </div>
  );
};
