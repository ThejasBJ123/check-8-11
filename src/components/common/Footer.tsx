import Link from 'next/link';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="border-t bg-secondary">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <Logo />
          <nav className="flex flex-wrap justify-center gap-4 md:gap-6">
            <Link href="/" className="text-sm font-medium hover:underline">Home</Link>
            <Link href="/contact" className="text-sm font-medium hover:underline">Contact</Link>
            <Link href="/login" className="text-sm font-medium hover:underline">Login</Link>
            <Link href="/register" className="text-sm font-medium hover:underline">Register</Link>
          </nav>
        </div>
        <div className="mt-6 border-t pt-6 text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} AgriGenius AI. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
