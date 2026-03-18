import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { User, Edit2, Calendar, Package, Star } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { getAssets, updateProfile } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import AssetCard from '@/components/marketplace/AssetCard'
import { SkeletonCard } from '@/components/ui/Skeleton'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { username } = useParams()
  const { user, profile: myProfile, refreshProfile } = useAuth()
  const [profile, setProfile] = useState(null)
  const [assets, setAssets] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [editForm, setEditForm] = useState({ username: '', bio: '' })
  const [saving, setSaving] = useState(false)

  const isOwn = myProfile?.username === username

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const { data } = await supabase.from('profiles').select('*').eq('username', username).single()
        if (!data) throw new Error('Profile not found')
        setProfile(data)
        setEditForm({ username: data.username, bio: data.bio || '' })
        // Load their assets
        const { data: assetsData } = await supabase
          .from('assets')
          .select(`*, profiles(username, avatar_url), reviews(rating)`)
          .eq('user_id', data.id)
          .order('created_at', { ascending: false })
        setAssets(assetsData || [])
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [username])

  const handleSave = async () => {
    setSaving(true)
    try {
      await updateProfile(user.id, { username: editForm.username, bio: editForm.bio })
      setProfile(p => ({ ...p, ...editForm }))
      setEditing(false)
      refreshProfile()
      toast.success('Profile updated!')
    } catch (e) {
      toast.error('Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return (
    <div className="pt-28 px-4 max-w-5xl mx-auto">
      <div className="glass rounded p-8 animate-pulse mb-8">
        <div className="flex gap-5">
          <div className="w-20 h-20 rounded-full bg-cyber-border" />
          <div className="flex-1 space-y-3">
            <div className="h-5 bg-cyber-border rounded w-1/4" />
            <div className="h-4 bg-cyber-border rounded w-1/2" />
          </div>
        </div>
      </div>
    </div>
  )

  if (!profile) return (
    <div className="pt-28 text-center px-4">
      <p className="font-mono text-gray-500">Profile not found</p>
    </div>
  )

  const avgRating = assets.length > 0
    ? (assets.flatMap(a => a.reviews || []).reduce((s, r) => s + r.rating, 0)
      / Math.max(assets.flatMap(a => a.reviews || []).length, 1)).toFixed(1)
    : null

  return (
    <div className="pt-24 pb-20 px-4 max-w-5xl mx-auto">
      {/* Profile Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded p-8 mb-10"
      >
        <div className="flex flex-col md:flex-row items-start gap-6">
          {/* Avatar */}
          <div className="relative">
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt=""
                className="w-20 h-20 rounded-full border-2 border-cyber-purple/40 object-cover" />
            ) : (
              <div className="w-20 h-20 rounded-full bg-cyber-purple/10 border-2 border-cyber-purple/30
                flex items-center justify-center">
                <User size={36} className="text-cyber-purple" />
              </div>
            )}
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-cyber-cyan border-2 border-cyber-bg" />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            {editing ? (
              <div className="space-y-3">
                <input
                  type="text"
                  value={editForm.username}
                  onChange={e => setEditForm(f => ({ ...f, username: e.target.value }))}
                  className="input-neon font-display text-lg"
                  placeholder="Username"
                />
                <textarea
                  value={editForm.bio}
                  onChange={e => setEditForm(f => ({ ...f, bio: e.target.value }))}
                  className="input-neon resize-none text-sm"
                  rows={2}
                  placeholder="Bio..."
                />
                <div className="flex gap-2">
                  <button onClick={handleSave} disabled={saving} className="btn-neon btn-solid-purple text-xs px-4 py-2">
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button onClick={() => setEditing(false)} className="btn-neon btn-purple text-xs px-4 py-2">
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="font-display text-2xl font-bold text-white">@{profile.username}</h1>
                  {isOwn && (
                    <button onClick={() => setEditing(true)}
                      className="btn-neon btn-purple text-xs px-3 py-1.5 flex items-center gap-1">
                      <Edit2 size={11} /> Edit
                    </button>
                  )}
                </div>
                {profile.bio && (
                  <p className="font-body text-gray-400 mt-2 max-w-lg">{profile.bio}</p>
                )}
                <div className="flex flex-wrap gap-4 mt-3">
                  <span className="flex items-center gap-1 font-mono text-xs text-gray-500">
                    <Calendar size={11} /> Joined {new Date(profile.created_at).toLocaleDateString()}
                  </span>
                  <span className="flex items-center gap-1 font-mono text-xs text-gray-500">
                    <Package size={11} /> {assets.length} assets
                  </span>
                  {avgRating && (
                    <span className="flex items-center gap-1 font-mono text-xs text-yellow-400">
                      <Star size={11} fill="#ffd700" /> {avgRating} avg rating
                    </span>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </motion.div>

      {/* Assets */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-xl font-bold text-white">
            {isOwn ? 'Your Assets' : `Assets by @${profile.username}`}
          </h2>
          {isOwn && (
            <Link to="/upload" className="btn-neon btn-purple text-xs">+ Upload</Link>
          )}
        </div>

        {assets.length === 0 ? (
          <div className="text-center py-20">
            <p className="font-mono text-gray-600 text-sm">No assets uploaded yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {assets.map((asset, i) => <AssetCard key={asset.id} asset={asset} index={i} />)}
          </div>
        )}
      </div>
    </div>
  )
}
