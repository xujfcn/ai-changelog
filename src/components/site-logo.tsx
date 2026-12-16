export function SiteLogo({ size = 24 }: { size?: number }) {
  return (
    <img
      src="/logo.svg"
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      className="inline-block shrink-0 rounded-md shadow-sm"
      style={{ width: size, height: size }}
    />
  );
}
