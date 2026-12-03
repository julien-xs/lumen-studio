import React, { useState } from 'react';

interface SmartImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackTitle?: string;
  fallbackIcon?: string;
}

export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
  fallbackIcon = 'movie',
  ...rest
}) => {
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-surface-container-high via-surface-container to-surface-container-lowest text-on-surface-variant p-4 text-center ${className}`}
        role="img"
        aria-label={alt || fallbackTitle || 'Media artwork'}
      >
        <span className="material-symbols-outlined text-primary text-3xl mb-1">
          {fallbackIcon}
        </span>
        {fallbackTitle && (
          <span className="font-label-sm text-label-sm text-on-surface-variant line-clamp-2 max-w-[160px]">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || ''}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={className}
      {...rest}
    />
  );
};
