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
      accent: "text-primary bg-primary/10",
    },
    {
      icon: Sparkles,
      title: t("aiTitle"),
      description: t("aiDesc"),
      accent: "text-ai-accent bg-ai-background",
    },
    {
      icon: Languages,
      title: t("bilingualTitle"),
      description: t("bilingualDesc"),
      accent: "text-success bg-success/10",
    },
    {
      icon: SunMoon,
      title: t("themeTitle"),
      description: t("themeDesc"),
      accent: "text-warning bg-warning/10",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <DemoBanner />

      <header className="sticky top-0 z-30 border-b border-border bg-card/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <BrandLogo />
          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSwitcher />
            <ThemeSwitcher compact />
            <Link href="/customer/login" className="hidden md:inline-flex">
              <Button variant="outline" size="sm">
                {t("customerLogin")}
              </Button>
            </Link>
            <Link href="/admin/login" className="hidden md:inline-flex">
              <Button size="sm">{t("adminLogin")}</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-16 md:pt-20 md:pb-24">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <Badge variant="ai" className="mx-auto px-3 py-1 text-xs">
              <Radio className="h-3.5 w-3.5" />
              {t("badge")}
            </Badge>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground leading-tight">
              {t("heroTitle")}
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
              {t("heroSubtitle")}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link href="/customer/login" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto">
                  {t("customerLogin")}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/admin/login" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  <ShieldCheck className="h-4 w-4" />
                  {t("adminLogin")}
                </Button>
              </Link>
            </div>
            <p className="text-xs text-muted-foreground pt-1">
              {t("demoNotice")}
            </p>
          </div>
        </section>

        {/* Feature Highlights */}
        <section className="border-t border-border bg-card/50 py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground">
                {t("featuresTitle")}
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground">
                {t("featuresSubtitle")}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {features.map(({ icon: Icon, title, description, accent }) => (
                <Card key={title} className="h-full">
                  <CardHeader>
                    <div
                      className={`h-10 w-10 rounded-[8px] flex items-center justify-center mb-2 ${accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <CardTitle>{title}</CardTitle>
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
        <section className="py-14 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-center text-foreground mb-10">
            {t("portalsTitle")}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            <Card className="flex flex-col justify-between">
              <CardHeader>
                <div className="h-11 w-11 rounded-[8px] bg-primary/10 text-primary flex items-center justify-center mb-2">
                  <UserCheck className="h-5 w-5" />
                </div>
                <CardTitle className="text-xl">{tNav("customerPortal")}</CardTitle>
                <CardDescription>{t("customerPortalDesc")}</CardDescription>
              </CardHeader>
              <CardContent className="pt-2">
                <Link href="/customer/login">
                  <Button className="w-full">
                    {t("customerLogin")}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="flex flex-col justify-between">
              <CardHeader>
                <div className="h-11 w-11 rounded-[8px] bg-navigation text-white flex items-center justify-center mb-2">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <CardTitle className="text-xl">{tNav("adminPortal")}</CardTitle>
                <CardDescription>{t("adminPortalDesc")}</CardDescription>
              </CardHeader>
              <CardContent className="pt-2">
                <Link href="/admin/login">
                  <Button variant="outline" className="w-full">
                    {t("adminLogin")}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>{t("footerText")}</p>
          <div className="flex items-center gap-4">
            <Link href="/customer/login" className="hover:text-foreground">
              {t("customerLogin")}
            </Link>
            <Link href="/admin/login" className="hover:text-foreground">
              {t("adminLogin")}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
