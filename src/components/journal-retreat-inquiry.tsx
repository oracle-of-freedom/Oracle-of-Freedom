import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

export function JournalRetreatInquiry({
  body,
  button,
  inquiryService,
}: {
  body: string;
  button: string;
  inquiryService?: string;
}) {
  return (
    <aside className="mt-6 rounded-3xl bg-clay/50 px-4 py-4 md:mt-8 md:px-5 md:py-5">
      <p className="text-sm leading-relaxed text-ink/80 md:text-base">{body}</p>
      <Button asChild size="sm" className="mt-3 w-full sm:w-auto">
        <Link
          href={
            inquiryService
              ? { pathname: "/inquire", query: { service: inquiryService } }
              : { pathname: "/inquire" }
          }
        >
          {button}
        </Link>
      </Button>
    </aside>
  );
}
