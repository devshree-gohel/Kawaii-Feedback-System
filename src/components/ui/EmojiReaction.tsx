interface EmojiReactionProps {
  emoji: string;
  label: string;
  selected: boolean;
  onClick: () => void;
  disabled?: boolean;
}

export default function EmojiReaction({ emoji, label, selected, onClick, disabled = false }: EmojiReactionProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`
        flex flex-col items-center gap-2 p-4 rounded-3xl
        transition-all duration-300 transform
        ${selected
          ? 'bg-gradient-to-br from-[#FFD4E5] to-[#E0BBE4] scale-110 shadow-lg'
          : 'bg-white/60 hover:bg-white/80 hover:scale-105'
        }
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${selected ? 'ring-4 ring-[#E0BBE4] ring-offset-2' : ''}
      `}
    >
      <span className={`text-4xl ${selected ? 'sparkle-animation' : ''}`}>{emoji}</span>
      <span className={`text-sm font-medium ${selected ? 'text-white' : 'text-gray-700'}`}>{label}</span>
    </button>
  );
}
