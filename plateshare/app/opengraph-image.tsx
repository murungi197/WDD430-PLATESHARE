import { ImageResponse } from "next/og";

export const alt = "PlateShare — Good food, shared locally";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "center",
          background:
            "linear-gradient(135deg, #052e24 0%, #065f46 58%, #10b981 100%)",
          color: "#fffdf8",
          display: "flex",
          height: "100%",
          justifyContent: "space-between",
          padding: "72px",
          width: "100%",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              color: "#a7f3d0",
              fontSize: 28,
              fontWeight: 700,
              letterSpacing: 8,
            }}
          >
            PLATESHARE
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 72,
              fontWeight: 700,
              letterSpacing: -2,
              lineHeight: 1.05,
              maxWidth: 760,
            }}
          >
            Good food deserves another place at the table.
          </div>
          <div style={{ color: "#d1fae5", fontSize: 30 }}>
            Food sharing · Community recipes · Weekly meal plans
          </div>
        </div>
        <div
          style={{
            alignItems: "center",
            border: "3px solid rgba(255,255,255,0.28)",
            borderRadius: 999,
            color: "#d1fae5",
            display: "flex",
            fontSize: 52,
            fontWeight: 700,
            height: 160,
            justifyContent: "center",
            width: 160,
          }}
        >
          PS
        </div>
      </div>
    ),
    size,
  );
}
