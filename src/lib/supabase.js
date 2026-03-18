import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder_key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// ─── Auth ──────────────────────────────────────────────────────────────────
export const signUpWithEmail = async (email, password, username) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { username } },
  })
  if (error) throw error
  if (data.user) {
    await supabase.from('profiles').upsert({
      id: data.user.id,
      username,
      email,
      created_at: new Date().toISOString(),
    })
  }
  return data
}

export const signInWithEmail = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export const signInWithGoogle = async () => {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}/auth/callback` },
  })
  if (error) throw error
  return data
}

export const signOut = async () => {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export const getCurrentUser = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

// ─── Profiles ─────────────────────────────────────────────────────────────
export const getProfile = async (userId) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  if (error) throw error
  return data
}

export const updateProfile = async (userId, updates) => {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single()
  if (error) throw error
  return data
}

// ─── Assets ───────────────────────────────────────────────────────────────
export const getAssets = async ({ category, search, sortBy = 'newest', page = 0, limit = 12 } = {}) => {
  let query = supabase
    .from('assets')
    .select(`*, profiles(username, avatar_url), reviews(rating)`)
    .range(page * limit, (page + 1) * limit - 1)

  if (category && category !== 'all') query = query.eq('category', category)
  if (search) query = query.ilike('title', `%${search}%`)

  if (sortBy === 'newest') query = query.order('created_at', { ascending: false })
  else if (sortBy === 'price_asc') query = query.order('price', { ascending: true })
  else if (sortBy === 'price_desc') query = query.order('price', { ascending: false })

  const { data, error } = await query
  if (error) throw error
  return data || []
}

export const getAsset = async (id) => {
  const { data, error } = await supabase
    .from('assets')
    .select(`*, profiles(id, username, avatar_url, bio), reviews(*, profiles(username, avatar_url))`)
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}

export const createAsset = async (asset) => {
  const { data, error } = await supabase
    .from('assets')
    .insert(asset)
    .select()
    .single()
  if (error) throw error
  return data
}

export const deleteAsset = async (id, userId) => {
  const { error } = await supabase
    .from('assets')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)
  if (error) throw error
}

export const uploadFile = async (file, bucket = 'assets') => {
  const ext = file.name.split('.').pop()
  const name = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(name, file, { cacheControl: '3600', upsert: false })
  if (error) throw error
  const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(data.path)
  return publicUrl
}

// ─── Purchases ────────────────────────────────────────────────────────────
export const purchaseAsset = async (userId, assetId) => {
  const { data, error } = await supabase
    .from('purchases')
    .insert({ user_id: userId, asset_id: assetId })
    .select()
    .single()
  if (error) throw error
  return data
}

export const getMyPurchases = async (userId) => {
  const { data, error } = await supabase
    .from('purchases')
    .select(`*, assets(*, profiles(username, avatar_url))`)
    .eq('user_id', userId)
    .order('purchase_date', { ascending: false })
  if (error) throw error
  return data || []
}

export const checkOwnership = async (userId, assetId) => {
  const { data } = await supabase
    .from('purchases')
    .select('id')
    .eq('user_id', userId)
    .eq('asset_id', assetId)
    .maybeSingle()
  return !!data
}

// ─── Trades ───────────────────────────────────────────────────────────────
export const createTrade = async (trade) => {
  const { data, error } = await supabase
    .from('trades')
    .insert(trade)
    .select()
    .single()
  if (error) throw error
  return data
}

export const updateTradeStatus = async (tradeId, status) => {
  const { data, error } = await supabase
    .from('trades')
    .update({ status })
    .eq('id', tradeId)
    .select()
    .single()
  if (error) throw error
  return data
}

export const getMyTrades = async (userId) => {
  const { data, error } = await supabase
    .from('trades')
    .select(`
      *,
      offered_asset:assets!trades_offered_asset_id_fkey(*, profiles(username)),
      requested_asset:assets!trades_requested_asset_id_fkey(*, profiles(username)),
      sender:profiles!trades_sender_id_fkey(username, avatar_url),
      receiver:profiles!trades_receiver_id_fkey(username, avatar_url)
    `)
    .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

// ─── Reviews ──────────────────────────────────────────────────────────────
export const createReview = async (review) => {
  const { data, error } = await supabase
    .from('reviews')
    .upsert(review, { onConflict: 'user_id,asset_id' })
    .select()
    .single()
  if (error) throw error
  return data
}

export const getReviews = async (assetId) => {
  const { data, error } = await supabase
    .from('reviews')
    .select(`*, profiles(username, avatar_url)`)
    .eq('asset_id', assetId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

// ─── Wishlist ─────────────────────────────────────────────────────────────
export const toggleWishlist = async (userId, assetId) => {
  const { data: existing } = await supabase
    .from('wishlists')
    .select('id')
    .eq('user_id', userId)
    .eq('asset_id', assetId)
    .maybeSingle()

  if (existing) {
    await supabase.from('wishlists').delete().eq('id', existing.id)
    return false
  } else {
    await supabase.from('wishlists').insert({ user_id: userId, asset_id: assetId })
    return true
  }
}

export const getWishlist = async (userId) => {
  const { data, error } = await supabase
    .from('wishlists')
    .select(`*, assets(*, profiles(username, avatar_url))`)
    .eq('user_id', userId)
  if (error) throw error
  return data || []
}

// ─── Cart (local state + DB) ───────────────────────────────────────────────
export const getCart = async (userId) => {
  const { data, error } = await supabase
    .from('cart_items')
    .select(`*, assets(*, profiles(username, avatar_url))`)
    .eq('user_id', userId)
  if (error) throw error
  return data || []
}

export const addToCart = async (userId, assetId) => {
  const { error } = await supabase
    .from('cart_items')
    .upsert({ user_id: userId, asset_id: assetId }, { onConflict: 'user_id,asset_id' })
  if (error) throw error
}

export const removeFromCart = async (userId, assetId) => {
  const { error } = await supabase
    .from('cart_items')
    .delete()
    .eq('user_id', userId)
    .eq('asset_id', assetId)
  if (error) throw error
}

// ─── Seller Stats ─────────────────────────────────────────────────────────
export const getSellerStats = async (userId) => {
  const [assetsRes, purchasesRes] = await Promise.all([
    supabase.from('assets').select('id, price, title, created_at').eq('user_id', userId),
    supabase.from('purchases').select('asset_id, purchase_date, assets(price, user_id)').eq('assets.user_id', userId),
  ])
  const assets = assetsRes.data || []
  const purchases = purchasesRes.data || []
  const earnings = purchases.reduce((sum, p) => sum + (p.assets?.price || 0), 0)
  return { totalAssets: assets.length, totalSales: purchases.length, earnings }
}
