import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Job Mail Copilot — Fresh 7-Day Jobs & Email Application Portal",
  description:
    "Compliant job discovery (public APIs + pasted LinkedIn/Indeed/Glassdoor hiring posts), 7-day freshness filtering, ATS match scoring, project matching, and human-approved email draft queue.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen antialiased selection:bg-sky-500/30 selection:text-sky-100">
        {children}
      </body>
    </html>
  );
}
