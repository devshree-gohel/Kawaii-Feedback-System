import { X } from 'lucide-react';

interface TagChipProps {
  label: string;
  emoji?: string;
  color?: string;
  selected?: boolean;
  onToggle?: () => void;
  onRemove?: () => void;
  disabled?: boolean;
}

export default function TagChip({
  label,
  emoji,
  color = '#FFD4E5',
  selected = false,
  onToggle,
  onRemove,
  disabled = false,
}: TagChipProps) {
  const handleClick = () => {
    if (!disabled && onToggle) {
      onToggle();
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`
        tag-chip
        ${selected ? 'ring-2 ring-offset-2 ring-[#E0BBE4]' : ''}
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        ${onToggle && !disabled ? 'cursor-pointer' : ''}
      `}
      style={{
        backgroundColor: selected ? color : `${color}40`,
        color: selected ? '#fff' : '#333',
      }}
    >
      {emoji && <span className="text-lg">{emoji}</span>}
      <span>{label}</span>
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-1 hover:bg-white/30 rounded-full p-0.5 transition-colors"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
