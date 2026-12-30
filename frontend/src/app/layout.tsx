import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import {
  Almendra_Display,
  Cinzel,
  Cinzel_Decorative,
  Cormorant_Garamond,
  Inter,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { GrimoireProvider } from "@/context/GrimoireContext";
import { FALLBACK_PORTFOLIO } from "@/data/fallbackPortfolio";

const RAW_SITE_URL =
  process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : process.env.NEXT_PUBLIC_SITE_URL ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : undefined);

const SITE_URL = RAW_SITE_URL ? RAW_SITE_URL.replace(/\/+$/, "") : undefined;

const harryPotter = localFont({
  src: "../fonts/harry-potter.ttf",
  variable: "--font-harry-potter",
  display: "swap",
  fallback: ["serif"],
});

const almendraDisplay = Almendra_Display({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-almendra",
  display: "swap",
});

const cinzelDecorative = Cinzel_Decorative({
  weight: ["700", "900"],
  subsets: ["latin"],
  variable: "--font-cinzel-dec",
  display: "swap",
});

const cinzel = Cinzel({
  weight: ["500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-cinzel",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  weight: ["400", "600"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#10101C" },
    { media: "(prefers-color-scheme: light)", color: "#f7f5ef" },
  ],
};

export const metadata: Metadata = {
  ...(SITE_URL ? { metadataBase: new URL(SITE_URL), alternates: { canonical: "/" } } : {}),
  title: "Hari Sharma | Java, Spring Boot & Backend Developer",
  description:
    "Explore Hari Sharma's software engineering portfolio, featuring Java, Spring Boot, Node.js, SQL, backend development projects, internships and certifications.",
  keywords: [
    "Hari Sharma",
    "Software Engineer",
    "Backend Developer",
    "Java",
    "Spring Boot",
    "Node.js",
    "SQL",
    "System Design",
    "Cloud DevOps",
    "Portfolio",
  ],
  openGraph: {
    title: "Hari Sharma | Java, Spring Boot & Backend Developer",
    description:
      "Explore Hari Sharma's software engineering portfolio, featuring Java, Spring Boot, Node.js, SQL, backend development projects, internships and certifications.",
    type: "website",
    ...(SITE_URL ? { url: SITE_URL } : {}),
    images: [{ url: "/images/hari-portrait.webp", width: 720, height: 900, alt: "Hari Sharma" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hari Sharma | Java, Spring Boot & Backend Developer",
    description:
      "Java, Spring Boot, Node.js, SQL backend projects, internships, and certifications.",
    images: ["/images/hari-portrait.webp"],
  },
};

const PERSON_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: FALLBACK_PORTFOLIO.profile.fullName,
  jobTitle: FALLBACK_PORTFOLIO.profile.title,
  email: `mailto:${FALLBACK_PORTFOLIO.profile.contactEmail}`,
  ...(SITE_URL ? { url: SITE_URL } : {}),
  sameAs: [FALLBACK_PORTFOLIO.profile.githubUrl, FALLBACK_PORTFOLIO.profile.linkedinUrl].filter(Boolean),
  alumniOf: [
    {
      "@type": "CollegeOrUniversity",
      name: "MIT Academy of Engineering, Pune",
    },
    {
      "@type": "EducationalOrganization",
      name: "Institute of Engineering and Technical Education Kannad",
    },
  ],
  knowsAbout: [
    "Java",
    "Spring Boot",
    "Node.js",
    "SQL",
    "MySQL",
    "PostgreSQL",
    "REST APIs",
    "System Design",
    "Cloud/DevOps",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${harryPotter.variable} ${almendraDisplay.variable} ${cinzelDecorative.variable} ${cinzel.variable} ${cormorant.variable} ${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link rel="ard" href="/.well-known/ard.json" />
        <script dangerouslySetInnerHTML={{ __html:
          "try{if(localStorage.getItem('grimoire_lighting')==='lumos')document.documentElement.classList.add('lumos')}catch{}"
        }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON_JSON_LD) }}
        />
      </head>
      <body className="font-inter antialiased">
        <GrimoireProvider>{children}</GrimoireProvider>
      </body>
    </html>
  );
}
