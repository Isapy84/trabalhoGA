import React from 'react';

interface CrtHudFrameProps {
  children: React.ReactNode;
}

export const CrtHudFrame: React.FC<CrtHudFrameProps> = ({ children }) => {
  return (
    <div className="relative mx-auto flex h-full min-h-0 w-full max-w-[1600px] flex-1 flex-col p-2.5 sm:p-3">
      <div className="relative flex min-h-0 flex-1 items-stretch gap-2">
        {/* HUD Lateral Esquerda discreta */}
        <div className="hidden w-3.5 flex-col items-center justify-between py-4 opacity-60 xl:flex">
          <span className="font-arcade text-xs text-[#64748B]">+</span>
          <div className="flex flex-col gap-1">
            <span className="h-2.5 w-1 bg-[#38BDF8]/60" />
            <span className="h-2.5 w-1 bg-[#F472B6]/60" />
            <span className="h-2.5 w-1 bg-[#FBBF24]/60" />
          </div>
          <div className="h-12 w-1 bg-[#334155]" />
          <span className="font-arcade text-xs text-[#64748B]">•</span>
        </div>

        {/* Moldura CRT */}
        <div className="relative flex min-h-0 flex-1 flex-col border-2 border-[#334155] bg-[#111827]/95 p-1 shadow-[0_0_0_1px_#1e293b,4px_4px_0_#0f172a]">
          <span className="pointer-events-none absolute -left-0.5 -top-0.5 h-2 w-2 bg-[#0B0F1A]" />
          <span className="pointer-events-none absolute -right-0.5 -top-0.5 h-2 w-2 bg-[#0B0F1A]" />
          <span className="pointer-events-none absolute -bottom-0.5 -left-0.5 h-2 w-2 bg-[#0B0F1A]" />
          <span className="pointer-events-none absolute -bottom-0.5 -right-0.5 h-2 w-2 bg-[#0B0F1A]" />

          <div className="relative flex min-h-0 flex-1 flex-col border border-[#1E293B] bg-[#0B0F1A]/95 p-2.5 sm:p-3">
            <div className="crt-scanlines pointer-events-none absolute inset-0 z-10 opacity-15" />
            <div className="relative z-20 flex min-h-0 flex-1 flex-col">{children}</div>
          </div>
        </div>

        {/* HUD Lateral Direita discreta */}
        <div className="hidden w-3.5 flex-col items-center justify-between py-4 opacity-60 xl:flex">
          <span className="font-arcade text-xs text-[#64748B]">•</span>
          <div className="flex flex-col gap-1">
            <span className="h-1 w-2.5 bg-[#334155]" />
            <span className="h-1 w-2.5 bg-[#38BDF8]/60" />
            <span className="h-1 w-2.5 bg-[#334155]" />
          </div>
          <span className="font-arcade text-xs text-[#64748B]">+</span>
        </div>
      </div>
    </div>
  );
};
