import type {Metadata} from "next";
import {ProgramDetails} from "@/components/programs/ProgramDetails";
import {ButtonLink} from "@/components/ui/ButtonLink";
import {Container} from "@/components/ui/Container";
import {PageHero} from "@/components/ui/PageHero";
import {SectionHeading} from "@/components/ui/SectionHeading";
import {getVisiblePrograms} from "@/sanity/lib/programs";

export const metadata: Metadata = {title: "Our services"};

export const revalidate = 60;

export default async function ServicesPage() {
  const programs = await getVisiblePrograms();
  const cards = programs?.filter((program) => program.placement !== "partnership") ?? [];
  const partnerships = programs?.filter((program) => program.placement === "partnership") ?? [];

  return (
    <>
      <PageHero
        eyebrow="Our services"
        title="Programs shaped by community"
        description="We bring people together through cultural programs, community events and local partnerships."
      />

      <section className="bg-background py-16 sm:py-20">
        <Container>
          <SectionHeading
            eyebrow="How we help"
            title="Supporting strong communities"
            description="These areas reflect the focus of our work. Contact us if you would like to discuss a program, partnership or community need."
          />
          {cards.length > 0 && (
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {cards.map((program, index) => (
                <article key={program._id} className="min-w-0 rounded-[2rem] border border-border bg-surface p-8 shadow-[0_16px_45px_rgba(69,47,31,0.06)]">
                  <span aria-hidden="true" className="inline-grid size-12 place-items-center rounded-full bg-primary-button font-black text-textLight">{index + 1}</span>
                  <h3 className="mb-3 mt-6 break-words text-2xl font-extrabold text-primary-button">{program.name}</h3>
                  <ProgramDetails program={program} />
                </article>
              ))}
            </div>
          )}
          {!programs?.length && (
            <p className="mt-10 rounded-[2rem] border border-border bg-surface p-8 leading-7 text-textSecondary">
              {programs === null
                ? "Program details are temporarily unavailable. Please try again later or contact us."
                : "There are no programs listed at the moment. Please contact us for information."}
            </p>
          )}
        </Container>
      </section>

      {partnerships.length > 0 && (
        <section id="community-partnerships" className="scroll-mt-28 border-t border-border bg-surface">
          <Container className="divide-y divide-border">
            {partnerships.map((program) => (
              <article key={program._id} className="grid gap-6 py-16 [overflow-wrap:anywhere] sm:py-20 lg:grid-cols-[2fr_3fr] lg:gap-16">
                <SectionHeading eyebrow="Community partnerships" title={program.name} />
                <div className="min-w-0 max-w-2xl sm:text-lg">
                  <ProgramDetails program={program} />
                </div>
              </article>
            ))}
          </Container>
        </section>
      )}

      <section className="bg-primary-button py-16 text-textLight">
        <Container className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <SectionHeading
            eyebrow="Work with us"
            title="Have a community project or partnership in mind?"
            description="We welcome conversations about opportunities that align with community priorities and the purpose of Kiray Putjung."
            inverse
          />
          <ButtonLink href="/contact" variant="light" className="shrink-0">Start a conversation</ButtonLink>
        </Container>
      </section>
    </>
  );
}
