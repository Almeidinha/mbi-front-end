import Image, { ImageProps } from 'next/image';
import React, { useState } from 'react';

interface ImageWithFallbackProps extends ImageProps {
  fallback?: string;
  alt: string;
  src: string;
}

const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  fallback = '/user.svg',
  alt,
  src,
  ...props
}) => {
  // Track which src failed so the error auto-resets when src changes.
  const [erroredSrc, setErroredSrc] = useState<string | null>(null);
  const hasError = erroredSrc === src;

  return (
    <Image
      alt={alt}
      onError={() => setErroredSrc(src)}
      src={hasError ? fallback : src}
      {...props}
    />
  );
};

export default ImageWithFallback;
