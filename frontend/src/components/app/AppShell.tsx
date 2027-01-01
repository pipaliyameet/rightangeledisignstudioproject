import { useState, useEffect, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  Menu,
  X,
  LogOut,
} from "lucide-react";
import { useSession } from "@/hooks/useSession";
import { logoutUser } from "@/lib/session.functions";
import { api } from "@/services/api";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { AppSidebar } from "./AppSidebar";
import { GlobalSearchModal } from "./GlobalSearchModal";
import { QuickActionModal, type QuickActionType } from "./QuickActionModal";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { UserAvatar } from "./UserAvatar";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function AppShell({
  children,
  variant = "studio",
}: {
  children: ReactNode;
  variant?: "studio" | "portal";
}) {
  const { data: session } = useSession();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    if (typeof window !== "undefined") {
      return window.innerWidth < 1024;
    }
    return false;
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [quickActionModal, setQuickActionModal] = useState<{
    open: boolean;
    type: QuickActionType;
  }>({
    open: false,
    type: "project",
  });

  const unreadNotifs: Array<{ id: string; title: string; is_read?: boolean; read?: boolean }> = [];

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // Client guard: if logged in as client (not staff), send to client profile
  useEffect(() => {
    if (session && !session.isStaff) {
      navigate({ to: "/profile" });
    }
  }, [session, navigate]);

  // Lock background scroll and close mobile drawer on Escape
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileMenuOpen]);

  async function handleConfirmSignOut() {
    try {
      await logoutUser();
    } catch (e) {
      console.warn("Logout error:", e);
    }
    api.clearToken();
    queryClient.setQueryData(["session"], null);
    setShowLogoutConfirm(false);
    navigate({ to: "/auth" });
  }

  const openQuickAction = (type: QuickActionType) => {
    setQuickActionModal({ open: true, type });
  };

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-background text-foreground font-sans antialiased">
      {/* Desktop Architectural Sidebar (Static / Fixed Non-Scrollable) */}
      <div className="hidden md:flex h-full shrink-0 z-30">
        <AppSidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      </div>

      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs md:hidden animate-in fade-in duration-200 motion-reduce:animate-none"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Navigation Drawer */}
      <div
        role="dialog"
        aria-modal={mobileMenuOpen ? "true" : undefined}
        aria-label="Studio Navigation"
        aria-hidden={!mobileMenuOpen}
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-[clamp(272px,84vw,380px)] max-w-[calc(100vw-2.25rem)] h-[100dvh] flex flex-col overflow-hidden bg-sidebar border-r border-sidebar-border pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] transition-transform duration-300 ease-out motion-reduce:transition-none md:hidden shadow-2xl",
          mobileMenuOpen ? "translate-x-0 visible" : "-translate-x-full invisible pointer-events-none",
        )}
      >
        <div className="flex h-14 sm:h-16 items-center justify-between gap-3 border-b border-sidebar-border bg-surface-elevated px-4 shrink-0">
          <Link
            to="/studio/website"
            className="flex items-center min-w-0 shrink"
            onClick={() => setMobileMenuOpen(false)}
          >
            <BrandLogo
              variant="horizontal"
              size="xs"
              className="min-w-0 [&_span]:max-[360px]:text-[10.5px] [&_span]:max-[360px]:tracking-[0.08em]"
            />
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="flex size-10 shrink-0 items-center justify-center rounded-md text-foreground/80 hover:bg-surface-secondary hover:text-foreground transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Close navigation menu"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="flex-1 min-h-0 overflow-hidden">
          <AppSidebar
            mobileMode
            collapsed={false}
            onToggleCollapse={() => {}}
            resizable={false}
            onNavigate={() => setMobileMenuOpen(false)}
          />
        </div>
      </div>

      {/* Main Command Workspace Area (Independently Scrollable) */}
      <div className="flex-1 flex flex-col h-full min-w-0 overflow-y-auto overflow-x-hidden">
        {/* Top Command Bar */}
        <header className="sticky top-0 z-30 shrink-0 flex h-14 sm:h-16 items-center justify-between gap-3 border-b border-border bg-card/95 px-3.5 backdrop-blur sm:px-8">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="flex size-10 items-center justify-center rounded-md text-foreground hover:bg-muted md:hidden cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link to="/studio/website" className="md:hidden flex items-center min-w-0">
              <BrandLogo variant="horizontal" size="xs" />
            </Link>
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Notification Center Trigger */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="Notifications"
                  className="relative flex size-10 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
                >
                  <Bell className="h-4 w-4" />
                  {unreadNotifs.length > 0 && (
                    <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
                    </span>
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[calc(100vw-2rem)] sm:w-80 bg-popover border-border p-0">
                <div className="flex items-center justify-between border-b border-border px-4 py-3">
                  <span className="text-xs font-semibold text-foreground uppercase tracking-wider">
                    Notifications ({unreadNotifs.length})
                  </span>
                  <Link
                    to="/studio/notifications"
                    className="text-[11px] text-accent hover:underline"
                  >
                    View all
                  </Link>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-border">
                  {unreadNotifs.length === 0 ? (
                    <p className="p-4 text-center text-xs text-muted-foreground">No new notifications</p>
                  ) : (
                    unreadNotifs.slice(0, 4).map((n) => (
                      <Link
                        key={n.id}
                        to="/studio/notifications"
                        className="block p-3 text-xs transition-colors hover:bg-muted/50 bg-accent/5 font-medium"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-foreground">{n.title}</span>
                        </div>
                      </Link>
                    ))
                  )}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Owner Profile Avatar Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2.5 pl-2 border-l border-border hover:opacity-85 transition-opacity cursor-pointer text-left focus:outline-none">
                  <UserAvatar
                    avatarUrl={session?.avatarUrl || (session as any)?.picture}
                    name={session?.fullName || "Studio Owner"}
                    initials={
                      session?.fullName
                        ? session.fullName
                            .trim()
                            .split(/\s+/)
                            .map((w) => w[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase()
                        : "SO"
                    }
                    className="h-8 w-8 bg-accent/20 border border-accent/40 text-accent font-medium text-xs"
                  />
                  <div className="hidden lg:block text-left">
                    <p className="text-xs font-medium text-foreground leading-none">
                      {session?.fullName || "Studio Owner"}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      {session?.roles?.includes("admin")
                        ? session?.title && session.title.toLowerCase() !== "client"
                          ? session.title
                          : "Admin"
                        : session?.isStaff
                          ? session?.title && session.title.toLowerCase() !== "client"
                            ? session.title
                            : "Studio Staff"
                          : session?.title || "Client"}
                    </p>
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-popover border-border">
                <DropdownMenuLabel className="font-normal py-2">
                  <p className="text-xs font-semibold text-foreground">
                    {session?.fullName || "Studio Owner"}
                  </p>
                  {session?.email && (
                    <p className="text-[10px] text-muted-foreground truncate">{session.email}</p>
                  )}
                  <span className="inline-block mt-1 text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-accent/15 text-accent border border-accent/30 font-semibold">
                    {session?.roles?.includes("admin")
                      ? "Admin"
                      : session?.isStaff
                        ? "Staff"
                        : "Client"}
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => setShowLogoutConfirm(true)}
                  className="gap-2 cursor-pointer text-xs text-destructive hover:bg-destructive/10 hover:text-destructive focus:bg-destructive/10 focus:text-destructive"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Workspace Body */}
        <main className="flex-1 px-3.5 py-5 pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:px-8 sm:py-8 max-w-[1600px] w-full mx-auto min-w-0">
          {children}
        </main>
      </div>

      {/* Sign Out Confirmation Modal */}
      <AlertDialog open={showLogoutConfirm} onOpenChange={setShowLogoutConfirm}>
        <AlertDialogContent className="max-w-md bg-card border-border shadow-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-lg font-sans font-semibold tracking-tight text-foreground flex items-center gap-2">
              <LogOut className="h-5 w-5 text-destructive" />
              Confirm Sign Out
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-muted-foreground leading-relaxed pt-1">
              Are you sure you want to sign out of Right Angle Design Studio? You will need to enter your email and password to access the studio dashboard again.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-5 gap-2 sm:gap-3">
            <AlertDialogCancel className="cursor-pointer">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmSignOut}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 cursor-pointer font-medium"
            >
              Sign Out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Global Search Dialog Modal */}
      <GlobalSearchModal isOpen={searchModalOpen} onClose={() => setSearchModalOpen(false)} />

      {/* Universal Quick Action Modal */}
      <QuickActionModal
        isOpen={quickActionModal.open}
        actionType={quickActionModal.type}
        onClose={() => setQuickActionModal({ open: false, type: "project" })}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ["studio"] })}
      />
    </div>
  );
}

export function PageTitle({
  eyebrow,
  title,
  actions,
}: {
  eyebrow?: string;
  title: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-5 sm:mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 border-b border-border/60 pb-4 sm:pb-5">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="mt-1 text-xl sm:text-2xl font-sans font-semibold tracking-tight text-foreground break-words">
          {title}
        </h1>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full sm:w-auto">{actions}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: string | number;
  hint?: string;
  tone?: "default" | "warn" | "accent" | "success";
}) {
  return (
    <div className="rounded border border-border bg-card p-4 transition-all hover:border-accent/40">
      <p className="eyebrow">{label}</p>
      <p
        className={cn(
          "mt-2.5 font-sans font-bold tabular-nums text-2xl sm:text-3xl leading-none text-foreground",
          tone === "warn" && "text-destructive",
          tone === "accent" && "text-accent",
          tone === "success" && "text-emerald-600",
        )}
      >
        {value}
      </p>
      {hint && <p className="mt-2 text-xs text-foreground/80 font-medium">{hint}</p>}
    </div>
  );
}

export function Panel({
  title,
  action,
  children,
  className,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded border border-border bg-card overflow-hidden", className)}>
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3 sm:px-5 sm:py-3.5 bg-muted/20">
        <h2 className="text-xs sm:text-sm font-semibold tracking-[0.08em] uppercase text-foreground/85 truncate">
          {title}
        </h2>
        {action}
      </div>
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}

export function EmptyState({ message }: { message: string }) {
  return <p className="py-8 text-center text-sm text-foreground/75 italic">{message}</p>;
}

export function LoadingBlock({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="space-y-3 py-12 text-center">
      <p className="text-xs sm:text-sm text-foreground/80 uppercase tracking-[0.08em] font-semibold">{label}</p>
      <div className="h-0.5 w-36 mx-auto animate-pulse bg-accent" />
    </div>
  );
}

export function ErrorBlock({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div className="rounded border border-destructive/40 bg-destructive/5 p-5 text-center">
      <p className="text-sm text-destructive font-medium">
        {error instanceof Error ? error.message : "Something went wrong loading this studio view."}
      </p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-3 text-xs sm:text-sm font-semibold" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export const STAGE_LABELS: Record<string, string> = {
  brief: "Client Brief",
  site_visit: "Site Survey",
  concept: "Concept & Mood",
  design_development: "Design Development",
  client_approval: "Client Approval",
  quotation: "Quotation & BOQ",
  execution: "On-Site Execution",
  installation: "Joinery & Installation",
  final_inspection: "Snagging & Inspection",
  handover: "Final Handover",
  completed: "Completed Project",
};

export const LEAD_STAGES = [
  "new",
  "contacted",
  "site_visit",
  "proposal",
  "negotiation",
  "won",
  "lost",
] as const;

export const LEAD_STAGE_LABELS: Record<string, string> = {
  new: "New Inquiry",
  contacted: "Contacted",
  site_visit: "Site Consultation",
  proposal: "Proposal Sent",
  negotiation: "In Negotiation",
  won: "Converted (Won)",
  lost: "Archived / Lost",
};

export const TASK_STATUSES = ["todo", "in_progress", "blocked", "done"] as const;

export const TASK_STATUS_LABELS: Record<string, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  blocked: "Blocked",
  done: "Completed",
};

export function inr(value: number | null | undefined) {
  const n = Number(value ?? 0);
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)} Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(2)} L`;
  return `₹${n.toLocaleString("en-IN")}`;
}

export function shortDate(value: string | Date | null | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
