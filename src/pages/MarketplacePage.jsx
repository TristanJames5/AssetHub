import { useState, useEffect, useCallback, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, SlidersHorizontal, X, ChevronDown, Image, Gamepad2, FileText, FolderOpen } from 'lucide-react'
import { getAssets } from '@/lib/supabase'
import AssetCard from '@/components/marketplace/AssetCard'
import { SkeletonCard } from '@/components/ui/Skeleton'

const CATEGORIES = [
  { id: 'all', label: 'All Assets', icon: null },
  { id: 'photos', label: 'Photos', icon: Image, color: '#00f5ff' },
  { id: 'game-assets', label: 'Game Assets', icon: Gamepad2, color: '#b44fff' },
  { id: 'templates', label: 'Templates', icon: FileText, color: '#ff2d8a' },
  { id: 'files', label: 'Files', icon: FolderOpen, color: '#ffd700' },
]

const SORT_OPTIONS = [
  { id: 'newest', label: 'Newest First' },
  { id: 'price_asc', label: 'Price: Low → High' },
  { id: 'price_desc', label: 'Price: High → Low' },
  { id: 'popular', label: 'Most Popular' },
]

export default function MarketplacePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [assets, setAssets] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [category, setCategory] = useState(searchParams.get('category') || 'all')
  const [sortBy, setSortBy] = useState('newest')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [priceRange, setPriceRange] = useState({ min: '', max: '' })
  const loaderRef = useRef(null)
  const PAGE_SIZE = 12

  const loadAssets = useCallback(async (reset = false) => {
    const currentPage = reset ? 0 : page
    if (reset) {
      setLoading(true)
      setAssets([])
      setPage(0)
      setHasMore(true)
    } else {
      setLoadingMore(true)
    }
    try {
      const data = await getAssets({ category: category === 'all' ? null : category, search, sortBy, page: currentPage, limit: PAGE_SIZE })
      if (reset) setAssets(data)
      else setAssets(prev => [...prev, ...data])
      setHasMore(data.length === PAGE_SIZE)
      if (!reset) setPage(p => p + 1)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }, [category, search, sortBy, page])

  useEffect(() => { loadAssets(true) }, [category, search, sortBy])

  // Infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore && !loadingMore && !loading) {
        loadAssets(false)
      }
    }, { threshold: 0.1 })
    if (loaderRef.current) observer.observe(loaderRef.current)
    return () => observer.disconnect()
  }, [hasMore, loadingMore, loading, loadAssets])

  const handleSearch = (e) => {
    e.preventDefault()
    setSearch(searchInput)
  }

  const handleCategoryChange = (cat) => {
    setCategory(cat)
    setSearchParams(cat !== 'all' ? { category: cat } : {})
  }

  return (
    <div className="pt-24 pb-20 px-4 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <p className="font-mono text-xs text-cyber-cyan tracking-widest mb-2">[ DIGITAL EXCHANGE ]</p>
        <h1 className="font-display text-4xl font-black text-white">MARKETPLACE</h1>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="relative mb-6">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-cyber-purple" />
        <input
          type="text"
          value={searchInput}
          onChange={e => setSearchInput(e.target.value)}
          placeholder="Search assets, creators, tags..."
          className="input-neon pl-11 pr-32"
        />
        <button type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 btn-neon btn-solid-purple px-4 py-1.5 text-xs">
          Search
        </button>
      </form>

      {/* Active filters */}
      {(search || category !== 'all') && (
        <div className="flex flex-wrap gap-2 mb-4">
          {search && (
            <span className="flex items-center gap-1 px-3 py-1 bg-cyber-purple/10 border border-cyber-purple/30 rounded text-xs text-cyber-purple font-mono">
              "{search}" <button onClick={() => { setSearch(''); setSearchInput('') }}><X size={10} /></button>
            </span>
          )}
          {category !== 'all' && (
            <span className="flex items-center gap-1 px-3 py-1 bg-cyber-cyan/10 border border-cyber-cyan/30 rounded text-xs text-cyber-cyan font-mono">
              {category} <button onClick={() => handleCategoryChange('all')}><X size={10} /></button>
            </span>
          )}
        </div>
      )}

      <div className="flex gap-6">
        {/* Sidebar */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 220, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="hidden lg:block shrink-0 overflow-hidden"
            >
              <div className="glass rounded p-4 sticky top-24 space-y-6">
                {/* Categories */}
                <div>
                  <h3 className="font-mono text-[10px] text-cyber-cyan tracking-widest uppercase mb-3">Categories</h3>
                  <div className="space-y-1">
                    {CATEGORIES.map(cat => (
                      <button
                        key={cat.id}
                        onClick={() => handleCategoryChange(cat.id)}
                        className={`w-full flex items-center gap-2 px-3 py-2 rounded text-sm text-left transition-all
                          ${category === cat.id
                            ? 'bg-cyber-purple/15 border border-cyber-purple/30 text-cyber-purple'
                            : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                      >
                        {cat.icon && <cat.icon size={13} style={{ color: category === cat.id ? cat.color : undefined }} />}
                        <span className="font-body">{cat.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sort */}
                <div>
                  <h3 className="font-mono text-[10px] text-cyber-cyan tracking-widest uppercase mb-3">Sort By</h3>
                  <div className="space-y-1">
                    {SORT_OPTIONS.map(opt => (
                      <button
                        key={opt.id}
                        onClick={() => setSortBy(opt.id)}
                        className={`w-full text-left px-3 py-2 rounded text-sm transition-all font-body
                          ${sortBy === opt.id
                            ? 'bg-cyber-cyan/10 border border-cyber-cyan/20 text-cyber-cyan'
                            : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price Range */}
                <div>
                  <h3 className="font-mono text-[10px] text-cyber-cyan tracking-widest uppercase mb-3">Price Range</h3>
                  <div className="flex gap-2">
                    <input type="number" placeholder="Min" min="0"
                      value={priceRange.min}
                      onChange={e => setPriceRange(p => ({ ...p, min: e.target.value }))}
                      className="input-neon text-xs px-2 py-1.5 w-1/2" />
                    <input type="number" placeholder="Max" min="0"
                      value={priceRange.max}
                      onChange={e => setPriceRange(p => ({ ...p, max: e.target.value }))}
                      className="input-neon text-xs px-2 py-1.5 w-1/2" />
                  </div>
                  <label className="flex items-center gap-2 mt-3 cursor-pointer">
                    <input type="checkbox" className="accent-cyber-purple" />
                    <span className="text-xs text-gray-400 font-body">Free only</span>
                  </label>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Main Grid */}
        <div className="flex-1 min-w-0">
          {/* Toolbar */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className={`hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded border text-xs font-mono transition-all
                  ${sidebarOpen ? 'border-cyber-purple/40 text-cyber-purple bg-cyber-purple/5' : 'border-cyber-border text-gray-500 hover:border-cyber-purple/30'}`}
              >
                <SlidersHorizontal size={12} /> Filters
              </button>
              <span className="font-mono text-xs text-gray-500">
                {loading ? '...' : `${assets.length} assets`}
              </span>
            </div>

            {/* Mobile sort */}
            <div className="relative lg:hidden">
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                className="input-neon text-xs py-1.5 px-3 pr-8 appearance-none cursor-pointer"
              >
                {SORT_OPTIONS.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
              </select>
              <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-cyber-purple pointer-events-none" />
            </div>
          </div>

          {/* Mobile Category Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-4 lg:hidden scrollbar-hide">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => handleCategoryChange(cat.id)}
                className={`shrink-0 px-3 py-1.5 rounded border text-xs font-mono transition-all whitespace-nowrap
                  ${category === cat.id ? 'border-cyber-purple/50 text-cyber-purple bg-cyber-purple/10' : 'border-cyber-border text-gray-500'}`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: PAGE_SIZE }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : assets.length === 0 ? (
            <div className="text-center py-24">
              <div className="text-5xl mb-4 opacity-20">⬡</div>
              <p className="font-mono text-gray-500 text-sm mb-2">NO ASSETS FOUND</p>
              <p className="text-xs text-gray-600">Try adjusting your search or filters</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                {assets.map((asset, i) => <AssetCard key={asset.id} asset={asset} index={i} />)}
              </div>
              {/* Infinite scroll trigger */}
              <div ref={loaderRef} className="py-8 flex justify-center">
                {loadingMore && (
                  <div className="flex items-center gap-2 font-mono text-xs text-cyber-purple">
                    <div className="w-4 h-4 border border-t-cyber-purple border-r-cyber-cyan border-b-cyber-pink border-l-transparent rounded-full animate-spin" />
                    Loading more...
                  </div>
                )}
                {!hasMore && assets.length > 0 && (
                  <p className="font-mono text-xs text-gray-600">— END OF RESULTS —</p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
