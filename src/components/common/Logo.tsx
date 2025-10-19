import Link from 'next/link';
import { Sprout } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "flex items-center gap-2 text-lg font-semibold text-foreground",
        className
      )}
    >
      <div className="bg-primary text-primary-foreground p-2 rounded-md">
        <Sprout className="h-5 w-5" />
      </div>
      <span className="font-headline">AgriGenius AI</span>
    </Link>
  );
}
