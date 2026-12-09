'use client';

import { useState } from 'react';
import Image from 'next/image';

interface FlipCardProps {
  frontImage: string;
  title: string;
  description: string;
}

const ValueCard: React.FC<FlipCardProps> = ({ frontImage, title, description }) => {
  const [flipped, setFlipped] = useState(false);

  const toggle = () => setFlipped((f) => !f);

  return (
    <div
      role="button"
      tabIndex={0}
      className="block w-full h-80 perspective cursor-pointer group text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#fecb33]"
      onClick={toggle}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle();
        }
      }}
      aria-pressed={flipped}
      aria-label={flipped ? `${title}: ${description}` : `${title}. Show details`}
    >
      <div
        className={`relative w-full h-full transition-transform duration-700 transform-style-preserve-3d ${
          flipped ? 'rotate-y-180' : ''
        }`}
      >
        <div className="absolute inset-0 backface-hidden overflow-hidden shadow-lg">
          <Image
            src={frontImage}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 360px"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute bottom-0 w-full bg-black/50 p-4 text-white text-center group-hover:text-[#fecb33] transition-colors duration-300">
            <h3 className="text-xl">{title}</h3>
          </div>
        </div>

        <div className="absolute inset-0 bg-[#18181a] text-white rounded-lg p-6 rotate-y-180 backface-hidden shadow-lg flex flex-col justify-center items-center overflow-y-auto">
          <h3 className="text-2xl font-semibold text-[#e4e4e4] mb-2 text-center">{title}</h3>
          <p className="text-base text-[#787e91] text-center">{description}</p>
        </div>
      </div>
    </div>
  );
};

export default ValueCard;
