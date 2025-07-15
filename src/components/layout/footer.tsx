import Link from "next/link";
import { Logo } from "@/components/icons/logo";
import { Github, Twitter, Linkedin } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="container mx-auto max-w-7xl px-4 py-8">
        <div className="flex flex-col-reverse items-center justify-between gap-8 md:flex-row">
          <div className="text-center md:text-left">
            <Link href="/" className="flex items-center justify-center gap-2 font-bold md:justify-start">
              <Logo className="h-8 w-8 text-primary-foreground" />
              <span>DermAssist AI</span>
            </Link>
            <p className="mt-2 text-sm text-muted-foreground">
              © {new Date().getFullYear()} DermAssist AI. All rights reserved.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link href="#" aria-label="Github">
              <Github className="h-6 w-6 text-muted-foreground transition-colors hover:text-foreground" />
            </Link>
            <Link href="#" aria-label="Twitter">
              <Twitter className="h-6 w-6 text-muted-foreground transition-colors hover:text-foreground" />
            </Link>
            <Link href="#" aria-label="LinkedIn">
              <Linkedin className="h-6 w-6 text-muted-foreground transition-colors hover:text-foreground" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
