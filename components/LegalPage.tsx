import type { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function LegalPage({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <>
      <Navbar />
      <main className="legal-page">
        <header className="legal-hero">
          <div className="container-custom">
            <span className="tag">GangOfMusafirs · Policies</span>
            <h1>{title}</h1>
            <p>{intro}</p>
            <small>Last updated: November 28, 2026</small>
          </div>
        </header>
        <article className="legal-document container-custom">{children}</article>
      </main>
      <Footer />
    </>
  );
}
