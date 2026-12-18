import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("api/intake", "routes/api.intake.ts"),
] satisfies RouteConfig;
