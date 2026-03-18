import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, Mail, Lock, User, Eye, EyeOff, Chrome } from 'lucide-react'
import { signUpWithEmail, signInWithEmail, signInWithGoogle } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import toast from 'react-hot-toast'

export default function AuthPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState('login')  // 'login' | 'signup'
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [form, setForm] = useState({ email: '', password: '', username: '' })

  useEffect(() => { if (user) navigate('/') }, [user])

  const update = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (mode === 'signup') {
        if (!form.username.trim()) throw new Error('Username is required')
        await signUpWithEmail(form.email, form.password, form.username)
        toast.success('Account created! Check your email to verify.')
      } else {
        await signInWithEmail(form.email, form.password)
        toast.success('Welcome back!')
        navigate('/')
      }
    } catch (err) {
      toast.error(err.message || 'Authentication failed')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogle = async () => {
    setGoogleLoading(true)
    try {
      await signInWithGoogle()
      // Redirect happens via Supabase OAuth
    } catch (err) {
      toast.error(err.message || 'Google sign-in failed')
      setGoogleLoading(false)
    }
  }

  return (
    <div className="min-h-screen pt-20 flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-cyber-purple/6 blur-3xl" />
        <div className="absolute top-1/2 left-1/4 w-[300px] h-[300px] rounded-full bg-cyber-cyan/4 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-[200px] h-[200px] rounded-full bg-cyber-pink/4 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 mx-auto mb-4 border border-cyber-purple/60 rounded-lg flex items-center justify-center
            bg-cyber-purple/10 shadow-[0_0_30px_rgba(180,79,255,0.3)]">
            <Zap size={28} className="text-cyber-purple" />
          </div>
          <h1 className="font-display text-2xl font-bold gradient-text">AssetHub</h1>
          <p className="font-mono text-xs text-gray-500 mt-1 tracking-widest">
            {mode === 'login' ? 'SIGN IN TO CONTINUE' : 'CREATE ACCOUNT'}
          </p>
        </div>

        {/* Card */}
        <div className="animated-border rounded-lg">
          <div className="glass rounded-lg p-8">
            {/* Mode Toggle */}
            <div className="flex p-1 bg-cyber-bg rounded border border-cyber-border mb-6">
              {['login', 'signup'].map(m => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`flex-1 py-2 rounded text-xs font-mono tracking-widest uppercase transition-all
                    ${mode === m ? 'bg-cyber-purple/20 text-cyber-purple border border-cyber-purple/40' : 'text-gray-500 hover:text-gray-300'}`}
                >
                  {m === 'login' ? 'Sign In' : 'Sign Up'}
                </button>
              ))}
            </div>

            {/* Google OAuth */}
            <button
              onClick={handleGoogle}
              disabled={googleLoading}
              className="w-full flex items-center justify-center gap-3 py-3 mb-5 rounded border border-cyber-cyan/30
                bg-cyber-cyan/5 text-cyber-cyan font-mono text-sm tracking-widest uppercase
                hover:border-cyber-cyan/60 hover:bg-cyber-cyan/10 hover:shadow-[0_0_20px_rgba(0,245,255,0.15)]
                transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {googleLoading ? (
                <div className="w-4 h-4 border border-t-cyber-cyan border-r-cyber-cyan/50 border-b-cyber-cyan/20 border-l-transparent rounded-full animate-spin" />
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
              )}
              Continue with Google
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="flex-1 h-px bg-cyber-border" />
              <span className="font-mono text-[10px] text-gray-600 tracking-widest">OR</span>
              <div className="flex-1 h-px bg-cyber-border" />
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <AnimatePresence>
                {mode === 'signup' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <label className="block font-mono text-[10px] text-cyber-cyan tracking-widest uppercase mb-1.5">
                      Username
                    </label>
                    <div className="relative">
                      <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-cyber-purple/50" />
                      <input
                        type="text"
                        value={form.username}
                        onChange={update('username')}
                        placeholder="cyber_creator"
                        required={mode === 'signup'}
                        className="input-neon pl-9"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label className="block font-mono text-[10px] text-cyber-cyan tracking-widest uppercase mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-cyber-purple/50" />
                  <input
                    type="email"
                    value={form.email}
                    onChange={update('email')}
                    placeholder="you@domain.com"
                    required
                    className="input-neon pl-9"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] text-cyber-cyan tracking-widest uppercase mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-cyber-purple/50" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={form.password}
                    onChange={update('password')}
                    placeholder="••••••••••"
                    required
                    minLength={6}
                    className="input-neon pl-9 pr-10"
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-cyber-purple transition-colors">
                    {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading}
                className="btn-neon btn-solid-purple w-full justify-center py-3 text-sm mt-2">
                {loading ? (
                  <div className="w-4 h-4 border border-t-white border-r-white/50 border-b-white/20 border-l-transparent rounded-full animate-spin" />
                ) : mode === 'login' ? (
                  <><Zap size={14} /> Sign In</>
                ) : (
                  <><Zap size={14} /> Create Account</>
                )}
              </button>
            </form>

            <p className="text-center font-mono text-xs text-gray-600 mt-5">
              {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
              <button onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
                className="text-cyber-cyan hover:glow-cyan transition-all">
                {mode === 'login' ? 'Sign Up' : 'Sign In'}
              </button>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
