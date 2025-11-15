// Form type display names - cute and kawaii! ✨
export const formTypeNames: Record<string, string> = {
  rating: '⭐ Star Rating',
  heart: '💖 Heart Feedback',
  emoji: '😍 Emoji Reaction',
  bug: '🐞 Bug Report',
  suggestion: '💡 Suggestion Box',
  screenshot: '📸 Screenshot Only',
  mobile: '📱 Mobile Tap-to-Rate',
  celebration: '🎉 Celebration Form',
  wizard: '✨ Multi-Step Wizard',
  mixed: '💫 Complete Feedback',
};

// Get display name for a form type
export function getFormTypeName(type: string): string {
  return formTypeNames[type] || type.charAt(0).toUpperCase() + type.slice(1);
}

// Get short name (without emoji) for charts
export function getFormTypeShortName(type: string): string {
  const fullName = formTypeNames[type] || type;
  // Remove emoji and return clean name
  return fullName.replace(/[^\w\s]/g, '').trim() || type.charAt(0).toUpperCase() + type.slice(1);
}

