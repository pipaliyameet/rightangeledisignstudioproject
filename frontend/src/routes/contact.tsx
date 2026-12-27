import { createFileRoute } from "@tanstack/react-router";
import { PublicShell, WhatsAppIcon } from "@/components/site/PublicShell";
import { ShareSiteButton } from "@/components/site/ShareSiteButton";
import { ConsultationForm } from "@/components/site/ConsultationForm";
import { STUDIO_DETAILS } from "@/lib/public.functions";
import {
  Phone,
  Mail,
  Instagram,
  Facebook,
  MapPin,
  Clock,
  ArrowUpRight,
  ExternalLink,
  ShieldCheck,
  ChevronDown,
  Building2,
  Calendar,
  Sparkles,
  Award,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { buildSeoHead } from "@/lib/seo";
import { useSiteContact } from "@/hooks/useSiteContact";
import { STUDIO_YEARS_EXPERIENCE } from "@/lib/homepage-content";

export const Route = createFileRoute("/contact")({
  component: ContactPage,
  head: () =>
    buildSeoHead({
      title: "Find a Studio & Book a Consultation | Right Angle Design Studio",
      ogTitle: "Find a Studio — Right Angle Design Studio",
      description:
        "Visit our studios in Jetpur (HQ) and Rajkot, or schedule an on-site consultation in Ahmedabad. 15+ years of turnkey interior architecture since 2011.",
      path: "/contact",
    }),
});

const FAQS = [
  {
    q: "At what stage of our property purchase should we contact the studio?",
    a: "Ideally before architectural partition walls are erected or during structural shell handover. Early engagement allows us to optimize daylight angles, plumbing runs, and AC routing without costly demolition.",
  },
  {
    q: "Do you undertake complete turnkey execution or only design drawings?",
    a: "We offer both. However, over 85% of our commissions are delivered as complete turnkey design-and-build projects, where we hold single-point accountability for fabrication, contractors, procurement, and handover.",
  },
  {
    q: "Do you take up projects outside Jetpur, Rajkot and Ahmedabad?",
    a: "Yes. We manage turnkey residential, penthouse, villa, and commercial interior commissions across Gujarat and pan-India with dedicated on-site supervision.",
  },
  {
    q: "What is your typical project timeline?",
    a: "A comprehensive turnkey residential interior (3,000–6,000 sq ft) typically spans 6 to 10 months from initial conceptual sketches through to off-site CNC pressing, on-site civil prep, and white-glove handover.",
  },
  {
    q: "How does your pricing and billing structure work?",
    a: "We operate on clear, itemized Bill of Quantities (BOQ) with transparent stage-linked payment milestones. There are zero hidden costs, and all specifications are locked before procurement begins.",
  },
  {
    q: "What quality standards and post-handover support do you offer?",
    a: `With over ${STUDIO_YEARS_EXPERIENCE} years of turnkey execution experience (since 2011), every project undergoes our 154-point quality inspection checklist, uses verified architectural-grade materials, and includes dedicated post-handover support.`,
  },
];

export function ContactPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const { phone, telHref, whatsappNumber, whatsappFormatted } = useSiteContact();

  // Exact prefilled WhatsApp message:
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    "Hello, I would like to discuss my interior design project.",
  )}`;

  const jetpurMapsUrl =
    "https://www.google.com/maps/place/Right+Angle+Design+Studio/@21.7478479,70.6124044,17z/data=!4m14!1m7!3m6!1s0x3957f3217145c5a9:0x5511871d3726d602!2sRight+Angle+Design+Studio!8m2!3d21.7478479!4d70.6149793!16s%2Fg%2F11svbd8k13!3m5!1s0x3957f3217145c5a9:0x5511871d3726d602!8m2!3d21.7478479!4d70.6149793!16s%2Fg%2F11svbd8k13?entry=ttu&g_ep=EgoyMDI2MTExMC4wIKXMDSoASAFQAw%3D%3D";
  const rajkotMapsUrl =
    "https://www.google.com/maps/place/RK+Empire/@22.2627491,70.7839947,17z/data=!3m1!4b1!4m6!3m5!1s0x3959ca5dbe7afda3:0x6d8e1af5be0f4126!8m2!3d22.2627491!4d70.7865696!16s%2Fg%2F11gd7l319v?entry=ttu&g_ep=EgoyMDI2MTExMC4wIKXMDSoASAFQAw%3D%3D";

  return (
    <PublicShell hideFloatingWhatsApp>
      {/* =========================================================================
          HERO / PAGE HEADER (Properly Padded, No Clip Behind Header)
          ========================================================================= */}
      <section className="border-b border-border bg-surface py-7 sm:py-10">
        <div className="mx-auto max-w-[1520px] px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-mono tracking-[0.22em] uppercase text-accent font-semibold mb-1.5">
                FIND A STUDIO · GUJARAT & PAN-INDIA
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-normal text-foreground tracking-tight leading-tight">
                Visit Our Studios or Book Consultation
              </h1>
            </div>

            <div className="flex flex-col md:items-end gap-2 shrink-0 self-start md:self-auto">
              <div className="flex flex-wrap items-baseline gap-2.5 md:justify-end">
                <span className="font-display text-3xl sm:text-4xl font-bold text-accent leading-none">
                  {STUDIO_YEARS_EXPERIENCE} Years
                </span>
                <span className="text-xs font-mono uppercase tracking-[0.16em] text-muted-foreground">
                  Experience · Since 2011
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 md:justify-end">
                <div className="inline-flex items-center gap-2 text-xs font-mono text-text-secondary">
                  <ShieldCheck className="size-4 text-accent stroke-[2.2] shrink-0" />
                  <span>Founder & Principal: <strong className="text-foreground">Ravi Pipaliya</strong></span>
                </div>
                <ShareSiteButton label="Share" align="right" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          PROMINENT 3-STUDIO LOCATION CARDS (Full Width Showcase, No Squeezing)
          ========================================================================= */}
      <section id="studios" className="border-b border-divider bg-background py-8 sm:py-10">
        <div className="mx-auto max-w-[1520px] px-4 sm:px-6 lg:px-10">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <MapPin className="size-4.5 text-accent stroke-[2.3]" />
              <h2 className="text-xs font-mono uppercase tracking-[0.18em] font-bold text-foreground">
                Studio Locations & Experience Hubs
              </h2>
            </div>
            <span className="text-xs font-mono text-muted-foreground hidden sm:inline">
              Jetpur · Rajkot · Ahmedabad
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
            {/* 1. Jetpur Studio (HQ) */}
            <div className="rounded-xl border-2 border-accent/35 bg-surface-elevated p-5 sm:p-6 flex flex-col justify-between shadow-xs hover:border-accent hover:shadow-md transition-all">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="font-display text-lg sm:text-xl font-bold text-foreground">Jetpur Studio</h3>
                  <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full bg-accent text-accent-foreground font-bold tracking-wider">
                    HQ Studio
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-text-secondary leading-relaxed font-sans">
                  1st Floor, Shree Nathji Complex, Junagadh Road, Jetpur, Gujarat - 360370
                </p>
                <p className="mt-2.5 text-[11px] text-text-muted font-mono flex items-center gap-1.5">
                  <Clock className="size-3.5 text-accent" /> Mon – Sat: 10:00 AM – 7:00 PM
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-divider flex items-center justify-between gap-2">
                <a
                  href={telHref}
                  className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-accent hover:underline"
                >
                  📞 {phone}
                </a>
                <a
                  href={jetpurMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-sans font-semibold text-text-secondary hover:text-accent flex items-center gap-1"
                >
                  <span>Map</span>
                  <ExternalLink className="size-3.5" />
                </a>
              </div>
            </div>

            {/* 2. Rajkot Studio (Design Hub) */}
            <div className="rounded-xl border border-border bg-surface-elevated p-5 sm:p-6 flex flex-col justify-between shadow-xs hover:border-accent hover:shadow-md transition-all">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="font-display text-lg sm:text-xl font-bold text-foreground">Rajkot Studio</h3>
                  <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full bg-surface-secondary text-foreground font-bold tracking-wider">
                    Design Studio
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-text-secondary leading-relaxed font-sans">
                  919, RK Empire, Near Mavdi Bridge, 150 Ft. Ring Road, Rajkot - 360004
                </p>
                <p className="mt-2.5 text-[11px] text-text-muted font-mono flex items-center gap-1.5">
                  <Clock className="size-3.5 text-accent" /> Mon – Sat: 10:00 AM – 7:00 PM
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-divider flex items-center justify-between gap-2">
                <a
                  href={telHref}
                  className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-accent hover:underline"
                >
                  📞 {phone}
                </a>
                <a
                  href={rajkotMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-sans font-semibold text-text-secondary hover:text-accent flex items-center gap-1"
                >
                  <span>Map</span>
                  <ExternalLink className="size-3.5" />
                </a>
              </div>
            </div>

            {/* 3. Ahmedabad (Coming Soon) */}
            <div className="rounded-xl border border-border bg-surface-elevated p-5 sm:p-6 flex flex-col justify-between shadow-xs hover:border-accent hover:shadow-md transition-all">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="font-display text-lg sm:text-xl font-bold text-foreground">Ahmedabad Studio</h3>
                  <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full bg-warning/15 text-warning font-bold tracking-wider">
                    Coming Soon
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-text-secondary leading-relaxed font-sans">
                  Upcoming Studio Office — Opening Soon in Ahmedabad. On-site client consultations & project bookings are currently available by appointment.
                </p>
                <p className="mt-2 text-[11px] text-text-muted font-mono italic">
                  *New Ahmedabad office launching soon; Ravi Pipaliya personally visits your site for measurements & turnkey planning
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-divider flex items-center justify-between gap-2">
                <a
                  href={telHref}
                  className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-accent hover:underline"
                >
                  📞 {phone}
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-sans font-semibold text-success hover:underline flex items-center gap-1"
                >
                  <span>Book Site Visit</span>
                  <ArrowUpRight className="size-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          BALANCED WORKSPACE: LEFT CONTACT CHANNELS + RIGHT INQUIRY FORM
          Both columns now have equal vertical height — ZERO empty void!
          ========================================================================= */}
      <section id="consultation" className="py-10 sm:py-14 bg-surface">
        <div className="mx-auto max-w-[1520px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">

            {/* ===================================================================
                LEFT COLUMN: FAST CONTACT CHANNELS & STUDIO CREDENTIALS
                =================================================================== */}
            <div className="lg:col-span-5 space-y-4">

              {/* 1. WhatsApp Priority Card */}
              <div className="rounded-xl border-2 border-success/30 bg-surface-elevated p-5 sm:p-6 shadow-sm hover:border-success/50 transition-all">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-divider">
                  <div className="flex items-center gap-2 text-xs font-mono font-semibold text-success">
                    <span className="size-2 rounded-full bg-success animate-pulse" />
                    <span>Fastest Response · Online</span>
                  </div>
                  <span className="text-[10px] uppercase font-mono tracking-wider text-success font-bold bg-success/10 px-2 py-0.5 rounded">
                    Instant Chat
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-4">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-md">
                    <WhatsAppIcon className="size-7" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-mono font-medium">
                      Direct WhatsApp
                    </p>
                    <p className="text-lg sm:text-xl font-bold font-mono text-foreground">
                      {whatsappFormatted}
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 text-xs sm:text-sm font-semibold tracking-wider uppercase shadow-sm transition-all duration-200 cursor-pointer active:scale-95"
                  >
                    <WhatsAppIcon className="size-4" />
                    <span>Chat on WhatsApp Now</span>
                    <ArrowUpRight className="size-4" />
                  </a>
                </div>
              </div>

              {/* 2. Direct Phone & Studio Email (2-Column Grid) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Phone */}
                <div className="rounded-xl border border-border bg-surface-elevated p-4 flex flex-col justify-between shadow-2xs">
                  <div>
                    <div className="flex items-center gap-2 text-foreground mb-1">
                      <Phone className="size-4 text-accent stroke-[2.3]" />
                      <span className="text-xs font-mono uppercase font-bold tracking-wider">Direct Phone</span>
                    </div>
                    <p className="text-sm font-bold font-mono text-foreground mt-1">
                      {phone}
                    </p>
                    <p className="text-[11px] text-text-muted mt-0.5">Mon – Sat, 10am – 7pm</p>
                  </div>
                  <a
                    href={telHref}
                    className="mt-3.5 w-full inline-flex items-center justify-center rounded bg-surface-secondary hover:bg-accent hover:text-accent-foreground px-3 py-1.5 text-xs font-semibold text-foreground transition-colors"
                  >
                    Call Now
                  </a>
                </div>

                {/* Email */}
                <div className="rounded-xl border border-border bg-surface-elevated p-4 flex flex-col justify-between shadow-2xs">
                  <div>
                    <div className="flex items-center gap-2 text-foreground mb-1">
                      <Mail className="size-4 text-accent stroke-[2.3]" />
                      <span className="text-xs font-mono uppercase font-bold tracking-wider">Studio Email</span>
                    </div>
                    <p className="text-xs font-bold font-mono text-foreground mt-1 truncate">
                      {STUDIO_DETAILS.email}
                    </p>
                    <p className="text-[11px] text-text-muted mt-0.5">Replies within 24h</p>
                  </div>
                  <a
                    href={`mailto:${STUDIO_DETAILS.email}?subject=${encodeURIComponent("Interior Design Project Inquiry — Right Angle Design Studio")}`}
                    className="mt-3.5 w-full inline-flex items-center justify-center rounded bg-surface-secondary hover:bg-accent hover:text-accent-foreground px-3 py-1.5 text-xs font-semibold text-foreground transition-colors"
                  >
                    Send Email
                  </a>
                </div>
              </div>

              {/* 3. Instagram & Facebook (Side-by-Side Clean Grid) */}
              <div className="grid grid-cols-2 gap-3.5">
                <a
                  href={STUDIO_DETAILS.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-border bg-surface-elevated p-3.5 flex items-center justify-between group hover:border-accent hover:shadow-xs transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-pink-500/10 text-pink-700">
                      <Instagram className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-foreground group-hover:text-accent truncate">Instagram</p>
                      <p className="text-[10px] text-text-muted font-mono truncate">@right_angle</p>
                    </div>
                  </div>
                  <ExternalLink className="size-3 text-text-muted group-hover:text-accent shrink-0" />
                </a>

                <a
                  href={STUDIO_DETAILS.facebookUrl || "https://www.facebook.com/rightangle919"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-border bg-surface-elevated p-3.5 flex items-center justify-between group hover:border-accent hover:shadow-xs transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-700">
                      <Facebook className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-foreground group-hover:text-accent truncate">Facebook</p>
                      <p className="text-[10px] text-text-muted font-mono truncate">@rightangle919</p>
                    </div>
                  </div>
                  <ExternalLink className="size-3 text-text-muted group-hover:text-accent shrink-0" />
                </a>
              </div>

              {/* 4. Studio Guarantee & Standards Card */}
              <div className="rounded-xl border border-border bg-surface-elevated p-4.5 space-y-2.5 shadow-2xs">
                <p className="text-[10px] font-mono tracking-widest uppercase text-text-muted font-bold">
                  The Right Angle Commitment
                </p>
                <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                  <div className="p-2 rounded-lg bg-surface-secondary/70 border border-border/60">
                    <p className="text-sm sm:text-base font-bold text-accent font-display">{STUDIO_YEARS_EXPERIENCE} Yrs</p>
                    <p className="text-[9px] font-mono uppercase text-text-muted">Since 2011</p>
                  </div>
                  <div className="p-2 rounded-lg bg-surface-secondary/70 border border-border/60">
                    <p className="text-sm sm:text-base font-bold text-accent font-display">Turnkey</p>
                    <p className="text-[9px] font-mono uppercase text-text-muted">Execution</p>
                  </div>
                  <div className="p-2 rounded-lg bg-surface-secondary/70 border border-border/60">
                    <p className="text-sm sm:text-base font-bold text-accent font-display">154+</p>
                    <p className="text-[9px] font-mono uppercase text-text-muted">QC Checks</p>
                  </div>
                </div>
              </div>

            </div>

            {/* ===================================================================
                RIGHT COLUMN: INQUIRY FORM (BALANCED HEIGHT)
                =================================================================== */}
            <div className="lg:col-span-7">
              <ConsultationForm />
            </div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          FREQUENTLY ASKED QUESTIONS SECTION
          ========================================================================= */}
      <section className="py-12 sm:py-16 bg-background border-t border-border">
        <div className="mx-auto max-w-[1520px] px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-8">
            <div>
              <p className="text-[11px] font-mono tracking-[0.2em] uppercase text-accent font-bold mb-1">
                COMMON QUERIES
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-normal text-foreground">
                What to Expect When Working With Us
              </h2>
            </div>
            <p className="text-xs font-mono text-muted-foreground">
              Clear timelines · Turnkey accountability · Fixed BOQ
            </p>
          </div>

          {/* Mobile Single Column Stack */}
          <div className="flex flex-col gap-3 md:hidden">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className={cn(
                    "rounded-xl border transition-all duration-200 overflow-hidden self-start h-fit w-full",
                    isOpen
                      ? "border-accent/50 bg-surface-elevated shadow-xs"
                      : "border-border bg-surface hover:border-accent/40 hover:bg-surface-elevated"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between text-left p-4 select-none cursor-pointer gap-3"
                  >
                    <span
                      className={cn(
                        "text-xs sm:text-sm font-semibold leading-snug transition-colors",
                        isOpen ? "text-accent font-bold" : "text-foreground"
                      )}
                    >
                      {faq.q}
                    </span>
                    <div
                      className={cn(
                        "size-6 rounded-full flex items-center justify-center shrink-0 border transition-all duration-200",
                        isOpen
                          ? "bg-accent text-accent-foreground border-accent rotate-180"
                          : "border-border text-text-muted bg-surface-elevated"
                      )}
                    >
                      <ChevronDown className="size-3.5" />
                    </div>
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 pt-0 animate-in fade-in slide-in-from-top-1 duration-200">
                      <div className="pt-2.5 border-t border-divider">
                        <p className="text-xs sm:text-sm text-text-secondary leading-relaxed font-normal">
                          {faq.a}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Desktop 2 Independent Columns (Prevents Cross-Card Stretching) */}
          <div className="hidden md:grid md:grid-cols-2 gap-4 items-start">
            {/* Column 1 (Left: 0, 2, 4) */}
            <div className="flex flex-col gap-3.5">
              {FAQS.filter((_, idx) => idx % 2 === 0).map((faq, i) => {
                const actualIdx = i * 2;
                const isOpen = openFaq === actualIdx;
                return (
                  <div
                    key={actualIdx}
                    className={cn(
                      "rounded-xl border transition-all duration-200 overflow-hidden self-start h-fit w-full",
                      isOpen
                        ? "border-accent/50 bg-surface-elevated shadow-xs"
                        : "border-border bg-surface hover:border-accent/40 hover:bg-surface-elevated"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : actualIdx)}
                      className="flex w-full items-center justify-between text-left p-4 sm:p-4.5 select-none cursor-pointer gap-3"
                    >
                      <span
                        className={cn(
                          "text-xs sm:text-sm font-semibold leading-snug transition-colors",
                          isOpen ? "text-accent font-bold" : "text-foreground"
                        )}
                      >
                        {faq.q}
                      </span>
                      <div
                        className={cn(
                          "size-6 rounded-full flex items-center justify-center shrink-0 border transition-all duration-200",
                          isOpen
                            ? "bg-accent text-accent-foreground border-accent rotate-180"
                            : "border-border text-text-muted bg-surface-elevated"
                        )}
                      >
                        <ChevronDown className="size-3.5" />
                      </div>
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 sm:px-4.5 sm:pb-4.5 pt-0 animate-in fade-in slide-in-from-top-1 duration-200">
                        <div className="pt-2.5 border-t border-divider">
                          <p className="text-xs sm:text-sm text-text-secondary leading-relaxed font-normal">
                            {faq.a}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Column 2 (Right: 1, 3, 5) */}
            <div className="flex flex-col gap-3.5">
              {FAQS.filter((_, idx) => idx % 2 === 1).map((faq, i) => {
                const actualIdx = i * 2 + 1;
                const isOpen = openFaq === actualIdx;
                return (
                  <div
                    key={actualIdx}
                    className={cn(
                      "rounded-xl border transition-all duration-200 overflow-hidden self-start h-fit w-full",
                      isOpen
                        ? "border-accent/50 bg-surface-elevated shadow-xs"
                        : "border-border bg-surface hover:border-accent/40 hover:bg-surface-elevated"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : actualIdx)}
                      className="flex w-full items-center justify-between text-left p-4 sm:p-4.5 select-none cursor-pointer gap-3"
                    >
                      <span
                        className={cn(
                          "text-xs sm:text-sm font-semibold leading-snug transition-colors",
                          isOpen ? "text-accent font-bold" : "text-foreground"
                        )}
                      >
                        {faq.q}
                      </span>
                      <div
                        className={cn(
                          "size-6 rounded-full flex items-center justify-center shrink-0 border transition-all duration-200",
                          isOpen
                            ? "bg-accent text-accent-foreground border-accent rotate-180"
                            : "border-border text-text-muted bg-surface-elevated"
                        )}
                      >
                        <ChevronDown className="size-3.5" />
                      </div>
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 sm:px-4.5 sm:pb-4.5 pt-0 animate-in fade-in slide-in-from-top-1 duration-200">
                        <div className="pt-2.5 border-t border-divider">
                          <p className="text-xs sm:text-sm text-text-secondary leading-relaxed font-normal">
                            {faq.a}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
