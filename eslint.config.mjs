import nextCoreWebVitals from "eslint-config-next/core-web-vitals";

const config = [
  { ignores: [".next/**", "next-env.d.ts"] },
  ...nextCoreWebVitals,
  {
    rules: {
      "no-console": "warn",
      // React Compiler advice; the compiler is not enabled in this project.
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/refs": "off",
      "react-hooks/incompatible-library": "off",
    },
  },
  {
    files: ["prisma/**", "scripts/**"],
    rules: { "no-console": "off" },
  },
];

export default config;
