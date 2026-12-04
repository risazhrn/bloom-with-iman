type PixelAssetProps = {
  name: string;
  className?: string;
  alt?: string;
  decorative?: boolean;
};

export default function PixelAsset({
  name,
  className = '',
  alt = '',
  decorative = true,
}: PixelAssetProps) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}pixel/v15/${name}.png`}
      className={`pixel-asset ${className}`.trim()}
      alt={decorative ? '' : alt}
      aria-hidden={decorative ? true : undefined}
      draggable={false}
      loading="lazy"
    />
  );
}
