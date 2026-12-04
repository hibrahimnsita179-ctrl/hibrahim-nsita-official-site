import {useState} from 'react';
import {Image as ImageIcon} from 'lucide-react';
import {resolvePublicAssetUrl} from '../lib/assets';

interface MediaFrameProps {
  src: string;
  alt: string;
  aspectClass?: string;
  objectPositionClass?: string;
  priority?: boolean;
  fallbackTitle?: string;
  className?: string;
}

export function MediaFrame({
  src,
  alt,
  aspectClass = 'aspect-[4/3]',
  objectPositionClass = 'object-center',
  priority = false,
  fallbackTitle,
  className = '',
}: MediaFrameProps) {
  const [hasError, setHasError] = useState(false);
  const resolvedSrc = resolvePublicAssetUrl(src);

  if (hasError || !resolvedSrc) {
    return (
      <div
        className={`${aspectClass} w-full rounded-xl border border-[#E2E4E0] bg-[#F1F1EE] flex flex-col items-center justify-center p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageIcon className="w-6 h-6 text-[#6C737E] mb-3" strokeWidth={1.5} />
        <p className="text-sm font-medium text-[#111315]">{fallbackTitle || alt}</p>
      </div>
    );
  }

  return (
    <div className={`${aspectClass} w-full overflow-hidden rounded-xl border border-[#E2E4E0] bg-[#F1F1EE] ${className}`}>
      <img
        src={resolvedSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        onError={() => setHasError(true)}
        className={`w-full h-full object-cover ${objectPositionClass} transition-transform duration-300 ease-out`}
      />
    </div>
  );
}
