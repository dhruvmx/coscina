import { ImageResponse } from "next/og";
export const alt = "Coscina — Web data, with structure.";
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
        background: "#edf2e7",
        padding: "70px",
        color: "#175b45",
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
            fill="#175b45"
          />
        </svg>
        coscina
      </div>
      <div
        style={{
          fontSize: 78,
          lineHeight: 1.1,
          letterSpacing: -4,
          marginTop: 95,
          display: "flex",
        }}
      >
        Web data, with structure.
      </div>
      <div
        style={{
          fontSize: 26,
          color: "#5e7054",
          marginTop: 24,
          display: "flex",
        }}
      >
        Describe what matters. Extract the structure.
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
