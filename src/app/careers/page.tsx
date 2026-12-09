"use client";
import { useState } from "react";
import careersData from "@/components/activeInfo/careers.json";
import useRevealOnScroll from "@/hooks/useRevealOnScroll";

interface CareerOffer {
  name: string;
  role: string;
  company: string;
}

interface CareerYearData {
  fulltime?: CareerOffer[];
  interns?: CareerOffer[];
}

type CareersData = Record<string, CareerYearData>;

const data = careersData as CareersData;
const years = Object.keys(data).sort((a, b) => Number(b) - Number(a));

function OfferList({ title, offers }: { title: string; offers: CareerOffer[] }) {
  return (
    <div className="fade-in-section flex flex-col gap-4">
      <h2 className="text-3xl font-thin text-center text-[#fecb33]">{title}</h2>
      {offers.length === 0 ? (
        <p className="text-center text-[#787e91]">Nothing listed yet. Check back soon!</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {offers.map((offer) => (
            <li
              key={`${offer.name}-${offer.company}-${offer.role}`}
              className="rounded-xl bg-gray-800/50 p-5 border border-gray-700 hover:bg-gray-800 transition-colors duration-200 shadow-sm"
            >
              <p className="text-xl font-semibold">{offer.name}</p>
              <p className="text-gray-300 mt-1">
                {offer.role} <span className="text-[#fecb33]">@ {offer.company}</span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function CareersPage() {
  const [selectedYear, setSelectedYear] = useState<string>(years[0]);
  const { fulltime = [], interns = [] } = data[selectedYear] ?? {};

  // Re-run when the year changes so newly rendered sections are observed.
  useRevealOnScroll(".fade-in-section", [selectedYear]);

  return (
    <div className="bg-[#141416] text-white min-h-[calc(100vh-var(--navbar-height))]">
      <div className="max-w-4xl mx-auto px-6 py-12 w-full flex flex-col gap-12">
        <h1 className="text-4xl md:text-5xl font-thin text-center">Careers</h1>

        {/* Year Tabs */}
        <div className="flex flex-wrap justify-center gap-3" role="group" aria-label="Select year">
          {years.map((year) => (
            <button
              key={year}
              type="button"
              onClick={() => setSelectedYear(year)}
              aria-pressed={selectedYear === year}
              className={`px-6 py-2 rounded-full text-lg font-medium border transition-colors cursor-pointer ${
                selectedYear === year
                  ? "bg-[#fecb33] text-black border-[#fecb33]"
                  : "border-gray-400 text-white hover:bg-white/10"
              }`}
            >
              {year}
            </button>
          ))}
        </div>

        <OfferList title={`${selectedYear} Full-time`} offers={fulltime} />
        <OfferList title={`${selectedYear} Internships`} offers={interns} />
      </div>
    </div>
  );
}
