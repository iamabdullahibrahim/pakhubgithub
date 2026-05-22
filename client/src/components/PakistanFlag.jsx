export default function PakistanFlag({ className = '', size = 24 }) {
  return (
    <span
      className={className}
      role="img"
      aria-label="Pakistan Flag"
      style={{ fontSize: size, lineHeight: 1, display: 'inline-block' }}
    >
      🇵🇰
    </span>
  );
}
