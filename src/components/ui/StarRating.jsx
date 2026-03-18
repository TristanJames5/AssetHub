import { Star } from 'lucide-react'

export default function StarRating({ rating, onRate, readonly = false, size = 16 }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(star => (
        <button
          key={star}
          disabled={readonly}
          onClick={() => onRate?.(star)}
          className={`transition-all ${readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110'}`}
        >
          <Star
            size={size}
            className={star <= rating ? 'star-filled fill-yellow-400 text-yellow-400' : 'star-empty text-gray-600'}
          />
        </button>
      ))}
    </div>
  )
}
