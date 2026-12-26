import { readFile } from "fs/promises";
import path from "path";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  const messages =
    process.env.NODE_ENV === "development"
      ? JSON.parse(
          await readFile(
            path.join(process.cwd(), "messages", `${locale}.json`),
            "utf8"
          )
        )
      : (await import(`../../messages/${locale}.json`)).default;

  return {
    locale,
    messages,
  };
});
