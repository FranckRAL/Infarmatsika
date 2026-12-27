"use client";

import { HamburgerButton } from "@/components/pieces/HamburgerButton";
import { SearchInput } from "@/components/pieces/SearchInput";
import { Bell, ChevronDown } from "lucide-react";
import Image from "next/image";
import { useSidebar } from "@/contexts/sidebar-context";

const HeadBar = () => {
  const { isSidebarOpen, toggleSidebar } = useSidebar();

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between gap-3 border-b border-border bg-white/95 px-4 backdrop-blur sm:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <HamburgerButton
          isOpen={isSidebarOpen}
          onToggle={toggleSidebar}
        />

        <form action="/search" method="get" className="w-full max-w-md min-w-0">
          <SearchInput />
        </form>
      </div>

      <div className="flex shrink-0 items-center gap-3 sm:gap-5">
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-10 w-10 items-center justify-center rounded-full hover:bg-surface-muted"
        >
          <Bell className="h-5 w-5 text-foreground" />
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-semibold text-white">
            3
          </span>
        </button>

        <div className="flex items-center gap-2">
          <Image
            src="/images/brand_icon.webp"
            width={40}
            height={40}
            alt=""
            className="h-9 w-9 rounded-full object-cover"
          />

          <span className="hidden text-sm font-medium sm:block">
            Franck Laurent
          </span>

          <button
            type="button"
            aria-label="Open user menu"
            className="hidden rounded-full p-1 hover:bg-surface-muted sm:block"
          >
            <ChevronDown className="h-4 w-4 text-text-secondary" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default HeadBar;