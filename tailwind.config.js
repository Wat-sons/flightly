/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        terminal: "#111D25",
        surface: "#1D2C35",
        paper: "#E8E5DB",
        chalk: "#F2F0E8",
        amber: "#F0B94D",
        down: "#78A68C",
        up: "#D86C57",
        muted: "#879398",
        line: "#34434B",
      },
      fontFamily: {
        display: [
          '"Space Grotesk"',
          '"PingFang SC"',
          '"Microsoft YaHei"',
          "sans-serif",
        ],
        sans: ['"Inter"', '"PingFang SC"', '"Microsoft YaHei"', "sans-serif"],
        mono: [
          '"IBM Plex Mono"',
          '"PingFang SC"',
          '"Microsoft YaHei"',
          "monospace",
        ],
      },
      letterSpacing: {
        label: "0.16em",
        terminal: "0.08em",
      },
      borderRadius: {
        terminal: "2px",
      },
    },
  },
  plugins: [],
};
