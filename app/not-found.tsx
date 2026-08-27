import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">404</p>
      <h1 className="mt-3 font-display text-4xl">Page not found</h1>
      <p className="mt-3 text-muted-foreground">That URL is not part of this site.</p>
      <Link href="/" className="mt-8 rounded-full bg-primary px-5 py-3 text-sm text-primary-foreground">
        Back home
      </Link>
    </main>
  );
}
