import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { CtaSection } from "@/components/home/cta-section";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { Eyebrow } from "@/components/shared/section-heading";
import { BrowserFrame, PhoneFrame } from "@/components/work/device-frames";
import { featureIcon } from "@/components/work/feature-icons";
import { PlanComparison } from "@/components/work/plan-comparison";
import { StoreBadges } from "@/components/work/store-badges";
import { Audiences, Journey } from "@/components/work/study-sections";
import { projects, type CaseStudy } from "@/content/work";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/metadata";
import { cn } from "@/lib/utils";

const studies = projects.filter((p) => p.caseStudy);

export function generateStaticParams() {
  return studies.map((p) => ({ id: p.id }));
}

/** A screenshot with the address its browser bar shows: its own, or the study's. */
function screenOf(study: CaseStudy, screen: CaseStudy["screens"][number]) {
  return typeof screen === "string" ? { src: screen, url: study.url ?? "" } : screen;
}

function findStudy(id: string) {
  const project = studies.find((p) => p.id === id);
  return project?.caseStudy ? { project, study: project.caseStudy } : null;
}

export async function generateMetadata({ params }: PageProps<"/[locale]/work/[id]">): Promise<Metadata> {
  const { id } = await params;
  const found = findStudy(id);
  if (!found) return {};

  const t = await getTranslations("Meta");
  const w = await getTranslations(`Work.projects.${id}`);
  const [hero] = found.study.screens;
  return pageMetadata({
    path: `/work/${id}`,
    title: `${w("title")} · ${t("title")}`,
    description: w("study.summary"),
    // Apps only have phone shots, too tall for a share card.
    image: hero && screenOf(found.study, hero).src,
  });
}

// Every case study is prerendered from generateStaticParams, so links to them
// are instant. Only unknown ids block, and they should, to answer with a real
// 404 status instead of a streamed not-found page.
export const instant = false;

export default async function CaseStudyPage({ params }: PageProps<"/[locale]/work/[id]">) {
  const { id } = await params;
  const found = findStudy(id);
  if (!found) notFound();
  const { project, study } = found;

  const t = await getTranslations("Work.study");
  const w = await getTranslations(`Work.projects.${id}`);
  const title = w("title");
  const isApp = study.screens.length === 0;
  // One caption per screen after the hero, or a single shared one.
  const screenCaptions = w.has("study.screenCaptions") ? (w.raw("study.screenCaptions") as string[]) : null;
  // Shared section titles, unless the project words its own.
  const own = (key: "featuresTitle" | "screensTitle") => (w.has(`study.${key}`) ? w(`study.${key}`) : t(key));

  const next = studies.length > 1 ? studies[(studies.indexOf(project) + 1) % studies.length] : null;
  const nextTitle = next ? (await getTranslations(`Work.projects.${next.id}`))("title") : null;

  const meta = [
    { label: t("client"), value: w("study.client") },
    { label: t("services"), value: w("study.services") },
    // A range like 2025–2026 must read left to right, or Arabic flips it.
    { label: t("year"), value: study.year, ltr: true },
  ];

  return (
    <>
      {/* Intro */}
      <section className="relative isolate overflow-hidden px-6 pt-36 pb-14 sm:px-8 sm:pt-44 sm:pb-20">
        <div
          aria-hidden
          className="absolute -top-40 start-1/2 -z-10 size-[40rem] -translate-x-1/2 rtl:translate-x-1/2"
          style={{ background: `radial-gradient(closest-side, ${project.palette[1]}26, transparent)` }}
        />
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <Link
              href="/work"
              className="inline-flex items-center gap-2 text-sm text-white/50 transition-colors hover:text-white"
            >
              <ArrowLeft className="size-4 rtl:-scale-x-100" />
              {t("back")}
            </Link>
          </Reveal>

          <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <Reveal delay={0.05}>
              <Eyebrow>{t("eyebrow")}</Eyebrow>
              <h1 className="mt-5 text-[clamp(2.75rem,7vw,5.5rem)] leading-[0.98] font-semibold tracking-[-0.04em] text-white rtl:leading-[1.25] rtl:tracking-normal">
                {title}
              </h1>
              <p className="mt-4 text-sm font-medium text-brand">{w("type")}</p>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="text-lg leading-relaxed text-white/70 sm:text-xl">{w("study.summary")}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                {study.stores && <StoreBadges stores={study.stores} />}
                {study.url && (
                  <a
                    href={study.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex h-12 items-center gap-2 rounded-full bg-brand ps-6 pe-2 text-sm font-semibold text-brand-foreground shadow-[0_0_40px_-8px_var(--brand)] transition-transform hover:scale-[1.02] active:scale-[0.98]"
                  >
                    {t("live")}
                    <span className="flex size-8 items-center justify-center rounded-full bg-black/90 text-white transition-transform duration-300 group-hover:rotate-45 rtl:-scale-x-100 rtl:group-hover:-rotate-45">
                      <ArrowUpRight className="size-4" />
                    </span>
                  </a>
                )}
                <Link
                  href="/contact"
                  className="inline-flex h-12 items-center rounded-full border border-white/15 px-6 text-sm font-medium text-white/85 transition-colors hover:border-white/40 hover:text-white"
                >
                  {t("similar")}
                </Link>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.15}>
            <dl className="mt-14 grid grid-cols-1 gap-6 border-t border-white/10 pt-8 sm:grid-cols-3">
              {meta.map((m) => (
                <div key={m.label}>
                  <dt className="text-xs tracking-[0.15em] text-white/40 uppercase rtl:tracking-normal">{m.label}</dt>
                  <dd dir={m.ltr ? "ltr" : undefined} className="mt-2 text-base text-white rtl:text-end">
                    {m.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* Hero shot: the site in a browser, or for an app its phones on a stage */}
      <section className="px-4 sm:px-8">
        {isApp ? (
          <Reveal className="mx-auto max-w-6xl">
            <div
              className="relative h-[clamp(20rem,62vw,40rem)] overflow-hidden rounded-3xl border border-white/10"
              style={{ background: `radial-gradient(70% 80% at 50% 0%, ${project.palette[1]}55, transparent 70%), linear-gradient(180deg, ${project.palette[0]}, #050505)` }}
            >
              <div aria-hidden className="absolute inset-0 opacity-30 [background-image:linear-gradient(to_right,rgba(255,255,255,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:40px_40px]" />
              {study.phones.slice(0, 3).map((src, i) => (
                <PhoneFrame
                  key={src}
                  src={src}
                  alt={t("phoneAlt", { title, index: i + 1 })}
                  className={cn(
                    "absolute w-[38%] max-w-[17rem] sm:w-[26%]",
                    i === 0 && "start-1/2 top-[8%] z-10 -translate-x-1/2 rtl:translate-x-1/2",
                    i === 1 && "start-[6%] top-[18%] -rotate-6 opacity-90 sm:start-[14%] rtl:rotate-6",
                    i === 2 && "end-[6%] top-[18%] rotate-6 opacity-90 sm:end-[14%] rtl:-rotate-6",
                  )}
                />
              ))}
            </div>
            <p className="mt-5 text-center text-sm text-white/50">{w("study.phonesCaption")}</p>
          </Reveal>
        ) : (
          <Reveal className="mx-auto max-w-6xl">
            <BrowserFrame {...screenOf(study, study.screens[0])} alt={t("screenAlt", { title, index: 1 })} priority />
          </Reveal>
        )}
      </section>

      {/* Results */}
      <section className="px-6 pt-20 sm:px-8 sm:pt-28">
        <RevealGroup className="mx-auto grid max-w-6xl gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 sm:grid-cols-3">
          {study.stats.map((key) => (
            <RevealItem key={key} className="bg-black px-8 py-10">
              <p dir="ltr" className="text-[clamp(2.75rem,6vw,4rem)] leading-none font-semibold tracking-[-0.04em] text-white rtl:text-end">
                {w(`study.stats.${key}.value`)}
              </p>
              <p className="mt-3 text-sm text-white/55">{w(`study.stats.${key}.label`)}</p>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      {/* Story */}
      <section className="px-6 py-20 sm:px-8 sm:py-28">
        <RevealGroup className="mx-auto grid max-w-6xl gap-4 md:grid-cols-2">
          {(["challenge", "solution"] as const).map((key, i) => (
            <RevealItem
              key={key}
              className={cn(
                "rounded-3xl border p-8 sm:p-10",
                i === 0 ? "border-white/10 bg-white/[0.02]" : "border-brand/30 bg-brand/[0.06]",
              )}
            >
              <p className={cn("text-sm font-semibold", i === 0 ? "text-white/45" : "text-brand")}>
                0{i + 1} · {t(`${key}Title`)}
              </p>
              <p className="mt-5 text-lg leading-relaxed text-white/80 sm:text-xl">{w(`study.${key}`)}</p>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      {study.plans && <PlanComparison id={id} plans={study.plans} />}
      {study.audiences && <Audiences id={id} audiences={study.audiences} />}
      {study.journey && <Journey id={id} steps={study.journey} />}

      {/* Phones, unless an app already shows them in the hero */}
      {!isApp && (
        <section className="overflow-hidden py-10 sm:py-16">
          <div className="mx-auto max-w-6xl px-6 sm:px-8">
            <Reveal>
              <h2 className="text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-white rtl:leading-[1.35] rtl:tracking-normal">
                {own("screensTitle")}
              </h2>
              <p className="mt-4 max-w-xl text-base text-white/55 sm:text-lg">{w("study.phonesCaption")}</p>
            </Reveal>
          </div>
          <RevealGroup className="mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-6 [scrollbar-width:none] sm:px-8 lg:mx-auto lg:grid lg:max-w-6xl lg:grid-cols-4 lg:gap-6 lg:overflow-visible [&::-webkit-scrollbar]:hidden">
            {study.phones.map((src, i) => (
              <RevealItem key={src} className={cn("w-[62%] shrink-0 snap-center sm:w-[38%] lg:w-auto", i % 2 === 1 && "lg:translate-y-12")}>
                <PhoneFrame src={src} alt={t("phoneAlt", { title, index: i + 1 })} />
              </RevealItem>
            ))}
          </RevealGroup>
        </section>
      )}

      {/* Features */}
      <section className="px-6 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <h2 className="max-w-2xl text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-balance text-white rtl:leading-[1.35] rtl:tracking-normal">
              {own("featuresTitle")}
            </h2>
          </Reveal>
          <RevealGroup stagger={0.05} className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {study.features.map((key) => {
              const Icon = featureIcon[key];
              return (
                <RevealItem
                  key={key}
                  className="rounded-3xl border border-white/10 bg-white/[0.02] p-6 transition-colors hover:border-white/20 hover:bg-white/[0.04]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-brand/15 text-brand">
                      <Icon className="size-5" />
                    </span>
                    {study.fullOnly?.includes(key) && (
                      <span className="inline-flex h-6 items-center rounded-full border border-brand/40 px-2.5 text-[11px] font-semibold text-brand">
                        {t("fullOnly")}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-5 text-base font-semibold text-white">{w(`study.features.${key}.title`)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/55">{w(`study.features.${key}.body`)}</p>
                </RevealItem>
              );
            })}
          </RevealGroup>
        </div>
      </section>

      {/* Remaining desktop screens */}
      {study.screens.slice(1).map((screen, i) => (
        <section key={screenOf(study, screen).src} className="px-4 pb-10 sm:px-8">
          <Reveal className="mx-auto max-w-6xl">
            <BrowserFrame {...screenOf(study, screen)} alt={t("screenAlt", { title, index: i + 2 })} />
            <p className="mt-5 text-center text-sm text-white/50">{screenCaptions?.[i] ?? w("study.dashboardCaption")}</p>
          </Reveal>
        </section>
      ))}

      {/* Stack + next */}
      <section className="px-6 pt-16 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-10 border-t border-white/10 pt-12 md:flex-row md:items-end md:justify-between">
          <Reveal>
            <p className="text-xs tracking-[0.15em] text-white/40 uppercase rtl:tracking-normal">{t("stackTitle")}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {study.stack.map((tech) => (
                <li key={tech} dir="ltr" className="rounded-full border border-white/10 px-4 py-1.5 text-sm text-white/75">
                  {tech}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal>
            <Link
              href={next ? `/work/${next.id}` : "/work"}
              className="group inline-flex items-center gap-4 text-white"
            >
              <span className="text-end">
                <span className="block text-xs text-white/45">{next ? t("next") : t("back")}</span>
                <span className="mt-1 block text-2xl font-semibold tracking-tight">{nextTitle ?? t("allWork")}</span>
              </span>
              <span className="flex size-12 items-center justify-center rounded-full border border-white/15 transition-colors group-hover:border-white group-hover:bg-white group-hover:text-black">
                <ArrowUpRight className="size-5 rtl:-scale-x-100" />
              </span>
            </Link>
          </Reveal>
        </div>
      </section>

      <CtaSection />
    </>
  );
}
