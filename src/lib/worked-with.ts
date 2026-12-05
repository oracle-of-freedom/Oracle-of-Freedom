import type { Locale } from "@/i18n/routing";
import type { WorkedWithView } from "@/lib/live-public";

export function publicWorkedWithClients(workedWith: WorkedWithView) {
  return workedWith.clients.filter((client) => client.enabled !== false);
}

export function shouldShowWorkedWith(workedWith: WorkedWithView) {
  return workedWith.enabled && publicWorkedWithClients(workedWith).length > 0;
}

export function workedWithLabelForLocale(
  workedWith: WorkedWithView,
  locale: Locale,
) {
  if (locale === "es") return workedWith.label.es;
  if (locale === "pt") return workedWith.label.pt;
  return workedWith.label.en;
}
