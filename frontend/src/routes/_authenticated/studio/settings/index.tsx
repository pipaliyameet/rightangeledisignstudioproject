import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  Settings,
  ShieldCheck,
  Building,
  CreditCard,
  Bell,
  HardDrive,
  FileSpreadsheet,
  Save,
  Clock,
  Search,
  User,
  Phone,
  CheckCircle2,
  Plus,
  Trash2,
  Lock,
  AlertTriangle,
} from "lucide-react";
import { getStudioAuditLog } from "@/lib/studio-admin.functions";
import { updateUserProfile } from "@/lib/session.functions";
import { useSession } from "@/hooks/useSession";
import { useSiteContact } from "@/hooks/useSiteContact";
import { publicService } from "@/services/public.service";
import { adminSecurityService, type AllowedAdminEmailEntry } from "@/services/adminSecurity.service";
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
import { broadcastCmsUpdate } from "@/lib/cms-live-sync";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import {
  AppShell,
  EmptyState,
  ErrorBlock,
  LoadingBlock,
  PageTitle,
  Panel,
  shortDate,
} from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/_authenticated/studio/settings/")({
  component: StudioSettingsPage,
  head: () => ({
    meta: [
      { title: "Studio Settings & Audit Trail — Right-Angle-Design-Studio" },
      {
        name: "description",
        content:
          "Practice settings, GST configuration, cloud storage, and chronological tamper-evident audit logs.",
      },
    ],
  }),
});

function StudioSettingsPage() {
  const queryClient = useQueryClient();
  const fetchAudit = useServerFn(getStudioAuditLog);
  const updateProfileFn = useServerFn(updateUserProfile);
  const { data: session } = useSession();

  const {
    data: auditLog,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["studio", "audit-log"],
    queryFn: () => fetchAudit(),
  });

  const [activeTab, setActiveTab] = useState("account");
  const [auditSearch, setAuditSearch] = useState("");

  // Security: Allowed Admin Emails State
  const [newAllowedEmail, setNewAllowedEmail] = useState("");
  const [allowedEmailError, setAllowedEmailError] = useState<string | null>(null);
  const [pendingDeleteEntry, setPendingDeleteEntry] = useState<AllowedAdminEmailEntry | null>(null);

  const {
    data: allowedEmailsData,
    isLoading: isAllowedEmailsLoading,
    isError: isAllowedEmailsError,
    error: allowedEmailsQueryError,
    refetch: refetchAllowedEmails,
  } = useQuery({
    queryKey: ["admin", "security", "allowed-emails"],
    queryFn: () => adminSecurityService.listAllowedEmails(),
    enabled: Boolean(session?.roles?.includes("admin")),
    retry: 1,
  });

  const addAllowedEmailMutation = useMutation({
    mutationFn: (email: string) => adminSecurityService.addAllowedEmail(email),
    onSuccess: () => {
      setNewAllowedEmail("");
      setAllowedEmailError(null);
      toast.success("Authorized admin email added.");
      queryClient.invalidateQueries({ queryKey: ["admin", "security", "allowed-emails"] });
      queryClient.invalidateQueries({ queryKey: ["studio", "audit-log"] });
    },
    onError: (err: any) => {
      const msg = err?.message || "Could not add allowed admin email.";
      setAllowedEmailError(msg);
      toast.error(msg);
    },
  });

  const removeAllowedEmailMutation = useMutation({
    mutationFn: (id: string) => adminSecurityService.removeAllowedEmail(id),
    onSuccess: () => {
      setPendingDeleteEntry(null);
      toast.success("Allowed email removed.", {
        description: "Future admin logins and active sessions for that email are revoked.",
      });
      queryClient.invalidateQueries({ queryKey: ["admin", "security", "allowed-emails"] });
      queryClient.invalidateQueries({ queryKey: ["studio", "audit-log"] });
    },
    onError: (err: any) => {
      setPendingDeleteEntry(null);
      toast.error(err?.message || "Could not remove allowed admin email.");
    },
  });

  const handleAddAllowedEmail = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newAllowedEmail.trim();
    if (!trimmed) {
      setAllowedEmailError("Please enter an email address.");
      return;
    }
    const atIndex = trimmed.indexOf("@");
    const dotAfterAt = atIndex > 0 ? trimmed.indexOf(".", atIndex + 2) : -1;
    if (atIndex <= 0 || dotAfterAt <= atIndex + 1 || dotAfterAt === trimmed.length - 1 || /\s/.test(trimmed)) {
      setAllowedEmailError("Please enter a valid email address.");
      return;
    }
    setAllowedEmailError(null);
    addAllowedEmailMutation.mutate(trimmed);
  };

  const { phone: sitePhone, countryCode: siteCountryCode, whatsappNumber: siteWhatsapp } = useSiteContact();

  // Business Contact Settings State (Centralized MongoDB Singleton)
  const [contactCountryCode, setContactCountryCode] = useState(siteCountryCode || "+91");
  const [contactPhone, setContactPhone] = useState(sitePhone || "");
  const [contactWhatsapp, setContactWhatsapp] = useState("");
  const [contactSavedBanner, setContactSavedBanner] = useState<string | null>(null);

  useEffect(() => {
    if (sitePhone) {
      setContactPhone(sitePhone);
    }
    if (siteCountryCode) {
      setContactCountryCode(siteCountryCode);
    }
  }, [sitePhone, siteCountryCode]);

  const contactMutation = useMutation({
    mutationFn: async (payload: { phoneNumber: string; countryCode?: string; whatsappNumber?: string }) => {
      return publicService.updateContactSettings(payload);
    },
    onSuccess: (res) => {
      const updatedDisplay = res?.contact?.displayPhoneNumber || contactPhone;
      setContactSavedBanner(`Live across entire website: ${updatedDisplay}`);
      toast.success("Business contact settings saved!", {
        description: `All pages, header, footer, call & WhatsApp links now use ${updatedDisplay}.`,
      });
      queryClient.invalidateQueries({ queryKey: ["public-settings"] });
      queryClient.invalidateQueries({ queryKey: ["session"] });
      queryClient.invalidateQueries({ queryKey: ["studio"] });
      queryClient.invalidateQueries({ queryKey: ["home-content"] });
      queryClient.refetchQueries({ queryKey: ["public-settings"] });
      broadcastCmsUpdate({ type: "contact" });
    },
    onError: (err: any) => {
      setContactSavedBanner(null);
      toast.error(err?.message || "Failed to update business contact settings.");
    },
  });

  const handleContactSave = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = contactPhone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 15) {
      toast.error("Please enter a valid 10 to 15 digit business phone number.");
      return;
    }
    if (contactWhatsapp.trim()) {
      const waDigits = contactWhatsapp.replace(/\D/g, "");
      if (waDigits.length < 10 || waDigits.length > 15) {
        toast.error("Please enter a valid 10 to 15 digit WhatsApp number (or leave blank to use primary).");
        return;
      }
    }
    contactMutation.mutate({
      phoneNumber: contactPhone.trim(),
      countryCode: contactCountryCode.trim() || "+91",
      ...(contactWhatsapp.trim() ? { whatsappNumber: contactWhatsapp.trim() } : {}),
    });
  };

  // Owner Account State
  const [fullName, setFullName] = useState(session?.fullName || "");
  const [userTitle, setUserTitle] = useState(session?.title || "Studio Owner & Principal");
  const [userPhone, setUserPhone] = useState(session?.phone || sitePhone);

  // Keep state updated when session or sitePhone loads
  useEffect(() => {
    if (session) {
      setFullName((prev) => prev || session.fullName || "");
      setUserTitle((prev) => prev || session.title || "Studio Owner & Principal");
      if (session.phone) {
        setUserPhone(session.phone);
      } else if (sitePhone) {
        setUserPhone(sitePhone);
      }
    }
  }, [session, sitePhone]);

  const profileMutation = useMutation({
    mutationFn: async (payload: { fullName: string; title: string; phone?: string }) => {
      return updateProfileFn({ data: payload });
    },
    onSuccess: () => {
      toast.success("Account profile & site-wide phone number updated!");
      queryClient.invalidateQueries({ queryKey: ["session"] });
      queryClient.invalidateQueries({ queryKey: ["studio"] });
      queryClient.invalidateQueries({ queryKey: ["public-settings"] });
      queryClient.invalidateQueries({ queryKey: ["home-content"] });
      broadcastCmsUpdate();
    },
    onError: (err: any) => {
      toast.error(err?.message || "Failed to update account profile.");
    },
  });

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      toast.error("Please enter your name.");
      return;
    }
    profileMutation.mutate({
      fullName: fullName.trim(),
      title: userTitle.trim(),
      phone: userPhone.trim(),
    });
  };

  const [studioProfile, setStudioProfile] = useState({
    studioName: "Right-Angle-Design-Studio",
    tagline: "Architecture & Bespoke Interior Sanctuary",
    gstin: "24AAACA1234F1Z5",
    pan: "AAACA1234F",
    email: "rightangle011@gmail.com",
    phone: sitePhone,
    address: "Right-Angle-Design-Studio HQ, Racecourse Ring Road, Rajkot 360001, Gujarat",
    currency: "INR (₹)",
    taxRate: "18%",
  });

  useEffect(() => {
    if (sitePhone) {
      setStudioProfile((prev) => ({ ...prev, phone: sitePhone }));
    }
  }, [sitePhone]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (studioProfile.phone.trim()) {
      profileMutation.mutate({
        fullName: fullName.trim() || session?.fullName || "Studio Owner",
        title: userTitle.trim(),
        phone: studioProfile.phone.trim(),
      });
    } else {
      toast.success("Studio settings successfully saved and synced.");
    }
  };

  const filteredAudit = (auditLog ?? []).filter((entry) => {
    if (!auditSearch) return true;
    const q = auditSearch.toLowerCase();
    return [entry.action, entry.entity_type, entry.entity_title, entry.user_name, entry.detail]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(q));
  });

  return (
    <AppShell>
      <PageTitle eyebrow="Studio Governance & Configuration" title="Settings & Audit Trail" />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <div className="no-scrollbar overflow-x-auto -mx-3.5 px-3.5 sm:mx-0 sm:px-0">
          <TabsList className="inline-flex w-max sm:w-auto bg-card border border-border p-1 h-auto">
            <TabsTrigger value="account" className="text-xs gap-1.5 shrink-0 px-3 py-1.5">
              <User className="size-3.5" />
              <span>Owner Account Profile</span>
            </TabsTrigger>
            <TabsTrigger value="security" className="text-xs gap-1.5 shrink-0 px-3 py-1.5">
              <ShieldCheck className="size-3.5" />
              <span>Security</span>
            </TabsTrigger>
          </TabsList>
        </div>

        {/* 0. OWNER ACCOUNT PROFILE */}
        <TabsContent value="account" className="space-y-6 max-w-2xl">
          <form
            onSubmit={handleProfileSave}
            className="rounded border border-border bg-card p-4 sm:p-6 space-y-4 text-xs shadow-xs"
          >
            <div className="flex items-center gap-3 pb-3 border-b border-border">
              <div className="flex size-12 items-center justify-center rounded-full bg-accent/20 border border-accent/40 text-accent font-medium text-base">
                {fullName
                  ? fullName
                      .trim()
                      .split(/\s+/)
                      .map((w) => w[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()
                  : "SO"}
              </div>
              <div>
                <h3 className="font-display text-base text-foreground font-medium">
                  {fullName || "Studio Owner"}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {session?.email || "owner@studio.com"} •{" "}
                  <span className="text-accent font-medium">
                    {userTitle || "Studio Owner & Principal"}
                  </span>
                </p>
              </div>
            </div>

            <div>
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Your Full Name *
              </Label>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ravi Pipaliya"
                className="mt-1.5"
                required
              />
              <p className="text-[11px] text-muted-foreground mt-1">
                This name is displayed in the top bar, project approvals, and media upload logs.
              </p>
            </div>

            <div>
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Professional Title / Role
              </Label>
              <Input
                value={userTitle}
                onChange={(e) => setUserTitle(e.target.value)}
                placeholder="e.g. Studio Principal & Founder"
                className="mt-1.5"
              />
            </div>

            <div>
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Phone Number
              </Label>
              <Input
                value={userPhone}
                onChange={(e) => setUserPhone(e.target.value)}
                placeholder="+91 98250 99881"
                className="mt-1.5"
              />
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                disabled={profileMutation.isPending}
                className="bg-accent text-accent-foreground hover:bg-accent/90 text-xs px-5 cursor-pointer gap-1.5"
              >
                <Save className="size-3.5" />
                <span>{profileMutation.isPending ? "Saving Profile…" : "Save Account Profile"}</span>
              </Button>
            </div>
          </form>
        </TabsContent>

        <TabsContent value="security" className="space-y-6 max-w-3xl">
          <div className="rounded border border-border bg-card p-4 sm:p-6 space-y-5 text-xs shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-border">
              <div className="flex items-start gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-accent/15 border border-accent/30 text-accent shrink-0">
                  <ShieldCheck className="size-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Allowed Admin Emails</h3>
                  <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
                    Manage which email addresses are permitted to access the admin panel.
                  </p>
                </div>
              </div>
              <Badge variant="outline" className="font-mono text-[10px] gap-1 text-accent border-accent/30">
                <Lock className="size-3" />
                <span>Admin Access Control</span>
              </Badge>
            </div>

            <div className="rounded-md border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-[11px] text-foreground/90 flex items-start gap-2.5">
              <AlertTriangle className="size-4 text-warning shrink-0 mt-0.5" />
              <span>
                Only emails in this allowlist with an active admin account and valid credentials can sign in to the studio admin panel.
              </span>
            </div>

            {/* Add Allowed Email Form */}
            <form onSubmit={handleAddAllowedEmail} className="space-y-2">
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Authorize Admin Email Address
              </Label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <Input
                  type="email"
                  value={newAllowedEmail}
                  onChange={(e) => {
                    setNewAllowedEmail(e.target.value);
                    if (allowedEmailError) setAllowedEmailError(null);
                  }}
                  placeholder="admin@rightangle.design"
                  disabled={addAllowedEmailMutation.isPending}
                  className="flex-1"
                />
                <Button
                  type="submit"
                  disabled={addAllowedEmailMutation.isPending}
                  className="bg-accent text-accent-foreground hover:bg-accent/90 text-xs px-4 cursor-pointer gap-1.5 shrink-0"
                >
                  <Plus className="size-3.5" />
                  <span>{addAllowedEmailMutation.isPending ? "Adding…" : "Add Email"}</span>
                </Button>
              </div>
              {allowedEmailError && (
                <p className="text-[11px] text-destructive font-medium">{allowedEmailError}</p>
              )}
            </form>

            {/* Authorized Entries List */}
            <div className="space-y-2.5 pt-2 border-t border-border">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                  Authorized Entries ({allowedEmailsData?.total ?? 0})
                </span>
                {allowedEmailsData?.isRecoveryProtected && (
                  <span className="text-[10px] text-muted-foreground">
                    Final entry protected from deletion for admin recovery
                  </span>
                )}
              </div>

              {isAllowedEmailsLoading ? (
                <LoadingBlock label="Loading authorized admin entries..." />
              ) : isAllowedEmailsError ? (
                <ErrorBlock
                  error={allowedEmailsQueryError || "Unable to load allowed admin emails."}
                  onRetry={() => refetchAllowedEmails()}
                />
              ) : !allowedEmailsData?.items?.length ? (
                <EmptyState
                  message="No authorized admin emails. Add at least one authorized admin email above to enable admin panel access."
                />
              ) : (
                <div className="divide-y divide-border rounded-md border border-border bg-background/60">
                  {allowedEmailsData.items.map((entry) => {
                    const isLastEntry = allowedEmailsData.isRecoveryProtected;
                    const isDeletingThis =
                      removeAllowedEmailMutation.isPending && pendingDeleteEntry?.id === entry.id;
                    return (
                      <div
                        key={entry.id}
                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex size-8 items-center justify-center rounded-full bg-accent/10 text-accent shrink-0">
                            <Lock className="size-3.5" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-foreground">{entry.email}</span>
                              <Badge
                                variant="secondary"
                                className="text-[10px] uppercase tracking-wider bg-success/15 text-success border-success/20"
                              >
                                {entry.status}
                              </Badge>
                            </div>
                            <p className="text-[10px] text-muted-foreground mt-0.5">
                              Added {shortDate(entry.createdAt)} · by {entry.creatorName}
                            </p>
                          </div>
                        </div>

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isLastEntry || removeAllowedEmailMutation.isPending}
                          onClick={() => setPendingDeleteEntry(entry)}
                          title={
                            isLastEntry
                              ? "Cannot remove the final remaining recovery account"
                              : "Remove authorized email"
                          }
                          className="text-[11px] h-8 gap-1.5 text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/30 cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 className="size-3.5" />
                          <span>{isDeletingThis ? "Removing…" : "Remove"}</span>
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <AlertDialog
            open={Boolean(pendingDeleteEntry)}
            onOpenChange={(open) => {
              if (!open && !removeAllowedEmailMutation.isPending) setPendingDeleteEntry(null);
            }}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Remove Authorized Admin Email?</AlertDialogTitle>
                <AlertDialogDescription>
                  Removing <strong className="text-foreground">{pendingDeleteEntry?.email}</strong> from this allowlist will immediately block future admin panel logins and revoke active sessions for this email address.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={removeAllowedEmailMutation.isPending}>
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  disabled={removeAllowedEmailMutation.isPending}
                  onClick={(e) => {
                    e.preventDefault();
                    if (pendingDeleteEntry) {
                      removeAllowedEmailMutation.mutate(pendingDeleteEntry.id);
                    }
                  }}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {removeAllowedEmailMutation.isPending ? "Removing…" : "Remove Access"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </TabsContent>

      </Tabs>
    </AppShell>
  );
}
