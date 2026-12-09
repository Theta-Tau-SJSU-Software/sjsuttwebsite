"use client";

import { VerticalTimeline, VerticalTimelineElement } from 'react-vertical-timeline-component';
import 'react-vertical-timeline-component/style.min.css';
import { useEffect, useState } from 'react';
import Image from "next/image";
import useRevealOnScroll from '@/hooks/useRevealOnScroll';

const heroBackgroundImages = [
    '/images/rush.jpg',
    '/images/rush_kyle.JPG',
    '/images/rush_grp.JPG',
    '/images/rush_logan.JPG',
    '/images/rush_kylie.JPG',
];

// Update these each semester.
const rushEvents = [
    { title: 'Information Night #1', date: 'August 25th, 2025', description: 'Meet the brothers and learn about Theta Tau!', details: 'Time and Location TBD' },
    { title: 'Innovation Night', date: 'August 27th, 2025', description: 'Activities with fellow Rushees and Actives!', details: 'Time and Location TBD' },
    { title: 'Professional Night', date: 'August 28th, 2025', description: 'Workshop and network with Theta Tau Actives!', details: 'Time and Location TBD' },
    { title: 'Information Night #2', date: 'August 31st, 2025', description: 'Makeup Information Night to learn about Theta Tau.', details: 'Time and Location TBD' },
    { title: 'Meet the Brothers', date: 'September 3rd, 2025', description: 'Mingle and talk with the Actives of Theta Tau!', details: 'Time and Location TBD' },
];

const fadeDistance = 300; // px of scrolling over which the hero text fades out

export default function RushPage() {
    const [scrollY, setScrollY] = useState(0);
    const [backgroundIndex, setBackgroundIndex] = useState(0);
    const heroOpacity = 1 - Math.min(scrollY / fadeDistance, 1);

    useEffect(() => {
        let frame = 0;
        const onScroll = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => setScrollY(Math.min(window.scrollY, fadeDistance + 1)));
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', onScroll);
        };
    }, []);

    // Auto-cycle background images
    useEffect(() => {
        const interval = setInterval(() => {
            setBackgroundIndex((prevIndex) => (prevIndex + 1) % heroBackgroundImages.length);
        }, 5000);

        return () => clearInterval(interval);
    }, []);

    useRevealOnScroll('.fade-in-section');

    return (
        <>
            <section className="relative flex flex-col justify-center items-center min-h-[calc(92vh-var(--navbar-height))] font-sans overflow-hidden">
                <div className="fixed inset-0 -z-20">
                    {heroBackgroundImages.map((image, idx) => (
                        <div
                            key={idx}
                            className="absolute inset-0 transition-opacity duration-[2000ms] ease-in-out"
                            style={{
                                opacity: idx === backgroundIndex ? 1 : 0,
                            }}
                        >
                            <Image
                                src={image}
                                alt=""
                                fill
                                priority={idx === 0}
                                style={{ objectFit: 'cover', objectPosition: 'center' }}
                                aria-hidden="true"
                            />
                        </div>
                    ))}
                </div>

                <div className="fixed inset-0 -z-10 bg-black/60 pointer-events-none" />

                <div
                    className="relative z-0 max-w-[1100px] px-4 transition-transform duration-75 text-center"
                    style={{ 
                        transform: `translateY(${scrollY * 0.5}px)`,
                        opacity: heroOpacity,
                    }}
                >
                    <h1 className="text-white leading-[0.9] text-[clamp(2.5rem,12vw,7rem)] sm:text-[clamp(3rem,10vw,7rem)] md:text-[clamp(3rem,8vw,7rem)] font-thin tracking-tight animate-fade-in-up">
                        RECRUITMENT
                    </h1>
                </div>
                {/* Scroll Indicator */}
                <div className="absolute bottom-6 md:bottom-8 left-1/2 -translate-x-1/2 animate-bounce" aria-hidden="true" style={{ opacity: heroOpacity }}>
                    <svg className="w-5 h-5 md:w-6 md:h-6 text-white opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                    </svg>
                </div>
            </section>

            <section className="min-h-[300px] flex items-center bg-[#141416] text-white py-10">
                <div className="max-w-[1100px] mx-auto px-4 w-full fade-in-section">
                    <div className="max-w-2xl mx-auto py-8">
                        <h2 className="text-[#fecb33] font-thin mb-4 text-2xl text-center">WHAT IS RUSH</h2>
                        <p className="text-[#787e91] text-base">
                            Rush is an opportunity for students to learn more about Theta Tau.
                            It consists of multiple events that will give you a taste of what our fraternity stands for, whether you are a good fit for us, and whether we are a good fit for you.
                            At the end of rush, we extend a limited number of interviews and bids.
                            Those who receive bids can then decide whether or not they would like to pledge.
                            Rushing is completely free of charge and there are no obligations.
                        </p>
                    </div>
                </div>
            </section>

            <section className="py-16 bg-[#18181a]">
                <div className="max-w-4xl mx-auto px-4">
                    <h2 className="text-[#fecb33] font-semibold text-3xl mb-10 text-center">Rush Week Timeline</h2>
                    <VerticalTimeline lineColor="#fecb33">
                        {rushEvents.map((event) => (
                            <VerticalTimelineElement
                                key={event.title}
                                className="vertical-timeline-element--work"
                                contentStyle={{ background: "#141416", color: "#e4e4e4", borderTop: "4px solid #fecb33", boxShadow: "none" }}
                                contentArrowStyle={{ borderRight: "7px solid #141416" }}
                                iconStyle={{ background: "#fecb33", color: "#18181a", boxShadow: "0 0 0 4px #18181a" }}
                            >
                                <h3 className="vertical-timeline-element-title font-bold text-lg">{event.title}</h3>
                                <p className="italic">{event.date}</p>
                                <p>
                                    {event.description}<br />
                                    {event.details}
                                </p>
                            </VerticalTimelineElement>
                        ))}
                    </VerticalTimeline>
                </div>
            </section>
        </>
    );
}
