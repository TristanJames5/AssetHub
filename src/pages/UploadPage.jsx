import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import { Upload, Image, X, Plus, Tag, DollarSign, FileText, Gamepad2, FolderOpen, Zap } from 'lucide-react'
import { createAsset, uploadFile } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import toast from 'react-hot-toast'

const CATEGORIES = [
  { id: 'photos', label: 'Photos', icon: Image, color: '#00f5ff' },
  { id: 'game-assets', label: 'Game Assets', icon: Gamepad2, color: '#b44fff' },
  { id: 'templates', label: 'Templates', icon: FileText, color: '#ff2d8a' },
  { id: 'files', label: 'Files', icon: FolderOpen, color: '#ffd700' },
]

const MAX_FILE_SIZE = 50 * 1024 * 1024  // 50MB
const MAX_THUMB_SIZE = 5 * 1024 * 1024   // 5MB

export default function UploadPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '', description: '', category: 'photos', price: 0, tags: []
  })
  const [tagInput, setTagInput] = useState('')
  const [assetFile, setAssetFile] = useState(null)
  const [thumbFile, setThumbFile] = useState(null)
  const [thumbPreview, setThumbPreview] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  const onDropAsset = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0]
    if (!file) return
    if (file.size > MAX_FILE_SIZE) { toast.error('File too large (max 50MB)'); return }
    setAssetFile(file)
    // Auto-set thumbnail for images
    if (file.type.startsWith('image/')) {
      setThumbFile(file)
      setThumbPreview(URL.createObjectURL(file))
    }
  }, [])

  const onDropThumb = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0]
    if (!file) return
    if (file.size > MAX_THUMB_SIZE) { toast.error('Thumbnail too large (max 5MB)'); return }
    setThumbFile(file)
    setThumbPreview(URL.createObjectURL(file))
  }, [])

  const { getRootProps: getAssetProps, getInputProps: getAssetInput, isDragActive: assetDrag } = useDropzone({
    onDrop: onDropAsset, multiple: false,
  })

  const { getRootProps: getThumbProps, getInputProps: getThumbInput, isDragActive: thumbDrag } = useDropzone({
    onDrop: onDropThumb, accept: { 'image/*': [] }, multiple: false,
  })

  const addTag = () => {
    const tag = tagInput.trim().toLowerCase()
    if (!tag || form.tags.includes(tag) || form.tags.length >= 8) return
    setForm(f => ({ ...f, tags: [...f.tags, tag] }))
    setTagInput('')
  }

  const removeTag = (tag) => setForm(f => ({ ...f, tags: f.tags.filter(t => t !== tag) }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!assetFile) { toast.error('Please upload an asset file'); return }
    if (!form.title.trim()) { toast.error('Title is required'); return }

    setUploading(true)
    setUploadProgress(10)
    try {
      setUploadProgress(30)
      const fileUrl = await uploadFile(assetFile, 'assets')
      setUploadProgress(60)
      let thumbnailUrl = null
      if (thumbFile) {
        thumbnailUrl = await uploadFile(thumbFile, 'thumbnails')
      }
      setUploadProgress(80)
      const asset = await createAsset({
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        price: parseFloat(form.price) || 0,
        tags: form.tags,
        file_url: fileUrl,
        thumbnail_url: thumbnailUrl,
        user_id: user.id,
        created_at: new Date().toISOString(),
      })
      setUploadProgress(100)
      toast.success('Asset uploaded successfully!')
      navigate(`/asset/${asset.id}`)
    } catch (err) {
      console.error(err)
      toast.error(err.message || 'Upload failed')
    } finally {
      setUploading(false)
      setUploadProgress(0)
    }
  }

  return (
    <div className="pt-24 pb-20 px-4 max-w-3xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mb-8">
          <p className="font-mono text-xs text-cyber-cyan tracking-widest mb-2">[ CREATE LISTING ]</p>
          <h1 className="font-display text-4xl font-black text-white">UPLOAD ASSET</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Asset File Drop */}
          <div>
            <label className="block font-mono text-[10px] text-cyber-cyan tracking-widest uppercase mb-2">
              Asset File *
            </label>
            <div
              {...getAssetProps()}
              className={`relative border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition-all
                ${assetDrag
                  ? 'border-cyber-purple bg-cyber-purple/10 shadow-[0_0_30px_rgba(180,79,255,0.2)]'
                  : assetFile
                    ? 'border-cyber-cyan/50 bg-cyber-cyan/5'
                    : 'border-cyber-border hover:border-cyber-purple/50 hover:bg-cyber-purple/5'
                }`}
            >
              <input {...getAssetInput()} />
              {assetFile ? (
                <div>
                  <div className="w-12 h-12 mx-auto mb-3 rounded-lg bg-cyber-cyan/10 border border-cyber-cyan/20 flex items-center justify-center">
                    <Upload size={22} className="text-cyber-cyan" />
                  </div>
                  <p className="font-mono text-sm text-cyber-cyan">{assetFile.name}</p>
                  <p className="font-mono text-xs text-gray-500 mt-1">{(assetFile.size / 1024 / 1024).toFixed(2)} MB</p>
                  <button type="button" onClick={e => { e.stopPropagation(); setAssetFile(null) }}
                    className="mt-3 font-mono text-xs text-cyber-pink hover:glow-pink">
                    Remove
                  </button>
                </div>
              ) : (
                <div>
                  <div className="w-14 h-14 mx-auto mb-4 rounded-lg bg-cyber-purple/10 border border-cyber-purple/20 flex items-center justify-center">
                    <Upload size={28} className="text-cyber-purple" />
                  </div>
                  <p className="font-body text-gray-300 mb-1">Drop your asset here or <span className="text-cyber-purple">browse</span></p>
                  <p className="font-mono text-xs text-gray-600">Any file type — max 50MB</p>
                </div>
              )}
            </div>
          </div>

          {/* Thumbnail Drop */}
          <div>
            <label className="block font-mono text-[10px] text-cyber-cyan tracking-widest uppercase mb-2">
              Thumbnail / Preview
            </label>
            <div className="flex gap-4">
              <div
                {...getThumbProps()}
                className={`flex-1 border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all
                  ${thumbDrag ? 'border-cyber-pink bg-cyber-pink/10' : 'border-cyber-border hover:border-cyber-pink/40'}`}
              >
                <input {...getThumbInput()} />
                <p className="font-body text-sm text-gray-400">Drop image thumbnail <span className="text-cyber-pink">or click</span></p>
                <p className="font-mono text-xs text-gray-600 mt-1">JPG, PNG, WebP — max 5MB</p>
              </div>
              {thumbPreview && (
                <div className="relative w-28 h-28 rounded overflow-hidden border border-cyber-border">
                  <img src={thumbPreview} alt="" className="w-full h-full object-cover" />
                  <button type="button"
                    onClick={() => { setThumbFile(null); setThumbPreview(null) }}
                    className="absolute top-1 right-1 w-5 h-5 bg-cyber-bg/80 rounded-full flex items-center justify-center">
                    <X size={10} className="text-cyber-pink" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block font-mono text-[10px] text-cyber-cyan tracking-widest uppercase mb-1.5">Title *</label>
            <input
              type="text"
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="Neon Cyberpunk UI Kit"
              required
              className="input-neon"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block font-mono text-[10px] text-cyber-cyan tracking-widest uppercase mb-1.5">Description</label>
            <textarea
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Describe your asset, what's included, compatible software, etc."
              rows={4}
              className="input-neon resize-none"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block font-mono text-[10px] text-cyber-cyan tracking-widest uppercase mb-2">Category</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, category: cat.id }))}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded border text-sm font-body transition-all
                    ${form.category === cat.id
                      ? 'border-opacity-60 text-white'
                      : 'border-cyber-border text-gray-500 hover:border-cyber-purple/30'
                    }`}
                  style={form.category === cat.id ? {
                    borderColor: cat.color,
                    background: `${cat.color}15`,
                    boxShadow: `0 0 12px ${cat.color}22`,
                    color: cat.color
                  } : {}}
                >
                  <cat.icon size={14} />
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Price */}
          <div>
            <label className="block font-mono text-[10px] text-cyber-cyan tracking-widest uppercase mb-1.5">
              Price (USD) — set 0 for free
            </label>
            <div className="relative">
              <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-cyber-purple/50" />
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                placeholder="0.00"
                className="input-neon pl-9"
              />
            </div>
            {parseFloat(form.price) === 0 && (
              <p className="font-mono text-xs text-cyber-cyan mt-1">This asset will be listed as FREE</p>
            )}
          </div>

          {/* Tags */}
          <div>
            <label className="block font-mono text-[10px] text-cyber-cyan tracking-widest uppercase mb-1.5">
              Tags (max 8)
            </label>
            <div className="flex gap-2 mb-2">
              <div className="relative flex-1">
                <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-cyber-purple/50" />
                <input
                  type="text"
                  value={tagInput}
                  onChange={e => setTagInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  placeholder="Add a tag..."
                  className="input-neon pl-9"
                />
              </div>
              <button type="button" onClick={addTag}
                className="btn-neon btn-purple px-4">
                <Plus size={14} />
              </button>
            </div>
            {form.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {form.tags.map(tag => (
                  <span key={tag}
                    className="flex items-center gap-1.5 px-3 py-1 bg-cyber-purple/10 border border-cyber-purple/25 rounded text-xs text-cyber-purple font-mono">
                    {tag}
                    <button type="button" onClick={() => removeTag(tag)}>
                      <X size={10} className="hover:text-cyber-pink" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Upload Progress */}
          {uploading && (
            <div>
              <div className="flex justify-between font-mono text-xs mb-1">
                <span className="text-cyber-cyan">Uploading...</span>
                <span className="text-cyber-purple">{uploadProgress}%</span>
              </div>
              <div className="h-1.5 bg-cyber-border rounded overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-cyber-purple via-cyber-blue to-cyber-cyan"
                  animate={{ width: `${uploadProgress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={uploading || !assetFile}
            className="btn-neon btn-solid-purple w-full justify-center py-4 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {uploading ? (
              <><div className="w-4 h-4 border border-t-white border-r-white/40 border-b-transparent border-l-transparent rounded-full animate-spin" /> Uploading...</>
            ) : (
              <><Zap size={16} /> Publish Asset</>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  )
}
