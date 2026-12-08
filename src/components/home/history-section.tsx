import type { Route } from "next";
import Link from "next/link";
import { Timeline } from "@/components/history/timeline";
import { Section } from "@/components/layout/section";
import { buttonVariants } from "@/components/ui/button-variants";
import { history } from "@/content/home";
import type { MilestoneView } from "@/server/data/types";
import { Icon } from "@/components/icons/icon";
import { historyIcon } from "@/components/icons/action-icons";

/**
 * Historia (docs/06 §3.1 sección 11, BD-053): solo los hitos verificados (listMilestones ya
 * filtra) en la línea de tiempo compartida con /nuestra-historia (components/history/timeline.tsx:
 * A-50, cada hito se revela por separado). «Conoce nuestra historia» lleva a /nuestra-historia.
 */
export function HistorySection({ milestones }: { milestones: MilestoneView[] }) {
  const titleId = "historia-titulo";
  return (
    <Section appearanceKey="home.history" aria-labelledby={titleId}>
      <h2 id={titleId} className="font-display text-[length:var(--fs-h2)] font-extrabold">
        {history.title}
      </h2>

      <Timeline milestones={milestones} className="mt-10" />

      <div className="mt-10">
        <Link
          href={history.cta.href as Route}
          prefetch={false}
          className={buttonVariants({ variant: "outline", block: true })}
        >
          <Icon node={historyIcon} />
          {history.cta.label}
        </Link>
      </div>
    </Section>
  );
}
