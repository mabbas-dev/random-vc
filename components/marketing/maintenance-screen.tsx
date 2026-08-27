import Link from "next/link";

export function MaintenanceScreen({ siteName }: { siteName: string }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-4 text-center">
      <p className="font-display text-4xl">{siteName}</p>
      <h1 className="mt-4 font-display text-3xl">We’ll be right back</h1>
      <p className="mt-3 text-muted-foreground">
        The site is temporarily in maintenance mode. Please check again soon.
      </p>
      <Link href="/login" className="mt-8 text-sm underline">
        Admin sign in
      </Link>
    </main>
  );
}
