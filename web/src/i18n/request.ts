import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";
import { COOKIE_KEYS, APP_CONFIG } from "@/lib/constants";
import type { Locale } from "@/types";

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const rawLocale = cookieStore.get(COOKIE_KEYS.locale)?.value;
  const locale: Locale =
    rawLocale === "ta" || rawLocale === "en"
      ? rawLocale
      : APP_CONFIG.defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
