import { ImageResponse } from "@vercel/og";
import { createElement } from "react";
import type { Route } from "./+types/og";
import { getReport } from "../lib/db.server";
import { formatUsd } from "../lib/summary";

// GET /r/:id/og.png  ->  a share image that shows the savings figure
export async function loader({ params }: Route.LoaderArgs) {
  const report = await getReport(params.id).catch(() => null);
  if (!report) return new Response("Report not found", { status: 404 });

  const annual = (report.current_monthly - report.optimised_monthly) * 12;
  const worthIt = annual >= 600;

  const box = (style: Record<string, string | number>, ...children: unknown[]) =>
    createElement("div", { style: { display: "flex", ...style } }, ...(children as string[]));

  const image = box(
    {
      width: "100%",
      height: "100%",
      flexDirection: "column",
      justifyContent: "space-between",
      padding: 72,
      background: "#0b1020",
      color: "#ffffff",
    },
    box({ fontSize: 34, color: "#93c5fd" }, "LLM Cost Saver"),
    box(
      { flexDirection: "column" },
      box({ fontSize: 34, color: "#cbd5e1" }, worthIt ? "Estimated savings" : "Already efficient"),
      box(
        { fontSize: 140, fontWeight: 700, lineHeight: 1.1 },
        worthIt ? `${formatUsd(annual)} a year` : "Little to gain",
      ),
      box(
        { fontSize: 38, color: "#cbd5e1", marginTop: 16 },
        `${formatUsd(report.current_monthly)} to ${formatUsd(report.optimised_monthly)} a month`,
      ),
    ),
    box({ fontSize: 28, color: "#94a3b8" }, "Based on public list prices"),
  );

  return new ImageResponse(image, {
    width: 1200,
    height: 630,
    headers: { "cache-control": "public, max-age=86400, s-maxage=86400" },
  });
}
