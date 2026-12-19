import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default [
  { ignores: ["build/", ".react-router/", "node_modules/", "public/"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
];
