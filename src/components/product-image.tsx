import Image from "next/image";

export function ProductImage({
  src,
  alt,
  sizes,
  priority = false,
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
}) {
  if (!src) {
    return <div className="h-full w-full bg-accent-soft" />;
  }

  if (src.startsWith("data:")) {
    return (
      // Uploaded seller photos are stored as data URLs and cannot use next/image.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt} className="absolute inset-0 h-full w-full object-cover" />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className="object-cover"
    />
  );
}
