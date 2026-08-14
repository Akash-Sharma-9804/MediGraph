/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F5F6F1",
        ink: "#16221F",
        slate: "#5B665F",
        line: "#D9DCD3",
        teal: { DEFAULT: "#2F5D57", light: "#8FB3AC", dark: "#1C3B37" },
        amber: "#B8792C",
        danger: "#C23B22",
      },
      fontFamily: {
        display: ["'Source Serif 4'", "Georgia", "serif"],
        body: ["'Inter'", "system-ui", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
    },
  },
  plugins: [],
}
