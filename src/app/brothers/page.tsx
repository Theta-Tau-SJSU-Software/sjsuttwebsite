'use client';

import roster from "@/components/activeInfo/roster.json";
import greekAlphabet from "@/components/activeInfo/greekAlphabet.json";
import BrotherCard from "@/components/BrotherCard";
import OfficerCard from "@/components/OfficerCard";
import useRevealOnScroll from "@/hooks/useRevealOnScroll";

type Active = (typeof roster.actives)[number];

const classOrder = (greekClass: string) =>
  greekAlphabet.orderMap[greekClass as keyof typeof greekAlphabet.orderMap] ?? Infinity;

const firstName = (name: string) => name.split(" ")[0];
const lastName = (name: string) => name.split(" ").slice(-1)[0];

// Sort actives by class (Alpha first), then first name, then last name
const sortedActives = [...roster.actives].sort((a, b) => {
  const classDiff = classOrder(a.class) - classOrder(b.class);
  if (classDiff !== 0) return classDiff;

  const firstNameCompare = firstName(a.name).localeCompare(firstName(b.name));
  if (firstNameCompare !== 0) return firstNameCompare;

  return lastName(a.name).localeCompare(lastName(b.name));
});

// Group actives by class (insertion order follows the sort above)
const activesByClass = sortedActives.reduce<Record<string, Active[]>>((acc, active) => {
  (acc[active.class] ??= []).push(active);
  return acc;
}, {});

const headingClass =
  "text-3xl md:text-5xl font-thin text-center mb-12 md:mb-16 fade-in-section";
const gridClass = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 w-full";

export default function BrothersPage() {
  // Each heading and card fades in the first time it scrolls into view.
  useRevealOnScroll();

  return (
    <div className="bg-[#141416] text-white">
      <section className="py-10">
        <div className="max-w-[1100px] mx-auto px-4 w-full">
          <h1 className={headingClass}>Executive Board</h1>
          <div className={gridClass}>
            {roster.executive.map((eboard) => (
              <div key={`${eboard.role}-${eboard.name}`} className="stagger-fade">
                <OfficerCard
                  name={eboard.name}
                  image={eboard.image}
                  major={eboard.major}
                  class={eboard.class}
                  role={eboard.role}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10">
        <div className="max-w-[1100px] mx-auto px-4 w-full">
          <h2 className={headingClass}>Chapter Officers</h2>
          <div className={gridClass}>
            {roster.chairs.map((officer) => (
              <div key={`${officer.role}-${officer.name}`} className="stagger-fade">
                <OfficerCard
                  name={officer.name}
                  image={officer.image}
                  major={officer.major}
                  class={officer.class}
                  role={officer.role}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10">
        <div className="max-w-[1100px] mx-auto px-4 w-full">
          <h2 className={headingClass}>Chapter Brothers</h2>
          {Object.entries(activesByClass).map(([greekClass, members]) => (
            <div key={greekClass} className="mb-12">
              <h3 className="text-2xl md:text-3xl font-thin text-center mb-8 fade-in-section">
                {greekClass}
              </h3>
              <div className={gridClass}>
                {members.map((active) => (
                  <div key={`${active.class}-${active.name}`} className="stagger-fade">
                    <BrotherCard
                      name={active.name}
                      image={active.image}
                      hoverImage={active.hoverImage}
                      major={active.major}
                      class={active.class}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
