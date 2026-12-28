"use client";

import { useSidebar } from "@/contexts/sidebar-context";

export default function SidebarOffset() {
  const { isSidebarOpen } = useSidebar();

  return (
    <div
      aria-hidden="true"
      className={`
        hidden shrink-0 transition-[width] duration-300 md:block
        ${isSidebarOpen ? "w-64" : "w-20"}
      `}
    />
  );
}