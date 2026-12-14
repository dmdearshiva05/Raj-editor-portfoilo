import Link from "next/link";

export default function NotFound() {
  return (
    <main className="shell grid min-h-svh place-content-center justify-items-start gap-6">
      <h1 className="title title-section">Cut. Wrong scene.</h1>
      <p className="text-muted">This page does not exist.</p>
      <Link href="/" className="btn btn-primary">
        Back to the portfolio
      </Link>
    </main>
  );
}
