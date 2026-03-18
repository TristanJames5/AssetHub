import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [cart, setCart] = useState([])

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) fetchProfile(session.user.id)
      else setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        await fetchProfile(session.user.id)
        // Auto-create profile for OAuth users
        if (event === 'SIGNED_IN') {
          await ensureProfile(session.user)
        }
      } else {
        setProfile(null)
        setCart([])
        setLoading(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const ensureProfile = async (user) => {
    const { data } = await supabase.from('profiles').select('id').eq('id', user.id).maybeSingle()
    if (!data) {
      const username = user.user_metadata?.full_name?.replace(/\s+/g, '_').toLowerCase()
        || user.email?.split('@')[0]
        || `user_${user.id.slice(0, 6)}`
      await supabase.from('profiles').upsert({
        id: user.id,
        username,
        email: user.email,
        avatar_url: user.user_metadata?.avatar_url || null,
        created_at: new Date().toISOString(),
      })
    }
  }

  const fetchProfile = async (userId) => {
    try {
      const { data } = await supabase.from('profiles').select('*').eq('id', userId).single()
      setProfile(data)
    } catch (e) {
      console.error('Profile fetch error:', e)
    } finally {
      setLoading(false)
    }
  }

  const refreshProfile = () => user && fetchProfile(user.id)

  return (
    <AuthContext.Provider value={{ user, profile, loading, cart, setCart, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
