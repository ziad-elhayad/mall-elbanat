import Image, { type ImageProps } from "next/image";

type SafeImageProps = Omit<ImageProps, "src"> & {
  src: string | null | undefined;
  fallback?: React.ReactNode;
};

function isBlobOrData(src: string) {
  return src.startsWith("blob:") || src.startsWith("data:");
}

/**
 * Production-safe image wrapper: next/image with lazy loading,
 * layout-stable fill mode, and graceful skip for empty/blob URLs.
 */
export function SafeImage({
  src,
  alt,
  className,
  fallback = null,
  fill = true,
  sizes = "(max-width: 768px) 50vw, 25vw",
  priority = false,
  ...rest
}: SafeImageProps) {
  if (!src) return <>{fallback}</>;

  if (isBlobOrData(src)) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} className={className} />;
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      sizes={sizes}
      priority={priority}
      className={className}
      {...rest}
    />
  );
}
