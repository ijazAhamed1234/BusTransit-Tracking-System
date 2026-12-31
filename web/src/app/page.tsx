import Link from "next/link";
import { getTranslations } from "next-intl/server";
import {
  MapPin,
  Sparkles,
  Languages,
  SunMoon,
  ArrowRight,
  ShieldCheck,
  UserCheck,
  Radio,
} from "lucide-react";
import { BrandLogo } from "@/components/common/brand-logo";
import { ThemeSwitcher } from "@/components/common/theme-switcher";
import { LanguageSwitcher } from "@/components/common/language-switcher";
import { DemoBanner } from "@/components/common/demo-banner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function LandingPage() {
  const t = await getTranslations("landing");
  const tNav = await getTranslations("nav");

  const features = [
    {
      icon: MapPin,
      title: t("liveTrackingTitle"),
      description: t("liveTrackingDesc"),
      accent: "text-primary bg-primary/10 border-primary/20",
      span: "md:col-span-7",
    },
    {
      icon: Sparkles,
      title: t("aiTitle"),
      description: t("aiDesc"),
      accent: "text-ai-accent bg-ai-background border-ai-accent/25",
      span: "md:col-span-5",
    },
    {
      icon: Languages,
      title: t("bilingualTitle"),
      description: t("bilingualDesc"),
      accent: "text-success bg-success/10 border-success/20",
      span: "md:col-span-5",
    },
    {
      icon: SunMoon,
      title: t("themeTitle"),
      description: t("themeDesc"),
      accent: "text-warning bg-warning/10 border-warning/20",
      span: "md:col-span-7",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <DemoBanner />

      <header className="sticky top-0 z-30 border-b border-border/70 bg-card/75 backdrop-blur-xl supports-[backdrop-filter]:bg-card/65">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <BrandLogo />
          <div className="flex items-center gap-2 sm:gap-2.5">
            <LanguageSwitcher />
            <ThemeSwitcher compact />
            <div className="hidden md:flex items-center gap-2 pl-2 ml-1 border-l border-border/80">
              <Link href="/customer/login">
                <Button variant="outline" size="sm">
                  {t("customerLogin")}
                </Button>
              </Link>
              <Link href="/admin/login">
                <Button size="sm">{t("adminLogin")}</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-border/60">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-transit-grid [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,black,transparent)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-hero-glow"
          />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-20 md:pt-24 md:pb-28">
            <div className="max-w-3xl mx-auto text-center space-y-6">
              <Badge
                variant="ai"
                className="mx-auto px-3.5 py-1 text-xs shadow-2xs backdrop-blur-xs"
              >
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-ai-accent opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-ai-accent" />
                </span>
                <Radio className="h-3.5 w-3.5" />
                {t("badge")}
              </Badge>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-foreground leading-[1.1]">
                {t("heroTitle")}
              </h1>

              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
                {t("heroSubtitle")}
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
                <Link href="/customer/login" className="w-full sm:w-auto group">
                  <Button size="lg" className="w-full sm:w-auto">
                    {t("customerLogin")}
                    <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </Button>
                </Link>
                <Link href="/admin/login" className="w-full sm:w-auto">
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full sm:w-auto bg-card/80 backdrop-blur-xs"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    {t("adminLogin")}
                  </Button>
                </Link>
              </div>

              <div className="pt-2">
                <span className="inline-flex items-center rounded-full border border-border/80 bg-card/70 px-3 py-1 text-xs text-muted-foreground backdrop-blur-xs">
                  {t("demoNotice")}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Bento Feature Highlights */}
        <section className="bg-card/40 py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-12 space-y-2.5">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                {t("featuresTitle")}
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                {t("featuresSubtitle")}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5 max-w-5xl mx-auto">
              {features.map(({ icon: Icon, title, description, accent, span }) => (
                <Card
                  key={title}
                  className={`group h-full flex flex-col justify-between hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md ${span}`}
                >
                  <CardHeader className="pb-3">
                    <div
                      className={`h-10 w-10 rounded-[8px] border flex items-center justify-center mb-3 transition-transform duration-200 group-hover:scale-105 ${accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-lg">{title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Dedicated Portals */}
        <section className="border-t border-border/60 py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-center text-foreground mb-10">
            {t("portalsTitle")}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            <Card className="group relative overflow-hidden flex flex-col justify-between hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
              <div
                aria-hidden="true"
                className="h-1 w-full bg-primary/80"
              />
              <CardHeader>
                <div className="h-11 w-11 rounded-[8px] border border-primary/20 bg-primary/10 text-primary flex items-center justify-center mb-3 transition-transform duration-200 group-hover:scale-105">
                  <UserCheck className="h-5 w-5" />
                </div>
                <CardTitle className="text-xl">{tNav("customerPortal")}</CardTitle>
                <CardDescription>{t("customerPortalDesc")}</CardDescription>
              </CardHeader>
              <CardContent className="pt-2">
                <Link href="/customer/login">
                  <Button className="w-full">
                    {t("customerLogin")}
                    <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="group relative overflow-hidden flex flex-col justify-between hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-md">
              <div
                aria-hidden="true"
                className="h-1 w-full bg-navigation dark:bg-primary/60"
              />
              <CardHeader>
                <div className="h-11 w-11 rounded-[8px] border border-border bg-navigation text-white flex items-center justify-center mb-3 transition-transform duration-200 group-hover:scale-105">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <CardTitle className="text-xl">{tNav("adminPortal")}</CardTitle>
                <CardDescription>{t("adminPortalDesc")}</CardDescription>
              </CardHeader>
              <CardContent className="pt-2">
                <Link href="/admin/login">
                  <Button variant="outline" className="w-full">
                    {t("adminLogin")}
                    <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/80 bg-card/70 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>{t("footerText")}</p>
          <div className="flex items-center gap-5">
            <Link
              href="/customer/login"
              className="transition-colors hover:text-foreground"
            >
              {t("customerLogin")}
            </Link>
            <Link
              href="/admin/login"
              className="transition-colors hover:text-foreground"
            >
              {t("adminLogin")}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
