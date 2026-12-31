import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
  caseStudies,
  projects,
  type ProjectFacts,
  type SiteCopy,
} from "@/content";
import type { Locale } from "@/i18n/config";
import { formatPeriod } from "@/lib/dates";
import { NdviRaster } from "@/components/map/NdviRaster";
import { Rich } from "@/components/ui/Rich";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StackLine } from "@/components/ui/StackLine";

type Props = {
  locale: Locale;
  copy: SiteCopy;
};

type ProjectCopyBlock = SiteCopy["projects"];

function ProjectName({
  project,
  copy,
}: {
  project: ProjectFacts;
  copy: ProjectCopyBlock;
}) {
  if (project.name) {
    return (
      <bdi dir="ltr" lang="en">
        {project.name}
      </bdi>
    );
  }
  return <Rich text={copy.items[project.id].name ?? ""} />;
}

/** Company or open-source license, plus the period when the owner has given one. */
function ProjectMeta({
  project,
  copy,
  locale,
  alignEnd = true,
}: {
  project: ProjectFacts;
  copy: ProjectCopyBlock;
  locale: Locale;
  alignEnd?: boolean;
}) {
  return (
    <p
      className={`flex flex-col items-start gap-0.5 text-sm ${alignEnd ? "md:items-end md:text-end" : ""}`}
    >
      {project.company ? (
        <bdi dir="ltr" lang="en" className="text-ink-soft">
          {project.company}
        </bdi>
      ) : null}
      {project.license ? (
        <span className="text-ink-soft">
          <Rich text={copy.openSource[project.license]} />
        </span>
      ) : null}
      {project.period ? (
        <span data-period className="font-semibold text-contour-strong">
          {formatPeriod(locale, project.period.start, project.period.end)}
        </span>
      ) : null}
    </p>
  );
}

function ProjectLinks({
  project,
  copy,
}: {
  project: ProjectFacts;
  copy: ProjectCopyBlock;
}) {
  if (!project.links?.length) return null;
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-2">
      {project.links.map((link) => (
        <li key={link.kind}>
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="link-signal inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold"
          >
            <Rich text={copy.links[link.kind]} />
            <span className="sr-only"> ({copy.opensInNewTab})</span>
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 rtl:-scale-x-100"
              strokeWidth={1.75}
            />
          </a>
        </li>
      ))}
    </ul>
  );
}

/** "Read the case study" for projects that have one; nothing otherwise. */
function CaseStudyLink({
  project,
  locale,
  label,
}: {
  project: ProjectFacts;
  locale: Locale;
  label: string;
}) {
  const study = caseStudies.find((s) => s.projectId === project.id);
  if (!study) return null;
  return (
    <Link
      href={`/${locale}/case-studies/${study.slug}`}
      data-testid={`case-study-link-${study.id}`}
      className="link-signal inline-flex min-h-11 w-fit items-center gap-2 font-semibold"
    >
      {label}
      <ArrowRight
        aria-hidden="true"
        className="size-4 rtl:rotate-180"
        strokeWidth={1.75}
      />
    </Link>
  );
}

function ProjectRow({
  project,
  locale,
  copy,
  readMore,
}: {
  project: ProjectFacts;
  locale: Locale;
  copy: ProjectCopyBlock;
  readMore: string;
}) {
  const item = copy.items[project.id];
  const separator = locale === "fa" ? "، " : ", ";
  return (
    <li className="grid gap-x-12 gap-y-3 border-t border-rule py-8 md:grid-cols-[minmax(0,4fr)_minmax(0,6fr)_minmax(0,2fr)]">
      <div>
        <h3 className="text-2xl font-bold text-ink">
          <ProjectName project={project} copy={copy} />
        </h3>
        <p className="mt-1 text-sm text-hydro">
          <Rich text={item.kind} />
        </p>
      </div>
      <div className="flex flex-col gap-3">
        <p className="measure">
          <Rich text={item.description} />
        </p>
        <StackLine
          label={copy.stackLabel}
          stack={project.stack}
          separator={separator}
        />
        <ProjectLinks project={project} copy={copy} />
        <CaseStudyLink project={project} locale={locale} label={readMore} />
      </div>
      <ProjectMeta project={project} copy={copy} locale={locale} />
    </li>
  );
}

/** The project that leads the section: what it is on one side, what it does on the other. */
function LeadProject({
  project,
  locale,
  copy,
}: {
  project: ProjectFacts;
  locale: Locale;
  copy: ProjectCopyBlock;
}) {
  const item = copy.items[project.id];
  return (
    <article
      className="mt-14 grid gap-10 border-b border-rule pb-16 lg:grid-cols-12 lg:gap-12"
      aria-labelledby="project-lead"
    >
      <div className="flex flex-col gap-4 lg:col-span-5">
        <p className="text-sm font-semibold text-hydro">
          <Rich text={item.kind} />
        </p>
        <h3
          id="project-lead"
          className="display text-5xl font-extrabold text-ink sm:text-6xl"
        >
          <ProjectName project={project} copy={copy} />
        </h3>
        <ProjectMeta project={project} copy={copy} locale={locale} alignEnd={false} />
        <ProjectLinks project={project} copy={copy} />
      </div>
      <div className="flex flex-col gap-6 lg:col-span-7">
        <p className="measure text-lg">
          <Rich text={item.description} />
        </p>
        <ul className="measure flex list-disc flex-col gap-2 ps-5 marker:text-signal">
          {item.highlights?.map((highlight) => (
            <li key={highlight}>
              <Rich text={highlight} />
            </li>
          ))}
        </ul>
        <StackLine
          label={copy.stackLabel}
          stack={project.stack}
          separator={locale === "fa" ? "، " : ", "}
        />
      </div>
    </article>
  );
}

/** The other open-source projects, side by side: each in a few lines, with a way to try it. */
function OpenSourceList({
  items,
  locale,
  copy,
}: {
  items: readonly ProjectFacts[];
  locale: Locale;
  copy: ProjectCopyBlock;
}) {
  return (
    <ul className="grid gap-x-12 border-b border-rule md:grid-cols-2 lg:grid-cols-3">
      {items.map((project) => (
        // Four shared rows, so names, texts and links line up across the columns.
        <li
          key={project.id}
          className="row-span-4 grid grid-rows-subgrid gap-y-3 border-t border-rule py-8 lg:border-t-0 lg:py-12"
        >
          <div>
            <p className="text-sm text-hydro">
              <Rich text={copy.items[project.id].kind} />
            </p>
            <h3 className="mt-1 text-2xl font-bold text-ink">
              <ProjectName project={project} copy={copy} />
            </h3>
          </div>
          <ProjectMeta project={project} copy={copy} locale={locale} alignEnd={false} />
          <div className="flex flex-col gap-3">
            <p>
              <Rich text={copy.items[project.id].description} />
            </p>
            <StackLine
              label={copy.stackLabel}
              stack={project.stack}
              separator={locale === "fa" ? "، " : ", "}
            />
          </div>
          <ProjectLinks project={project} copy={copy} />
        </li>
      ))}
    </ul>
  );
}

type AtLeastOne = readonly [ProjectFacts, ...ProjectFacts[]];

export function Projects({ locale, copy }: Props) {
  const { projects: text } = copy;
  const separator = locale === "fa" ? "، " : ", ";
  const [lead, ...openSource] = projects.filter((p) => p.license) as unknown as AtLeastOne;
  const [featured, ...others] = projects.filter((p) => !p.license) as unknown as AtLeastOne;
  const featuredCopy = text.items[featured.id];

  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="border-t border-ink py-20 lg:py-28"
    >
      <SectionHeading id="projects-title">{text.title}</SectionHeading>

      <LeadProject project={lead} locale={locale} copy={text} />
      <OpenSourceList items={openSource} locale={locale} copy={text} />

      <article
        className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-12"
        aria-labelledby="project-featured"
      >
        <div className="flex flex-col gap-4 lg:col-span-5">
          <p className="text-sm font-semibold text-hydro">
            <Rich text={featuredCopy.kind} />
          </p>
          <h3
            id="project-featured"
            className="display text-5xl font-extrabold text-ink sm:text-6xl"
          >
            <ProjectName project={featured} copy={text} />
          </h3>
          <ProjectMeta project={featured} copy={text} locale={locale} alignEnd={false} />
          <p className="measure text-lg">
            <Rich text={featuredCopy.description} />
          </p>
          <StackLine
            label={text.stackLabel}
            stack={featured.stack}
            separator={separator}
          />
          <CaseStudyLink
            project={featured}
            locale={locale}
            label={copy.caseStudies.readMore}
          />
        </div>
        <div className="lg:col-span-7">
          <NdviRaster
            caption={text.rasterCaption}
            classes={text.rasterClasses}
          />
        </div>
      </article>

      <ul className="mt-20 border-b border-rule">
        {others.map((project) => (
          <ProjectRow
            key={project.id}
            project={project}
            locale={locale}
            copy={text}
            readMore={copy.caseStudies.readMore}
          />
        ))}
      </ul>

      <p className="measure mt-8 border-s-2 border-contour ps-4 text-base text-ink-soft">
        <Rich text={text.confidential} />
      </p>
    </section>
  );
}
