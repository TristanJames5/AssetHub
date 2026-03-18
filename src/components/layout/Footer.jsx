import { Link } from 'react-router-dom'
import { Zap, Github, Twitter, Globe } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-cyber-purple/10 mt-20">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 border border-cyber-purple/60 rounded flex items-center justify-center bg-cyber-purple/10">
                <Zap size={14} className="text-cyber-purple" />
              </div>
              <span className="font-display text-sm font-bold gradient-text">AssetHub</span>
            </div>
            <p className="text-gray-500 text-sm max-w-xs">
              The premier cyberpunk digital marketplace. Upload, buy, sell, and trade
              premium digital assets in the neon future.
            </p>
            <div className="flex gap-3 mt-4">
              {[Github, Twitter, Globe].map((Icon, i) => (
                <button key={i} className="w-8 h-8 border border-cyber-purple/20 rounded flex items-center justify-center
                  text-gray-500 hover:text-cyber-cyan hover:border-cyber-cyan/40 transition-all">
                  <Icon size={14} />
                </button>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-mono text-xs text-cyber-cyan tracking-widest uppercase mb-4">Platform</h4>
            <div className="flex flex-col gap-2">
              {[['/', 'Home'], ['/marketplace', 'Marketplace'], ['/upload', 'Upload Asset']].map(([to, label]) => (
                <Link key={to} to={to} className="text-sm text-gray-500 hover:text-cyber-purple transition-colors">{label}</Link>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-mono text-xs text-cyber-cyan tracking-widest uppercase mb-4">Support</h4>
            <div className="flex flex-col gap-2">
              {['Documentation', 'API Reference', 'Community', 'Contact'].map(item => (
                <span key={item} className="text-sm text-gray-500 hover:text-cyber-purple cursor-pointer transition-colors">{item}</span>
              ))}
            </div>
          </div>
        </div>
        <div className="border-t border-cyber-purple/10 mt-8 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-mono text-xs text-gray-600 tracking-widest">
            © 2025 ASSETHUB — ALL RIGHTS RESERVED
          </p>
          <p className="font-mono text-xs text-gray-700 tracking-widest">
            [SYSTEM ONLINE] v1.0.0
          </p>
        </div>
      </div>
    </footer>
  )
}
