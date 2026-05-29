import { Button } from "@/components/ui/button";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

export default function LoginPage() {
  const { login, isInitializing, isLoggingIn } = useAuth();

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4">
      {/* Card */}
      <div className="w-full max-w-sm border border-border bg-card rounded p-8 space-y-6">
        {/* Logo */}
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded bg-primary/10 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-primary" />
          </div>
          <div className="text-center">
            <h1 className="font-display text-xl font-semibold text-foreground tracking-tight">
              QMS
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Quality Management System
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-border" />

        {/* Auth section */}
        <div className="space-y-3">
          <p className="text-sm text-foreground font-medium">
            Sign in to continue
          </p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            This system uses Internet Identity for secure, passwordless
            authentication. Your identity is private and decentralized.
          </p>
          <Button
            className="w-full"
            onClick={login}
            disabled={isInitializing || isLoggingIn}
            data-ocid="login.submit_button"
          >
            {isInitializing
              ? "Loading…"
              : isLoggingIn
                ? "Signing in…"
                : "Sign in with Internet Identity"}
          </Button>
        </div>
      </div>

      {/* Footer */}
      <p className="mt-6 text-xs text-muted-foreground text-center">
        © {new Date().getFullYear()}. Built with love using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground transition-colors"
        >
          caffeine.ai
        </a>
      </p>
    </div>
  );
}
