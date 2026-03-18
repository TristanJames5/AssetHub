import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { LayoutDashboard, Package, ShoppingBag, RefreshCw, TrendingUp, Trash2, Check, X, Plus, User } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import {
  getAssets, getMyPurchases, getMyTrades, getSellerStats,
  deleteAsset, updateTradeStatus, createTrade
} from '@/lib/supabase'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import toast from 'react-hot-toast'

const TABS = [
  { id: 'overview', label: 'Overview', icon: TrendingUp },
  { id: 'assets', label: 'My Assets', icon: Package },
  { id: 'purchases', label: 'Purchases', icon: ShoppingBag },
  { id: 'trades', label: 'Trades', icon: RefreshCw },
]

const StatCard = ({ label, value, color = '#b44fff', suffix = '' }) => (
  <div className="glass-card rounded p-5">
    <p className="font-mono text-[10px] text-gray-500 tracking-widest uppercase mb-2">{label}</p>
    <p className="font-display text-2xl font-bold" style={{ color }}>
      {value}{suffix}
    </p>
  </div>
)

export default function DashboardPage() {
  const { user, profile } = useAuth()
  const [searchParams] = useSearchParams()
  const [tab, setTab] = useState('overview')
  const [myAssets, setMyAssets] = useState([])
  const [purchases, setPurchases] = useState([])
  const [trades, setTrades] = useState([])
  const [stats, setStats] = useState({ totalAssets: 0, totalSales: 0, earnings: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (searchParams.get('trade')) setTab('trades')
  }, [searchParams])

  useEffect(() => {
    if (!user) return
    const load = async () => {
      setLoading(true)
      try {
        const [a, p, t, s] = await Promise.all([
          getAssets({ userId: user.id }),
          getMyPurchases(user.id),
          getMyTrades(user.id),
          getSellerStats(user.id),
        ])
        setMyAssets(a.filter(a => a.user_id === user.id))
        setPurchases(p)
        setTrades(t)
        setStats(s)
      } catch (e) { console.error(e) }
      finally { setLoading(false) }
    }
    load()
  }, [user])

  const handleDeleteAsset = async (assetId) => {
    if (!confirm('Delete this asset?')) return
    await deleteAsset(assetId, user.id)
    setMyAssets(prev => prev.filter(a => a.id !== assetId))
    toast.success('Asset deleted')
  }

  const handleTrade = async (tradeId, status) => {
    await updateTradeStatus(tradeId, status)
    setTrades(prev => prev.map(t => t.id === tradeId ? { ...t, status } : t))
    toast.success(`Trade ${status}`)
  }

  // Mock chart data
  const chartData = Array.from({ length: 7 }, (_, i) => ({
    day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
    revenue: Math.floor(Math.random() * 200),
    sales: Math.floor(Math.random() * 10),
  }))

  return (
    <div className="pt-24 pb-20 px-4 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <p className="font-mono text-xs text-cyber-cyan tracking-widest mb-2">[ CONTROL CENTER ]</p>
          <h1 className="font-display text-4xl font-black text-white">DASHBOARD</h1>
          {profile && (
            <p className="font-mono text-sm text-gray-500 mt-1">@{profile.username}</p>
          )}
        </div>
        <Link to="/upload" className="btn-neon btn-solid-purple hidden md:flex items-center gap-2">
          <Plus size={14} /> New Asset
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-cyber-border mb-8 overflow-x-auto">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 px-4 py-3 font-mono text-xs tracking-widest uppercase whitespace-nowrap transition-all border-b-2 -mb-px
              ${tab === t.id ? 'border-cyber-purple text-cyber-purple' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
          >
            <t.icon size={12} /> {t.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* ─ Overview ─ */}
        {tab === 'overview' && (
          <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <StatCard label="Total Assets" value={stats.totalAssets} color="#b44fff" />
              <StatCard label="Total Sales" value={stats.totalSales} color="#00f5ff" />
              <StatCard label="Earnings" value={`$${stats.earnings.toFixed(2)}`} color="#ffd700" />
              <StatCard label="Purchases" value={purchases.length} color="#ff2d8a" />
            </div>

            <div className="glass rounded p-6">
              <h3 className="font-mono text-xs text-cyber-cyan tracking-widest uppercase mb-6">Revenue (Last 7 Days)</h3>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#b44fff" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#b44fff" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" tick={{ fill: '#555', fontSize: 10, fontFamily: 'Share Tech Mono' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#555', fontSize: 10, fontFamily: 'Share Tech Mono' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: '#0a0a1a', border: '1px solid rgba(180,79,255,0.3)', borderRadius: 4, fontFamily: 'Share Tech Mono', fontSize: 11 }}
                    labelStyle={{ color: '#00f5ff' }}
                    itemStyle={{ color: '#b44fff' }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#b44fff" strokeWidth={2} fill="url(#revGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}

        {/* ─ My Assets ─ */}
        {tab === 'assets' && (
          <motion.div key="assets" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="glass-card rounded aspect-video animate-pulse" />
                ))}
              </div>
            ) : myAssets.length === 0 ? (
              <div className="text-center py-20">
                <p className="font-mono text-gray-500 text-sm mb-4">You haven't uploaded any assets yet</p>
                <Link to="/upload" className="btn-neon btn-solid-purple inline-flex">
                  <Plus size={14} /> Upload First Asset
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {myAssets.map(asset => (
                  <div key={asset.id} className="glass-card rounded overflow-hidden group">
                    <div className="relative aspect-video bg-cyber-panel">
                      {asset.thumbnail_url
                        ? <img src={asset.thumbnail_url} alt="" className="w-full h-full object-cover" />
                        : <div className="w-full h-full flex items-center justify-center text-2xl opacity-10">⬡</div>
                      }
                      <div className="absolute inset-0 bg-cyber-bg/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <Link to={`/asset/${asset.id}`} className="btn-neon btn-cyan text-xs px-3 py-1.5">View</Link>
                        <button onClick={() => handleDeleteAsset(asset.id)} className="btn-neon btn-pink text-xs px-2 py-1.5">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                    <div className="p-3">
                      <p className="font-body text-sm text-white font-semibold truncate">{asset.title}</p>
                      <div className="flex items-center justify-between mt-1">
                        <span className="font-mono text-xs text-gray-500">{asset.category}</span>
                        <span className="font-mono text-xs text-cyber-yellow">
                          {asset.price === 0 ? 'FREE' : `$${asset.price}`}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* ─ Purchases ─ */}
        {tab === 'purchases' && (
          <motion.div key="purchases" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {purchases.length === 0 ? (
              <div className="text-center py-20">
                <p className="font-mono text-gray-500 text-sm mb-4">No purchases yet</p>
                <Link to="/marketplace" className="btn-neon btn-cyan inline-flex">Browse Marketplace</Link>
              </div>
            ) : (
              <div className="space-y-3">
                {purchases.map(p => (
                  <div key={p.id} className="glass-card rounded p-4 flex items-center gap-4">
                    <div className="w-16 h-16 rounded overflow-hidden bg-cyber-panel shrink-0">
                      {p.assets?.thumbnail_url
                        ? <img src={p.assets.thumbnail_url} alt="" className="w-full h-full object-cover" />
                        : <div className="w-full h-full flex items-center justify-center text-xl opacity-10">⬡</div>
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-body font-semibold text-white truncate">{p.assets?.title}</p>
                      <p className="font-mono text-xs text-gray-500 mt-0.5">
                        by @{p.assets?.profiles?.username} · {new Date(p.purchase_date).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-cyber-yellow">
                        {p.assets?.price === 0 ? 'FREE' : `$${p.assets?.price}`}
                      </span>
                      {p.assets?.file_url && (
                        <a href={p.assets.file_url} download className="btn-neon btn-cyan text-xs px-3 py-1.5">
                          Download
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* ─ Trades ─ */}
        {tab === 'trades' && (
          <motion.div key="trades" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {trades.length === 0 ? (
              <div className="text-center py-20">
                <RefreshCw size={32} className="text-gray-700 mx-auto mb-4" />
                <p className="font-mono text-gray-500 text-sm">No trades yet</p>
                <p className="font-mono text-xs text-gray-700 mt-1">Visit an asset page to propose a trade</p>
              </div>
            ) : (
              <div className="space-y-3">
                {trades.map(trade => {
                  const isSender = trade.sender_id === user.id
                  return (
                    <div key={trade.id} className="glass rounded p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-3">
                            <RefreshCw size={12} className="text-cyber-purple" />
                            <span className="font-mono text-xs text-gray-400">
                              {isSender ? 'You offered' : `@${trade.sender?.username} offered`}
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-mono border
                              ${trade.status === 'pending' ? 'border-yellow-500/30 text-yellow-400 bg-yellow-500/5'
                                : trade.status === 'accepted' ? 'border-cyber-cyan/30 text-cyber-cyan bg-cyber-cyan/5'
                                : 'border-cyber-pink/30 text-cyber-pink bg-cyber-pink/5'
                              }`}>
                              {trade.status.toUpperCase()}
                            </span>
                          </div>
                          <div className="grid grid-cols-3 items-center gap-3">
                            {/* Offered */}
                            <div className="glass rounded p-2 text-center">
                              <div className="w-full aspect-video rounded overflow-hidden bg-cyber-panel mb-1">
                                {trade.offered_asset?.thumbnail_url
                                  ? <img src={trade.offered_asset.thumbnail_url} className="w-full h-full object-cover" alt="" />
                                  : <div className="w-full h-full flex items-center justify-center text-xs opacity-20">⬡</div>
                                }
                              </div>
                              <p className="font-body text-xs text-white truncate">{trade.offered_asset?.title}</p>
                            </div>
                            <div className="text-center font-mono text-xs text-cyber-purple">⇄</div>
                            {/* Requested */}
                            <div className="glass rounded p-2 text-center">
                              <div className="w-full aspect-video rounded overflow-hidden bg-cyber-panel mb-1">
                                {trade.requested_asset?.thumbnail_url
                                  ? <img src={trade.requested_asset.thumbnail_url} className="w-full h-full object-cover" alt="" />
                                  : <div className="w-full h-full flex items-center justify-center text-xs opacity-20">⬡</div>
                                }
                              </div>
                              <p className="font-body text-xs text-white truncate">{trade.requested_asset?.title}</p>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        {!isSender && trade.status === 'pending' && (
                          <div className="flex flex-col gap-2">
                            <button onClick={() => handleTrade(trade.id, 'accepted')} className="btn-neon btn-cyan text-xs px-3 py-1.5">
                              <Check size={12} /> Accept
                            </button>
                            <button onClick={() => handleTrade(trade.id, 'declined')} className="btn-neon btn-pink text-xs px-3 py-1.5">
                              <X size={12} /> Decline
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
