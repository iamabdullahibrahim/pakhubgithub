import { motion } from 'framer-motion';

export function SkeletonLine({ className = '', width = '100%' }) {
  return (
    <div
      className={`h-4 rounded-lg bg-gray-200 dark:bg-dark-700 relative overflow-hidden ${className}`}
      style={{ width }}
    >
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 dark:via-white/10 to-transparent"
        animate={{ x: ['-100%', '100%'] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
      />
    </div>
  );
}

export function SkeletonCard({ lines = 3 }) {
  return (
    <div className="card p-5 space-y-3">
      <SkeletonLine width="70%" />
      <SkeletonLine width="50%" />
      {lines > 2 && <SkeletonLine width="85%" />}
      {lines > 3 && <SkeletonLine width="40%" />}
      <div className="flex space-x-4 pt-2">
        <SkeletonLine width="60px" />
        <SkeletonLine width="40px" />
        <SkeletonLine width="80px" />
      </div>
    </div>
  );
}

export function SkeletonRepoView() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <SkeletonLine width="300px" className="mb-6" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="card p-4 space-y-2">
            {[...Array(5)].map((_, i) => <SkeletonLine key={i} width={`${70 + Math.random() * 30}%`} />)}
          </div>
          <div className="card p-4 space-y-2">
            <SkeletonLine width="40%" />
            <SkeletonLine width="100%" />
            <SkeletonLine width="100%" />
            <SkeletonLine width="80%" />
          </div>
        </div>
        <div className="space-y-4">
          <SkeletonCard lines={4} />
          <SkeletonCard lines={2} />
        </div>
      </div>
    </div>
  );
}

export function SkeletonProfile() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="card p-6 space-y-4">
          <div className="w-24 h-24 rounded-2xl bg-gray-200 dark:bg-dark-700 mx-auto" />
          <SkeletonLine width="60%" className="mx-auto" />
          <SkeletonLine width="40%" className="mx-auto" />
          <SkeletonLine width="80%" className="mx-auto" />
          <div className="flex justify-center space-x-6">
            <SkeletonLine width="40px" />
            <SkeletonLine width="40px" />
            <SkeletonLine width="40px" />
          </div>
        </div>
        <div className="lg:col-span-2 space-y-3">
          {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </div>
    </div>
  );
}
