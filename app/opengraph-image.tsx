import { ImageResponse } from "next/og";
export const alt = "Coscina | Turn web pages into data.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "#08090b",
        padding: "70px",
        color: "#f1f2f4",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 20,
          fontSize: 42,
          fontWeight: 700,
        }}
      >
        <svg width="46" height="46" viewBox="0 0 32 32">
          <path
            d="M4 6h24v5H4zM4 14h16v5H4zM4 22h8v5H4zM23 22h5v5h-5z"
            fill="#f1f2f4"
          />
        </svg>
        coscina
      </div>
      <div
        style={{
          fontSize: 82,
          lineHeight: 1.1,
          letterSpacing: -4,
          marginTop: 95,
          display: "flex",
        }}
      >
        Turn web pages into data.
      </div>
      <div
        style={{
          fontSize: 26,
          color: "#a9d9ff",
          marginTop: 24,
          display: "flex",
        }}
      >
        Choose your fields. Keep the rows.
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 17,
          letterSpacing: 3,
          marginTop: "auto",
        }}
      >
        JSON · CSV · MARKDOWN
      </div>
    </div>,
    size,
  );
}
