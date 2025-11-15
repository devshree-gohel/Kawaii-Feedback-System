import { Star } from 'lucide-react';
import { useState } from 'react';

interface RatingStarsProps {
  value: number;
  onChange: (rating: number) => void;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
}

export default function RatingStars({ value, onChange, size = 'md', disabled = false }: RatingStarsProps) {
  const [hoverValue, setHoverValue] = useState(0);

  const sizes = {
    sm: 24,
    md: 32,
    lg: 48,
  };

  const starSize = sizes[size];

  return (
    <div className="flex gap-2">
      {[1, 2, 3, 4, 5].map((star) => {
        const isFilled = star <= (hoverValue || value);
        return (
          <button
            key={star}
            type="button"
            disabled={disabled}
            onMouseEnter={() => !disabled && setHoverValue(star)}
            onMouseLeave={() => !disabled && setHoverValue(0)}
            onClick={() => !disabled && onChange(star)}
            className={`
              transition-all duration-200 transform
              ${!disabled ? 'hover:scale-110 cursor-pointer' : 'cursor-not-allowed opacity-50'}
              ${isFilled ? 'sparkle-animation' : ''}
            `}
          >
            <Star
              size={starSize}
              className={`
                transition-all duration-200
                ${isFilled ? 'fill-[#FFD700] stroke-[#FFD700]' : 'fill-none stroke-gray-300'}
              `}
            />
          </button>
        );
      })}
    </div>
  );
}
