import type { Metadata } from "next";
import Link from "next/link";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const display = Space_Grotesk({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-display" });
const text = Inter({ subsets: ["latin"], variable: "--font-text" });

export const metadata: Metadata = {
  title: { default: "ContextComm AI", template: "%s · ContextComm AI" },
  description:
    "AI simulation and evidence-linked assessment for professional communication in healthcare and life sciences, across languages and contexts.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${text.variable}`}>
        <header className="site">
          <div className="wrap">
            <Link href="/" className="brand"><i aria-hidden />ContextComm AI</Link>
            <nav aria-label="Main">
              <Link href="/curriculum">Curriculum</Link>
              <Link href="/scenarios">Scenarios</Link>
              <Link href="/progress">My progress</Link>
              <Link href="/educator">Educator</Link>
              <Link href="/research">Research</Link>
            </nav>
          </div>
        </header>
        {children}
        <footer className="site-foot">
          <div className="wrap">
            <p>
              ContextComm AI is a research prototype for communication training. All cases, people and products are
              fictional. It does not give medical advice, and its AI feedback has not yet been validated against expert
              ratings. Do not enter real patient information.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
