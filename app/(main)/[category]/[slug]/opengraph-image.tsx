import { ImageResponse } from "next/og";
import { getCalculatorBySlug } from "@/lib/registry";

export const runtime = "edge";
export const alt = "CalcHub Calculator";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const config = getCalculatorBySlug(slug);

  const name = config?.metaTitle?.slice(0, 60) ?? "Calculator";
  const desc = config?.metaDescription?.slice(0, 155) ?? "";
  const category = config?.category ?? "";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "60px",
          background: "#0d0d14",
          color: "#f0f0f0",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ fontSize: 24, color: "#3a7bd5", marginBottom: 16 }}>
          CalcHub &mdash; {category}
        </div>
        <div style={{ fontSize: 48, fontWeight: 700, marginBottom: 16 }}>
          {name}
        </div>
        <div style={{ fontSize: 22, color: "#808080" }}>{desc}</div>
      </div>
    ),
    {
      ...size,
      headers: {
        "Cache-Control":
          "public, max-age=86400, s-maxage=2592000, stale-while-revalidate=86400",
      },
    },
  );
}
