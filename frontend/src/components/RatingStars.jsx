import React from 'react';
import { Star } from 'lucide-react';

export default function RatingStars({ rating, reviewCount, size = 14, showCount = true }) {
  const fullStars = Math.floor(rating);
  const hasHalf = rating - fullStars >= 0.4;

  return (
    <div className="rating-stars" aria-label={`Rated ${rating} out of 5`}>
      <div className="rating-stars__icons">
        {[0, 1, 2, 3, 4].map((idx) => {
          const isFilled = idx < fullStars || (idx === fullStars && hasHalf);
          return (
            <Star
              key={idx}
              size={size}
              className={isFilled ? 'star-filled' : 'star-empty'}
              fill={isFilled ? 'currentColor' : 'none'}
              strokeWidth={1.8}
            />
          );
        })}
      </div>
      <span className="rating-stars__value">{rating.toFixed(1)}</span>
      {showCount && typeof reviewCount === 'number' && (
        <span className="rating-stars__count">({reviewCount.toLocaleString('en-IN')})</span>
      )}
    </div>
  );
}
