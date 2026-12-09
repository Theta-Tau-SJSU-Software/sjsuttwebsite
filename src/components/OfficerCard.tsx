'use client';

import Image from "next/image";
import { useState } from "react";

type Officer = {
  name: string;
  role: string;
  image: string;
  major: string;
  class: string;
};

export default function OfficerCard({
  name,
  role,
  image,
  major,
  class: className,
}: Officer) {
  const [hasError, setHasError] = useState(false);
  const fallbackImage = "/headshots/no_photo_available.jpg";
  const cleanImage = image.replace(/^\./, "");

  return (
    <div className="h-full bg-[#18181a] shadow-lg flex flex-col items-center p-4 pt-8">
      <div className="w-60 h-60 relative mb-4 overflow-hidden">
        {!hasError ? (
          <Image
            src={cleanImage}
            alt={name}
            fill
            className="border-2 border-[#e4e4e4] object-cover object-center"
            quality={90}
            sizes="240px"
            onError={() => setHasError(true)}
          />
        ) : (
          <Image
            src={fallbackImage}
            alt="No photo available"
            fill
            className="border-2 border-[#e4e4e4] object-cover object-center"
            quality={90}
            sizes="240px"
          />
        )}
      </div>
      <div className="w-full max-w-60 flex flex-col items-start">
        <h3 className="text-xl font-thin text-white">{name}</h3>
        <p className="text-[#fecb33] font-thin mb-2">{role}</p>
        <p className="text-[#e4e4e4] text-sm">Major: {major}</p>
        <p className="text-[#e4e4e4] text-sm">Class: {className}</p>
      </div>
    </div>
  );
}
