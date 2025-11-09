export default function LoadingSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      {/* Top Match Skeleton */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="h-6 bg-gray-700 rounded w-32 mb-2"></div>
            <div className="h-8 bg-gray-700 rounded w-48 mb-2"></div>
            <div className="h-4 bg-gray-700 rounded w-40"></div>
          </div>
          <div className="w-20 h-16 bg-gray-700 rounded-lg"></div>
        </div>
      </div>

      {/* Results List Skeleton */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
        <div className="h-4 bg-gray-700 rounded w-48 mb-4"></div>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg">
              <div className="flex items-center gap-3 flex-1">
                <div className="w-10 h-10 bg-gray-700 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-700 rounded w-32 mb-2"></div>
                  <div className="h-3 bg-gray-700 rounded w-24"></div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div>
                  <div className="h-4 bg-gray-700 rounded w-16 mb-1"></div>
                  <div className="h-3 bg-gray-700 rounded w-12"></div>
                </div>
                <div className="w-24 h-2 bg-gray-700 rounded-full"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
