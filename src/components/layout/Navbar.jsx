import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ShoppingCart, Upload, User, LogOut, LayoutDashboard,
  Menu, X, Zap, Store, Home, Search
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { signOut } from '@/lib/supabase'
import toast from 'react-hot-toast'

const NavLink = ({ to, children, icon: Icon }) => {
  const location = useLocation()
  const active = location.pathname === to
  return (
    <Link
      to={to}
      className={`flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs tracking-widest uppercase transition-all duration-200 rounded-sm
        ${active
          ? 'text-cyber-cyan border border-cyber-cyan/40 bg-cyber-cyan/5 shadow-[0_0_12px_rgba(0,245,255,0.15)]'
          : 'text-gray-400 hover:text-cyber-purple border border-transparent hover:border-cyber-purple/30'
        }`}
    >
      {Icon && <Icon size={12} />}
      {children}
    </Link>
  )
}

export default function Navbar() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleSignOut = async () => {
    await signOut()
    toast.success('Signed out')
    navigate('/')
    setUserMenuOpen(false)
  }

  return (
    <motion.nav
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300
        ${scrolled ? 'glass border-b border-cyber-purple/20 py-2' : 'py-4 bg-transparent'}`}
    >
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 border border-cyber-purple/60 rounded flex items-center justify-center
            bg-cyber-purple/10 group-hover:shadow-[0_0_16px_rgba(180,79,255,0.4)] transition-all">
            <Zap size={16} className="text-cyber-purple" />
          </div>
          <span className="font-display text-base font-bold gradient-text">AssetHub</span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-1">
          <NavLink to="/" icon={Home}>Home</NavLink>
          <NavLink to="/marketplace" icon={Store}>Market</NavLink>
          {user && <NavLink to="/upload" icon={Upload}>Upload</NavLink>}
          {user && <NavLink to="/dashboard" icon={LayoutDashboard}>Dashboard</NavLink>}
        </div>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-2">
          {user ? (
            <>
              <Link to="/cart" className="relative p-2 text-gray-400 hover:text-cyber-cyan transition-colors">
                <ShoppingCart size={18} />
              </Link>
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 pl-1 pr-3 py-1 glass rounded border border-cyber-purple/20
                    hover:border-cyber-purple/40 transition-all"
                >
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="" className="w-7 h-7 rounded-full object-cover" />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-cyber-purple/20 flex items-center justify-center">
                      <User size={14} className="text-cyber-purple" />
                    </div>
                  )}
                  <span className="font-mono text-xs text-gray-300">
                    {profile?.username || user.email?.split('@')[0]}
                  </span>
                </button>
                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 w-48 glass rounded border border-cyber-purple/20 py-1 z-50"
                    >
                      <Link to={`/profile/${profile?.username}`}
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:text-cyber-purple hover:bg-cyber-purple/5 transition-colors">
                        <User size={14} /> Profile
                      </Link>
                      <Link to="/dashboard"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:text-cyber-cyan hover:bg-cyber-cyan/5 transition-colors">
                        <LayoutDashboard size={14} /> Dashboard
                      </Link>
                      <hr className="border-cyber-purple/10 my-1" />
                      <button onClick={handleSignOut}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-400 hover:text-cyber-pink hover:bg-cyber-pink/5 transition-colors">
                        <LogOut size={14} /> Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <Link to="/auth" className="btn-neon btn-solid-purple text-xs px-4 py-2">
              <Zap size={12} /> Connect
            </Link>
          )}
        </div>

        {/* Mobile Toggle */}
        <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden text-cyber-purple p-2">
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden glass border-t border-cyber-purple/20 overflow-hidden"
          >
            <div className="px-4 py-3 flex flex-col gap-2">
              {[
                { to: '/', label: 'Home', icon: Home },
                { to: '/marketplace', label: 'Marketplace', icon: Store },
                ...(user ? [
                  { to: '/upload', label: 'Upload', icon: Upload },
                  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
                  { to: '/cart', label: 'Cart', icon: ShoppingCart },
                ] : []),
              ].map(item => (
                <Link key={item.to} to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 py-2 font-mono text-xs text-gray-300 hover:text-cyber-cyan tracking-widest uppercase">
                  <item.icon size={14} className="text-cyber-cyan" />
                  {item.label}
                </Link>
              ))}
              {user
                ? <button onClick={handleSignOut} className="flex items-center gap-2 py-2 font-mono text-xs text-cyber-pink tracking-widest uppercase">
                    <LogOut size={14} /> Sign Out
                  </button>
                : <Link to="/auth" onClick={() => setMobileOpen(false)} className="btn-neon btn-solid-purple text-center mt-2">
                    Connect
                  </Link>
              }
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}
