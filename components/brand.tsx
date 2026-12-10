import Link from "next/link";
export function Mark({ size = 26 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <path d="M4 6h24v5H4zM4 14h16v5H4zM4 22h8v5H4z" fill="currentColor" />
      <path d="M23 22h5v5h-5z" fill="currentColor" />
    </svg>
  );
}
export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="Coscina home">
      <Mark />
      <span>coscina</span>
    </Link>
  );
}
