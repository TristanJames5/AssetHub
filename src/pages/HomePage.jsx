import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Zap, ArrowRight, Image, Gamepad2, FileText, FolderOpen, TrendingUp, Shield, Cpu } from 'lucide-react'
import { getAssets } from '@/lib/supabase'
import AssetCard from '@/components/marketplace/AssetCard'
import { SkeletonCard } from '@/components/ui/Skeleton'

const CATEGORIES = [
  { id: 'photos', label: 'Photos', icon: Image, color: '#00f5ff', desc: 'High-res imagery' },
  { id: 'game-assets', label: 'Game Assets', icon: Gamepad2, color: '#b44fff', desc: 'Sprites, 3D, FX' },
  { id: 'templates', label: 'Templates', icon: FileText, color: '#ff2d8a', desc: 'UI kits, themes' },
  { id: 'files', label: 'Files', icon: FolderOpen, color: '#ffd700', desc: 'Docs, scripts, data' },
]

const FEATURES = [
  { icon: Zap, label: 'Instant Download', desc: 'Get your assets immediately after purchase' },
  { icon: Shield, label: 'Secure Trades', desc: 'Safe peer-to-peer asset exchange system' },
  { icon: TrendingUp, label: 'Earn Crypto', desc: 'Monetize your digital creations' },
  { icon: Cpu, label: 'AI-Curated', desc: 'Smart recommendations for your workflow' },
]

// Particle background
const Particles = () => {
  const count = 40
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-px h-px bg-cyber-cyan rounded-full"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            opacity: Math.random() * 0.5 + 0.1,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.1, 0.6, 0.1],
          }}
          transition={{
            duration: 3 + Math.random() * 4,
            repeat: Infinity,
            delay: Math.random() * 4,
          }}
        />
      ))}
    </div>
  )
}

export default function HomePage() {
  const [featured, setFeatured] = useState([])
  const [loading, setLoading] = useState(true)
  const [glitchActive, setGlitchActive] = useState(false)

  useEffect(() => {
    getAssets({ sortBy: 'newest', limit: 8 })
      .then(setFeatured)
      .catch(console.error)
      .finally(() => setLoading(false))

    const interval = setInterval(() => {
      setGlitchActive(true)
      setTimeout(() => setGlitchActive(false), 300)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="pt-20">
      {/* ─── Hero ─────────────────────────────────────────────────── */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        <Particles />

        {/* Radial glow behind */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[600px] h-[600px] rounded-full bg-cyber-purple/5 blur-3xl" />
          <div className="absolute w-[400px] h-[400px] rounded-full bg-cyber-cyan/4 blur-3xl" />
        </div>

        {/* Scan line */}
        <motion.div
          className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyber-cyan/30 to-transparent"
          animate={{ y: ['-100vh', '100vh'] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
        />

        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 glass border border-cyber-cyan/20 rounded-full px-4 py-1.5 mb-8"
          >
            <span className="w-2 h-2 rounded-full bg-cyber-cyan animate-pulse" />
            <span className="font-mono text-xs text-cyber-cyan tracking-widest">SYSTEM ONLINE — v1.0.0</span>
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className={`font-display font-black text-5xl md:text-7xl lg:text-8xl leading-tight mb-6
              ${glitchActive ? 'animate-glitch' : ''}`}
          >
            <span className="gradient-text">ASSET</span>
            <br />
            <span className="text-white" style={{ textShadow: '0 0 40px rgba(180,79,255,0.4)' }}>HUB</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="font-body text-lg md:text-xl text-gray-400 mb-10 max-w-2xl mx-auto"
          >
            The premier cyberpunk digital marketplace. Upload, buy, sell, and trade
            premium digital assets in the neon-lit future.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex flex-wrap items-center justify-center gap-4"
          >
            <Link to="/marketplace" className="btn-neon btn-solid-purple px-8 py-3 text-sm">
              <Zap size={14} /> Explore Market
            </Link>
            <Link to="/upload" className="btn-neon btn-cyan px-8 py-3 text-sm">
              Upload Asset <ArrowRight size={14} />
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="flex flex-wrap justify-center gap-8 mt-16"
          >
            {[
              { label: 'Assets', value: '12K+' },
              { label: 'Creators', value: '3.4K' },
              { label: 'Downloads', value: '89K' },
            ].map(stat => (
              <div key={stat.label} className="text-center">
                <div className="font-display text-2xl font-bold gradient-text">{stat.value}</div>
                <div className="font-mono text-xs text-gray-500 tracking-widest mt-1">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── Categories ───────────────────────────────────────────── */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <p className="font-mono text-xs text-cyber-cyan tracking-widest mb-3">[ BROWSE BY TYPE ]</p>
            <h2 className="font-display text-3xl font-bold text-white">CATEGORIES</h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {CATEGORIES.map((cat, i) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Link to={`/marketplace?category=${cat.id}`}
                  className="glass-card rounded p-6 flex flex-col items-center gap-3 text-center cursor-pointer group block"
                  style={{ '--cat-color': cat.color }}>
                  <div className="w-12 h-12 rounded flex items-center justify-center transition-all group-hover:scale-110"
                    style={{ background: `${cat.color}15`, border: `1px solid ${cat.color}30` }}>
                    <cat.icon size={22} style={{ color: cat.color }} />
                  </div>
                  <div>
                    <div className="font-display text-sm font-bold text-white">{cat.label}</div>
                    <div className="font-body text-xs text-gray-500 mt-0.5">{cat.desc}</div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Featured Assets ──────────────────────────────────────── */}
      <section className="py-10 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-10">
            <div>
              <p className="font-mono text-xs text-cyber-purple tracking-widest mb-2">[ LATEST DROPS ]</p>
              <h2 className="font-display text-3xl font-bold text-white">FEATURED ASSETS</h2>
            </div>
            <Link to="/marketplace" className="btn-neon btn-purple hidden md:flex items-center gap-2">
              View All <ArrowRight size={12} />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {loading
              ? Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
              : featured.length > 0
                ? featured.map((asset, i) => <AssetCard key={asset.id} asset={asset} index={i} />)
                : (
                  <div className="col-span-full text-center py-20">
                    <p className="font-mono text-gray-500 text-sm">No assets found. Be the first to upload!</p>
                    <Link to="/upload" className="btn-neon btn-solid-purple mt-6 inline-flex">
                      Upload Asset
                    </Link>
                  </div>
                )
            }
          </div>
        </div>
      </section>

      {/* ─── Features ─────────────────────────────────────────────── */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((feat, i) => (
              <motion.div
                key={feat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card rounded p-6"
              >
                <div className="w-10 h-10 rounded bg-cyber-purple/10 border border-cyber-purple/20 flex items-center justify-center mb-4">
                  <feat.icon size={18} className="text-cyber-purple" />
                </div>
                <h3 className="font-display text-sm font-bold text-white mb-2">{feat.label}</h3>
                <p className="font-body text-xs text-gray-500 leading-relaxed">{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA Banner ───────────────────────────────────────────── */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="animated-border rounded-lg">
            <div className="glass rounded-lg p-10 text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-cyber-purple/5 via-transparent to-cyber-cyan/5" />
              <div className="relative z-10">
                <p className="font-mono text-xs text-cyber-cyan tracking-widest mb-4">[ JOIN THE NETWORK ]</p>
                <h2 className="font-display text-3xl md:text-4xl font-black gradient-text mb-4">
                  START SELLING TODAY
                </h2>
                <p className="font-body text-gray-400 mb-8 max-w-lg mx-auto">
                  Join thousands of creators monetizing their digital assets on the most
                  advanced marketplace platform.
                </p>
                <div className="flex flex-wrap justify-center gap-4">
                  <Link to="/auth" className="btn-neon btn-solid-purple px-8 py-3">
                    <Zap size={14} /> Get Started
                  </Link>
                  <Link to="/marketplace" className="btn-neon btn-cyan px-8 py-3">
                    Browse Assets
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
