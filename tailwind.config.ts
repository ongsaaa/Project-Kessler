import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        panel: "var(--panel)",
        muted: "var(--muted)",
        accent: "var(--accent)",
        warning: "var(--warning)",
        line: "var(--line)",
        soft: "var(--soft)",
        input: "var(--input)",
      },
    },
  },
  plugins: [],
};

export default config;
