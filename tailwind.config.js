/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#E9F0EF",
        ocean: "#D8E7E8",
        land: "#EEF0E7",
        ink: "#183344",
        "ink-soft": "#28495C",
        coral: "#EC674F",
        teal: "#3D8985",
        highlight: "#D8B35E",
        secondary: "#71848A",
        paper: "#F7FAF9",
        white: "#FFFFFF",
        line: "#D2DEDC",
        "line-strong": "#B6C9C7",
        down: "#2F7D5F",
        up: "#D65A45",
        "down-soft": "#8CC8AA",
        "up-soft": "#F49A84",
      },
      fontFamily: {
        display: [
          '"Manrope"',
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
        atlas: "0.18em",
      },
      borderRadius: {
        terminal: "2px",
      },
    },
  },
  plugins: [],
};
