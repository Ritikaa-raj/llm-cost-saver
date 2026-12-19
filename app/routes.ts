import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("r/:id", "routes/report.tsx"),
  route("r/:id/og.png", "routes/og.ts"),
  route("api/intake", "routes/api.intake.ts"),
  route("api/report", "routes/api.report.ts"),
  route("api/lead", "routes/api.lead.ts"),
] satisfies RouteConfig;
