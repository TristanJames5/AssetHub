export const SkeletonCard = () => (
  <div className="glass-card rounded overflow-hidden animate-pulse">
    <div className="aspect-video bg-cyber-border" />
    <div className="p-3 space-y-2">
      <div className="h-4 bg-cyber-border rounded w-3/4" />
      <div className="h-3 bg-cyber-border rounded w-1/2" />
    </div>
  </div>
)

export const SkeletonText = ({ lines = 3 }) => (
  <div className="space-y-2 animate-pulse">
    {Array.from({ length: lines }).map((_, i) => (
      <div key={i} className="h-4 bg-cyber-border rounded" style={{ width: `${80 - i * 10}%` }} />
    ))}
  </div>
)

export default SkeletonCard
