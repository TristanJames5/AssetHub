import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'

export default function AuthCallback() {
  const navigate = useNavigate()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) navigate('/')
      else navigate('/auth')
    })
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-2 border-t-cyber-purple border-r-cyber-cyan border-b-cyber-pink border-l-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="font-mono text-xs text-cyber-cyan tracking-widest">AUTHENTICATING...</p>
      </div>
    </div>
  )
}
