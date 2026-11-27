import Link from "next/link";
import { GraduationCap, FileText, ListChecks, UploadCloud, Database, TrendingUp, type LucideIcon } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

interface NavLink {
  href: string;
  label: string;
  icon: LucideIcon;
}

const LINKS: NavLink[] = [
  { href: "/progress", label: "Progress", icon: TrendingUp },
  { href: "/mock-test", label: "Full Mock Test", icon: FileText },
  { href: "/practice/custom", label: "Custom Practice", icon: ListChecks },
  { href: "/bank", label: "Question Bank", icon: Database },
  { href: "/import", label: "Import Questions", icon: UploadCloud },
];

export default function NavBar() {
  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md"
      style={{ backgroundColor: "color-mix(in srgb, var(--background) 82%, transparent)" }}
    >
      <nav className="max-w-6xl mx-auto flex items-center justify-between px-4 sm:px-6 py-3.5">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg tracking-tight shrink-0">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-xl text-white shadow-sm"
            style={{ backgroundImage: "linear-gradient(135deg, var(--brand), var(--accent))" }}
          >

            <GraduationCap className="h-4 w-4" strokeWidth={2.25} />
          </span>
          Bank<span style={{ color: "var(--brand)" }}>Prep</span>
        </Link>
        <div className="flex items-center gap-1">
          <ul className="flex items-center gap-1 text-sm font-medium">
            {LINKS.map((link) => {
              const Icon = link.icon;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                  >
                    <Icon className="h-4 w-4" strokeWidth={2} />
                    <span className="hidden sm:inline">{link.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
