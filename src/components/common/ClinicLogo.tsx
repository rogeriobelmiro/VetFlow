import React from 'react';

interface ClinicLogoProps {
  clinicName: string;
  compact?: boolean;
}

export function ClinicLogo({ clinicName, compact = false }: ClinicLogoProps) {
  const words = clinicName.trim().split(' ');
  const firstLine = words.slice(0, Math.ceil(words.length / 2)).join(' ');
  const secondLine = words.slice(Math.ceil(words.length / 2)).join(' ');

  if (compact) {
    return (
      <div className="flex flex-col items-center justify-center py-1.5 px-1">
        <svg viewBox="0 0 100 100" className="w-9 h-9" aria-label={clinicName}>
          <path
            d="M32 6 H68 V32 H94 V68 H68 V94 H32 V68 H6 V32 H32 Z"
            fill="#0A4C59"
            rx="4"
          />
          {/* Dog silhouette */}
          <path
            d="M52 24 C60 22 69 27 72 34 L82 37 C85 38 86 42 84 46 L76 52 C74 58 72 68 72 80 H56 V66 C56 59 50 56 46 56 L46 42 C46 33 48 26 52 24 Z"
            fill="#FFFFFF"
          />
          {/* Cat silhouette */}
          <path
            d="M27 46 L31 39 L35 45 C39 44 43 45 45 48 C48 53 48 63 48 80 H26 C26 67 24 58 27 46 Z"
            fill="#FFFFFF"
          />
        </svg>
        <span className="text-[7px] font-bold tracking-tight text-[#0A4C59] leading-tight text-center mt-0.5 truncate max-w-[48px]">
          {firstLine}
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center pt-2 pb-1.5 px-2 select-none">
      <svg viewBox="0 0 120 112" className="w-28 h-24" aria-label={clinicName}>
        {/* Deep teal veterinary cross */}
        <path
          d="M38 4 H82 V36 H114 V76 H82 V108 H38 V76 H6 V36 H38 Z"
          fill="#064A57"
        />
        {/* Dog head & chest profile */}
        <path
          d="M62 24 C71 21 81 26 85 35 L97 38 C101 39 102 44 99 48 L91 55 C89 58 88 64 87 72 L87 96 H66 V76 C66 67 60 64 55 64 L54 44 C54 33 56 26 62 24 Z"
          fill="#FFFFFF"
        />
        {/* Dog ear cutout */}
        <path
          d="M64 33 C60 36 59 44 63 50 C67 48 69 40 67 34 Z"
          fill="#064A57"
        />
        {/* Cat profile nestled left */}
        <path
          d="M33 55 L36 44 L42 52 C46 51 50 52 53 55 L56 46 L59 57 C62 63 62 74 62 96 H34 C33 82 30 70 33 55 Z"
          fill="#FFFFFF"
        />
        {/* Cat curved tail */}
        <path
          d="M34 86 C23 86 19 77 24 68 C27 63 30 66 28 71 C26 75 28 79 34 79 Z"
          fill="#FFFFFF"
        />
      </svg>
      <div className="text-center mt-0.5 leading-none">
        <div className="text-[17px] font-extrabold tracking-[0.06em] text-[#064A57] font-['Plus_Jakarta_Sans']">
          {firstLine}
        </div>
        {secondLine && (
          <div className="text-[18px] font-extrabold tracking-[0.06em] text-[#064A57] font-['Plus_Jakarta_Sans'] mt-0.5">
            {secondLine}
          </div>
        )}
      </div>
    </div>
  );
}
