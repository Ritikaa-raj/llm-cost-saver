import { Link } from "react-router";
import type { Route } from "./+types/report";
import Results from "../components/Results";
import { getReport } from "../lib/db.server";
import { originOf } from "../lib/request.server";
import { formatUsd } from "../lib/summary";

export async function loader({ params, request }: Route.LoaderArgs) {
  const report = await getReport(params.id).catch(() => null);
  if (!report) throw new Response("Report not found", { status: 404 });
  return {
    id: params.id,
    lines: report.lines,
    current: report.current_monthly,
    optimised: report.optimised_monthly,
    origin: originOf(request),
  };
}

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData) return [{ title: "Report not found" }];
  const data = loaderData;

  const annual = (data.current - data.optimised) * 12;
  const title =
    annual >= 600
      ? `Save about ${formatUsd(annual)} a year on LLM costs`
      : "An LLM savings report";
  const description = `From ${formatUsd(data.current)} to ${formatUsd(data.optimised)} a month. See where the savings come from.`;
  const image = `${data.origin}/r/${data.id}/og.png`;

  return [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:url", content: `${data.origin}/r/${data.id}` },
    { property: "og:image", content: image },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: image },
  ];
}

export default function Report({ loaderData }: Route.ComponentProps) {
  return (
    <main className="mx-auto max-w-3xl p-4">
      <h1 className="text-3xl font-bold">LLM Cost Saver</h1>
      <p className="mt-2">This is a shared savings report.</p>
      <Results lines={loaderData.lines} />
      <p className="mt-10">
        <Link to="/" className="underline">
          Calculate your own savings
        </Link>
      </p>
    </main>
  );
}
