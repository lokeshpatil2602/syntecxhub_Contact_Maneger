import { getInitials, getAvatarColor } from '../utils/helpers';

/**
 * Avatar component – shows image if available, otherwise initials
 */
function Avatar({ firstName = '', lastName = '', avatar = '', size = 'md', className = '' }) {
  const sizeMap = {
    xs: 'w-7 h-7 text-xs',
    sm: 'w-9 h-9 text-sm',
    md: 'w-11 h-11 text-sm',
    lg: 'w-16 h-16 text-xl',
    xl: 'w-24 h-24 text-3xl',
    '2xl': 'w-32 h-32 text-4xl',
  };

  const sizeClass = sizeMap[size] || sizeMap.md;
  const initials = getInitials(firstName, lastName);
  const colorClass = getAvatarColor((firstName + lastName).toLowerCase());

  if (avatar) {
    return (
      <img
        src={avatar}
        alt={`${firstName} ${lastName}`}
        className={`${sizeClass} rounded-full object-cover ring-2 ring-white dark:ring-slate-700 ${className}`}
        onError={(e) => {
          // Fallback to initials if image fails
          e.target.style.display = 'none';
          e.target.nextSibling?.style.removeProperty('display');
        }}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} ${colorClass} rounded-full flex items-center justify-center font-bold text-white ring-2 ring-white dark:ring-slate-700 select-none flex-shrink-0 ${className}`}
      aria-label={`${firstName} ${lastName} avatar`}
    >
      {initials}
    </div>
  );
}

export default Avatar;
