"use client";

import dynamic from "next/dynamic";

const Experience = dynamic(() => import("@/components/Experience"), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 grid place-items-center bg-[#080a0f]">
      <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#efe6d6]/40">
        compiling the room
      </span>
    </div>
  ),
});

export default function Page() {
  return <Experience />;
}
