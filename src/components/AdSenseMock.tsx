import React from "react";

interface AdSenseMockProps {
  slot?: string;
  format?: "auto" | "rectangle" | "horizontal" | "vertical";
}

export const AdSenseMock: React.FC<AdSenseMockProps> = ({ slot = "1234567890", format = "auto" }) => {
  return (
    <div className="my-6 mx-auto w-full max-w-lg overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-4 dark:border-slate-700 dark:bg-slate-900/30">
      <div className="flex flex-col items-center justify-center space-y-2 text-center">
        <span className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-600">
          Sponsored Link / Advertisement
        </span>
        <div className="flex items-center justify-center space-x-2 rounded-lg bg-white px-4 py-3 shadow-xs dark:bg-slate-800">
          <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            AdSense Ready Container (Slot #{slot})
          </span>
        </div>
        <p className="text-[11px] text-slate-400 dark:text-slate-500">
          Responsive ad zone optimized for student engagements.
        </p>
      </div>
    </div>
  );
};
