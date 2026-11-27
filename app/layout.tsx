import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { seed } from "@/lib/seed";
import NavBar from "@/components/NavBar";

seed();

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "BankPrep Mock Tests",
  description: "Dynamic mock tests and practice sets for banking exams — English, Maths, Reasoning & GA.",
};

// Runs before hydration so the chosen theme applies on first paint — otherwise the page would
// flash the OS-default theme for a frame before React mounts and the toggle's effect catches up.
const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t);}}catch(e){}})();`;

interface Props {
  children: React.ReactNode;
}

export default function RootLayout({ children }: Props) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <NavBar />
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
