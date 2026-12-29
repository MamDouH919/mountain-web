import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { RevealGroup, RevealItem } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { serviceIcons, serviceIds } from "@/content/services";
import { Link } from "@/i18n/navigation";

export async function ServicesOverview() {
  const t = await getTranslations("HomeServices");
  const s = await getTranslations("Services.items");

  return (
    <section className="px-6 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading eyebrow={t("eyebrow")} title={t("title")} className="max-w-2xl" />
          <Link
            href="/services"
            className="group inline-flex shrink-0 items-center gap-2 text-sm font-medium text-white/70 transition-colors hover:text-white"
          >
            {t("cta")}
            <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
          </Link>
        </div>

        <RevealGroup role="list" stagger={0.05} className="mt-14 border-t border-white/15">
          {serviceIds.map((id) => {
            const Icon = serviceIcons[id];
            return (
              <RevealItem role="listitem" key={id} className="border-b border-white/15">
                <Link
                  href={`/services/${id}`}
                  className="group relative isolate grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1.5 overflow-hidden py-6 transition-[padding] duration-500 ease-out hover:px-4 focus-visible:px-4 focus-visible:-outline-offset-2 sm:py-7 md:grid-cols-[1.15fr_1fr_auto] md:hover:px-8 md:focus-visible:px-8"
                >
                  {/* The row floods with the brand colour from below. */}
                  <span
                    aria-hidden
                    className="absolute inset-0 -z-10 origin-bottom scale-y-0 bg-brand transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-y-100 group-focus-visible:scale-y-100"
                  />
                  <h3 className="text-[clamp(1.6rem,3.6vw,3rem)] leading-[1.1] font-semibold tracking-[-0.03em] text-white transition-colors duration-300 group-hover:text-brand-foreground group-focus-visible:text-brand-foreground rtl:leading-[1.4] rtl:tracking-normal">
                    {s(`${id}.title`)}
                  </h3>
                  <p className="col-start-1 text-white/60 transition-colors duration-300 group-hover:text-brand-foreground group-focus-visible:text-brand-foreground md:col-start-2">
                    {s(`${id}.value`)}
                  </p>
                  <span className="col-start-2 row-span-2 row-start-1 flex size-11 items-center justify-center rounded-full border border-white/15 text-white transition-colors duration-300 group-hover:border-transparent group-hover:bg-black group-focus-visible:border-transparent group-focus-visible:bg-black md:col-start-3 md:row-span-1">
                    <Icon aria-hidden className="size-5" />
                  </span>
                </Link>
              </RevealItem>
            );
          })}
        </RevealGroup>
      </div>
    </section>
  );
}
