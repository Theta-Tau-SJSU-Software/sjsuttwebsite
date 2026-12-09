'use client';

import { useEffect, useState } from "react";
import Image from "next/image";
import useRevealOnScroll from "@/hooks/useRevealOnScroll";

const fadeDistance = 300; // px of scrolling over which the hero text fades out

export default function SponsorshipPage() {
    const [scrollY, setScrollY] = useState(0);

    /* ---------------- Scroll Tracking ---------------- */
    useEffect(() => {
        let frame = 0;
        const onScroll = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => setScrollY(Math.min(window.scrollY, fadeDistance + 1)));
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", onScroll);
        };
    }, []);

    /* ---------------- Intersection Animations ---------------- */
    useRevealOnScroll(".fade-in-section");

    const heroOpacity = 1 - Math.min(scrollY / fadeDistance, 1);

    return (
        <>
            <section className="relative flex flex-col justify-center min-h-[calc(70vh-var(--navbar-height))] font-sans overflow-hidden">
                <div className="fixed inset-0 -z-20">
                    <Image
                        src="/images/group.jpg"
                        alt=""
                        fill
                        priority
                        style={{ objectFit: "cover" }}
                        aria-hidden="true"
                    />
                </div>

                <div className="fixed inset-0 -z-10 bg-black/70 pointer-events-none" />

                <div
                    className="relative z-10 w-full max-w-6xl mx-auto px-6 transition-transform duration-75"
                    style={{
                        transform: `translateY(${scrollY * 0.5}px)`,
                        opacity: heroOpacity,
                    }}
                >
                    <h1 className="text-white text-[clamp(3rem,8vw,6rem)] font-bold tracking-tight animate-fade-in-up">
                        PARTNER WITH US
                    </h1>
                    <p className="text-white text-xl font-light mt-4 animate-fade-in-up animation-delay-800">
                        Invest in the next generation of engineers, innovators, and leaders.
                    </p>
                </div>
            </section>

            <section className="py-20 bg-[#141416] text-white">
                <div className="max-w-5xl mx-auto px-6 fade-in-section">
                    <h2 className="text-[#fecb33] text-3xl font-thin mb-6">WHY SPONSOR?</h2>
                    <p className="text-[#787e91] leading-relaxed text-lg">
                        Theta Tau at San José State University connects driven engineering students
                        with industry leaders. Sponsorship enables us to host professional development
                        workshops, technical projects, community outreach, and networking events that
                        prepare students for impactful careers.
                    </p>
                </div>
            </section>

            <section className="py-20 bg-[#18181a]">
                <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-3 gap-10 text-center fade-in-section">
                    {[
                        { number: "60+", label: "Active Members" },
                        { number: "200+", label: "Alumni Network" },
                        { number: "10+", label: "Annual Professional Events" },
                    ].map((item) => (
                        <div
                            key={item.label}
                            className="p-8 bg-[#141416] rounded-lg shadow-lg hover:scale-105 transition-all"
                        >
                            <p className="text-5xl text-[#fecb33] font-bold mb-3">{item.number}</p>
                            <p className="text-[#787e91]">{item.label}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="py-20 bg-[#141416]">
                <div className="max-w-6xl mx-auto px-6 fade-in-section">
                    <h2 className="text-[#fecb33] text-3xl font-thin mb-10 text-center">
                        SPONSORSHIP TIERS
                    </h2>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            {
                                title: "Gold Sponsor",
                                perks: [
                                    "Priority access to recruiting events",
                                    "Company logo on all materials",
                                    "Exclusive workshop collaboration",
                                    "Direct engagement with members",
                                ],
                            },
                            {
                                title: "Silver Sponsor",
                                perks: [
                                    "Resume book access",
                                    "Networking event invitations",
                                    "Brand visibility at events",
                                ],
                            },
                            {
                                title: "Bronze Sponsor",
                                perks: [
                                    "Recognition on website",
                                    "Support student initiatives",
                                    "Community impact visibility",
                                ],
                            },
                        ].map((tier) => (
                            <div
                                key={tier.title}
                                className="p-8 bg-[#18181a] rounded-lg shadow-lg hover:shadow-2xl transition"
                            >
                                <h3 className="text-2xl text-white mb-4 font-semibold">{tier.title}</h3>
                                <ul className="text-[#787e91] space-y-2">
                                    {tier.perks.map((perk) => (
                                        <li key={perk}>• {perk}</li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="py-32 relative isolate overflow-hidden bg-[#18181a]">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(600px,100vw)] h-[600px] bg-[#fecb33]/10 blur-[120px] rounded-full -z-10" aria-hidden="true" />

                <div className="max-w-4xl mx-auto px-6 text-center fade-in-section">
                    <div className="inline-block px-4 py-1.5 mb-6 rounded-full border border-[#fecb33]/30 bg-[#fecb33]/5 text-[#fecb33] text-sm tracking-wider uppercase font-medium">
                        Get In Touch
                    </div>
                    <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-8 tracking-tight">
                        Let’s Build the <span className="text-[#fecb33]">Future</span> Together
                    </h2>
                    <p className="text-[#787e91] text-xl mb-12 max-w-2xl mx-auto leading-relaxed">
                        We welcome partnerships that empower students, foster innovation, and strengthen industry connections. Join us in shaping the next generation of engineering leaders.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                        <a
                            href="mailto:sjsuthetatau@gmail.com"
                            className="group relative px-10 py-5 bg-[#fecb33] text-black rounded-full font-bold text-lg hover:scale-105 transition-all duration-300 shadow-[0_0_20px_rgba(254,203,51,0.3)] hover:shadow-[0_0_30px_rgba(254,203,51,0.5)]"
                        >
                            Become a Sponsor
                        </a>
                    </div>
                </div>
            </section>
        </>
    );
}
