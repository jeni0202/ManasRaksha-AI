"use client";

import Link from "next/link";
import {
  ArrowRight,
  HeartHandshake,
  ShieldCheck,
  Activity,
  Languages,
  Lock,
  Users,
  Stethoscope,
  Building2,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useI18n } from "@/lib/i18n";

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Gentle, Anonymous Check-ins",
    description:
      "Beneficiaries sign in using a pseudonymous code and record how rested, calm, or supported they feel in their preferred language.",
  },
  {
    step: "02",
    title: "Longitudinal Well-being Signals",
    description:
      "Consistent check-in patterns highlight early signs of fatigue or distress as non-diagnostic decision support—never an automated label.",
  },
  {
    step: "03",
    title: "Human-Led Outreach & Care",
    description:
      "Trained counsellors review flagged trends, acknowledge alerts, and coordinate empathetic callbacks, shelter, medical, or legal support.",
  },
  {
    step: "04",
    title: "Privacy-Preserving District Oversight",
    description:
      "District officers see only de-identified aggregate metrics to allocate counsellor staffing and regional resources responsibly.",
  },
];

const CORE_FEATURES = [
  {
    icon: HeartHandshake,
    title: "Trauma-Informed by Design",
    description:
      "Users are never forced to describe traumatic incidents. Check-ins focus on present comfort, rest, and immediate support needs.",
  },
  {
    icon: Languages,
    title: "Multilingual Accessibility",
    description:
      "Built for regional inclusivity across English, Hindi, Marathi, Tamil, Bengali, and Telugu with calm, plain-language prompts.",
  },
  {
    icon: Activity,
    title: "Early Distress Decision Support",
    description:
      "Visualizes multi-day well-being trajectories so care coordinators notice quiet dips before a crisis escalates.",
  },
  {
    icon: Stethoscope,
    title: "Coordinated Follow-up Tracking",
    description:
      "Counsellors log human outreach notes and track referrals across medical clinics, shelters, and legal aid cells.",
  },
  {
    icon: Lock,
    title: "Zero-PII Aggregate Governance",
    description:
      "Strict role separation ensures district leadership views zone capacity and completion rates without accessing individual stories.",
  },
  {
    icon: Users,
    title: "Unified Three-Role Ecosystem",
    description:
      "Connects survivor comfort, counsellor continuity, and district resource planning inside one cohesive, calm interface.",
  },
];

export default function LandingPage() {
  const { t } = useI18n();
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#26332B]">
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-[#DCE7DF] bg-[#F5F8F5]">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 space-y-6">
                <Badge variant="default" className="px-3.5 py-1 text-xs">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{t("ManasRaksha AI • Trauma-Informed Well-being Platform")}</span>
                </Badge>

                <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#174B35] sm:text-5xl lg:text-[3.35rem] lg:leading-[1.12]">
                  {t("Compassionate Support. Safer Futures.")}
                </h1>

                <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-[#47584E]">
                  {t("ManasRaksha AI is an intelligent victim well-being and early distress monitoring platform designed to help survivors check in safely, empower counsellors with thoughtful decision support, and guide district care coordination without exposing personal identities.")}
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <Link href="/login">
                    <Button size="lg" className="gap-2">
                      <span>{t("Explore Interactive Demo")}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/victim">
                    <Button variant="outline" size="lg">
                      {t("Open Victim Support Portal")}
                    </Button>
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs text-[#55665C]">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#174B35]" />
                    {t("Anonymous beneficiary codes")}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#174B35]" />
                    {t("Non-diagnostic AI decision support")}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#174B35]" />
                    {t("Synthetic demo data only")}
                  </span>
                </div>
              </div>

              {/* Hero Editorial Preview Card */}
              <div className="lg:col-span-5">
                <Card className="border-[#CFE0D4] bg-white shadow-[0_18px_45px_-18px_rgba(23,75,53,0.18)]">
                  <CardHeader className="border-b border-[#EDF3EE] pb-4">
                    <div className="flex items-center justify-between">
                      <Badge variant="default">{t("Three Role Portals")}</Badge>
                      <span className="font-mono text-xs text-[#55665C]">
                        {t("DEMO PREVIEW")}
                      </span>
                    </div>
                    <CardTitle className="font-serif text-xl text-[#174B35] pt-2">
                      {t("Role-Based Care Architecture")}
                    </CardTitle>
                    <CardDescription>
                      {t("Jump directly into any workspace or use the guided role selector.")}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-5 space-y-3">
                    <Link
                      href="/victim"
                      className="flex items-center justify-between rounded-xl border border-[#DCE7DF] bg-[#F5F8F5]/75 p-3.5 transition-colors hover:bg-[#E5F0E7]/65 hover:border-[#8BAF96]"
                    >
                      <div className="space-y-0.5">
                        <p className="text-sm font-semibold text-[#174B35]">
                          {t("Victim Support Portal")}
                        </p>
                        <p className="text-xs text-[#55665C]">
                          {t("Anonymous check-ins, mood trends & human callback")}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-[#174B35]" />
                    </Link>

                    <Link
                      href="/counsellor"
                      className="flex items-center justify-between rounded-xl border border-[#DCE7DF] bg-[#F5F8F5]/75 p-3.5 transition-colors hover:bg-[#E5F0E7]/65 hover:border-[#8BAF96]"
                    >
                      <div className="space-y-0.5">
                        <p className="text-sm font-semibold text-[#174B35]">
                          {t("Counsellor Workspace")}
                        </p>
                        <p className="text-xs text-[#55665C]">
                          {t("Alert review, case trends & follow-up notes")}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-[#174B35]" />
                    </Link>

                    <Link
                      href="/district"
                      className="flex items-center justify-between rounded-xl border border-[#DCE7DF] bg-[#F5F8F5]/75 p-3.5 transition-colors hover:bg-[#E5F0E7]/65 hover:border-[#8BAF96]"
                    >
                      <div className="space-y-0.5">
                        <p className="text-sm font-semibold text-[#174B35]">
                          {t("District Officer Portal")}
                        </p>
                        <p className="text-xs text-[#55665C]">
                          {t("De-identified zone analytics & service capacity")}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-[#174B35]" />
                    </Link>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* How ManasRaksha AI Works */}
        <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#174B35]">
              {t("How It Works")}
            </p>
            <h2 className="font-serif text-3xl font-semibold text-[#174B35]">
              {t("Dignified continuity from daily check-in to coordinated care")}
            </h2>
            <p className="text-sm sm:text-base text-[#55665C] leading-relaxed">
              {t("Designed in alignment with trauma-informed healthcare principles, every interaction minimizes friction while keeping trained humans at the centre of every care decision.")}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((item) => (
              <Card key={item.step} className="bg-white">
                <CardContent className="p-6 space-y-3">
                  <span className="inline-flex h-8 w-10 items-center justify-center rounded-lg bg-[#E5F0E7] font-mono text-xs font-semibold text-[#174B35]">
                    {item.step}
                  </span>
                  <h3 className="text-base font-semibold text-[#26332B]">
                    {t(item.title)}
                  </h3>
                  <p className="text-sm text-[#55665C] leading-relaxed">
                    {t(item.description)}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Core Features & Benefits */}
        <section id="features" className="border-y border-[#DCE7DF] bg-[#F5F8F5]/75">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#174B35]">
                {t("Core Capabilities")}
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#174B35]">
                {t("Built for calm accessibility and institutional trust")}
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {CORE_FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <Card key={feat.title}>
                    <CardContent className="p-6 space-y-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E5F0E7] text-[#174B35]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="text-base font-semibold text-[#26332B]">
                        {t(feat.title)}
                      </h3>
                      <p className="text-sm text-[#55665C] leading-relaxed">
                        {t(feat.description)}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Wellbeing Monitoring Explanation & Human Support */}
        <section id="wellbeing" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <Card className="border-[#CFE0D4] bg-white">
              <CardHeader>
                <Badge variant="muted" className="w-fit">
                  {t("Well-being Monitoring Model")}
                </Badge>
                <CardTitle className="font-serif text-2xl text-[#174B35] pt-2">
                  {t("Decision support, never automated diagnosis")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-[#47584E] leading-relaxed">
                <p>
                  {t("Survivors check in using gentle mood descriptors, sleep rest ratings, and optional brief reflections. Instead of clinical interrogation, ManasRaksha AI focuses on longitudinal shifts in comfort and rest.")}
                </p>
                <p>
                  {t("When several consecutive entries indicate elevated strain or a beneficiary selects “Flag for a gentle human check-in”, the system surfaces a clear, non-diagnostic decision-support prompt to the assigned counsellor.")}
                </p>
                <div className="rounded-xl border border-[#DCE7DF] bg-[#F5F8F5] p-4 text-xs text-[#26332B]">
                  <span className="font-semibold text-[#174B35]">
                    {t("Prototype Note:")}
                  </span>{" "}
                  {t("In this frontend preview, trend indicators and check-in scores run on synthetic demonstration data without live ML inference.")}
                </div>
              </CardContent>
            </Card>

            <Card id="human-support" className="border-[#CFE0D4] bg-[#F5F8F5]">
              <CardHeader>
                <Badge variant="default" className="w-fit">
                  {t("Human Support & Intervention")}
                </Badge>
                <CardTitle className="font-serif text-2xl text-[#174B35] pt-2">
                  {t("Every signal connects to real human care teams")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-[#47584E] leading-relaxed">
                <p>
                  {t("Technology can lower the barrier to asking for help, but healing requires compassionate human presence. Beneficiaries choose how and when they prefer to be contacted—chat, voice callback, or in-person centre visit.")}
                </p>
                <p>
                  {t("Counsellors coordinate multi-agency referrals across transitional shelters, legal aid advocates, medical clinics, and community welfare desks while tracking follow-up continuity.")}
                </p>
                <div className="pt-1">
                  <Link href="/counsellor">
                    <Button variant="secondary" size="sm" className="gap-1.5">
                      <span>{t("View Counsellor Workflow")}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Privacy and Security Section */}
        <section
          id="privacy"
          className="border-t border-[#DCE7DF] bg-[#174B35] text-white"
        >
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3.5 py-1 text-xs font-medium text-[#E5F0E7]">
                  <ShieldCheck className="h-4 w-4" />
                  <span>{t("Privacy & Safety Architecture")}</span>
                </div>
                <h2 className="font-serif text-3xl font-semibold text-white">
                  {t("Protected anonymity at every layer")}
                </h2>
                <p className="text-sm sm:text-base text-[#DCE7DF] leading-relaxed max-w-2xl">
                  {t("ManasRaksha AI separates personal identity from well-being telemetry. Beneficiaries interact via anonymous tokens, counsellors view only their assigned case context, and district officers access strictly aggregated regional statistics.")}
                </p>
              </div>

              <div className="lg:col-span-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <div className="rounded-2xl border border-white/15 bg-white/8 p-4">
                  <div className="flex items-center gap-2.5 text-sm font-semibold text-white">
                    <Lock className="h-4 w-4 text-[#8BAF96]" />
                    <span>{t("No Forced Incident Recall")}</span>
                  </div>
                  <p className="mt-1 text-xs text-[#DCE7DF] leading-relaxed">
                    {t("Check-ins never require recounting traumatic events to access support services.")}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/8 p-4">
                  <div className="flex items-center gap-2.5 text-sm font-semibold text-white">
                    <Building2 className="h-4 w-4 text-[#8BAF96]" />
                    <span>{t("De-Identified District Views")}</span>
                  </div>
                  <p className="mt-1 text-xs text-[#DCE7DF] leading-relaxed">
                    {t("Regional dashboards track capacity and intervention outcomes without personal victim names.")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
