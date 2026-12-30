import type { Config } from "tailwindcss";

// Keep foreground colors independent of metallic borders and decorative fills.
const themed = (token: string, fallback: string) =>
  `rgb(var(--${token}-rgb, ${fallback}) / <alpha-value>)`;

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        midnight: "#10101C",
        "hogwarts-navy": "#17243A",
        chamber: "#17243A",
        "magical-purple": "#7661A8",
        candlelight: "#F4C978",
        gold: {
          DEFAULT: "#C6A15B",
          light: "#E8C176",
          pale: "#FFDEA4",
          deep: "#8F6E2E",
        },
        parchment: {
          DEFAULT: "#E8D9B5",
          warm: "#EFE5CE",
          aged: "#D8C7A4",
          ink: "#1E1812",
        },
        house: {
          burgundy: "#4A1F2B",
          gryffindor: "#641C23",
          slytherin: "#192B26",
          ravenclaw: "#223A59",
          hufflepuff: "#C49B32",
        },
        surface: {
          lowest: "#0A0C16",
          dim: "#0F131F",
          low: "#161B2A",
          DEFAULT: "#1C2130",
          high: "#252B3D",
          highest: "#30364A",
        },
        outline: {
          DEFAULT: "#9A8F80",
          variant: "#4E4639",
        },
      },
      textColor: {
        gold: {
          DEFAULT: themed("brass", "198 161 91"),
          light: themed("brass", "232 193 118"),
          pale: themed("brass", "255 222 164"),
        },
        candlelight: themed("brass", "244 201 120"),
        "ui-white": themed("ink", "255 255 255"),
        "ui-body": themed("ink", "223 226 238"),
        "ui-secondary": themed("muted", "209 197 180"),
        "ui-muted": themed("muted", "154 143 128"),
      },
      backgroundColor: {
        surface: {
          lowest: themed("panel", "10 12 22"),
          low: themed("inset", "22 27 42"),
          DEFAULT: themed("panel", "28 33 48"),
          high: themed("inset", "37 43 61"),
          highest: themed("inset", "48 54 74"),
        },
        chamber: themed("panel", "23 36 58"),
      },
      fontFamily: {
        magical: ["var(--font-harry-potter)", "HarryPotter", "var(--font-almendra)", "var(--font-cinzel-dec)", "serif"],
        "harry-potter": ["var(--font-harry-potter)", "HarryPotter", "serif"],
        "cinzel-dec": ["var(--font-cinzel-dec)", "serif"],
        cinzel: ["var(--font-cinzel)", "serif"],
        cormorant: ["var(--font-cormorant)", "serif"],
        inter: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-jetbrains)", "monospace"],
      },
      borderRadius: {
        arch: "2px",
        frame: "4px",
      },
    },
  },
  plugins: [],
};

export default config;
