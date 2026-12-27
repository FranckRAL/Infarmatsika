
"use client";

import { NAV_LINKS } from "@/constants";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSidebar } from "@/contexts/sidebar-context";

const Sidebar = () => {
  const pathname = usePathname();
  const { isSidebarOpen, closeSidebar } = useSidebar();

  return (
    <>
      {/* Mobile overlay */}
      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          min-h-screen bg-sidebar pt-8
          w-64 transition-all duration-300 ease-in-out
          md:sticky md:top-0 md:z-20 md:translate-x-0
          ${
            isSidebarOpen
              ? "translate-x-0 md:w-64"
              : "-translate-x-full md:w-20"
          }
        `}
      >
        {/* Brand */}
        <div
          className={`
            flex flex-col mb-10 items-center
            ${!isSidebarOpen ? "md:mb-8" : ""}
          `}
        >
          <Image
            src="/images/brand_icon.webp"
            width={isSidebarOpen ? 80 : 48}
            height={isSidebarOpen ? 80 : 48}
            alt="InFarmatsika logo"
            className="object-contain"
            priority
          />

          <Link
            href="/"
            onClick={closeSidebar}
            className={`
              mt-2 whitespace-nowrap text-white font-heading
              text-2xl transition-all duration-200
              ${
                isSidebarOpen
                  ? "opacity-100"
                  : "hidden md:hidden"
              }
            `}
          >
            In<em className="text-brand-accent not-italic">Farm</em>atsika
          </Link>
        </div>

        {/* Navigation */}
        <nav className="px-3">
          <ul className="flex flex-col gap-2">
            {NAV_LINKS.map((navlink) => {
              const isActive =
                pathname === navlink.href ||
                (navlink.href !== "/" &&
                  pathname.startsWith(`${navlink.href}/`));

              return (
                <li key={navlink.label}>
                  <Link
                    href={navlink.href}
                    onClick={closeSidebar}
                    aria-current={isActive ? "page" : undefined}
                    title={!isSidebarOpen ? navlink.label : undefined}
                    className={`
                      flex items-center gap-3 rounded-lg
                      px-3 py-3 text-base font-medium
                      transition-colors duration-200
                      ${
                        isActive
                          ? "bg-white/15 text-brand-accent"
                          : "text-white/80 hover:bg-white/10 hover:text-white"
                      }
                      ${!isSidebarOpen ? "md:justify-center" : ""}
                    `}
                  >
                    <navlink.Icon size={20} className="shrink-0" />

                    <span
                      className={`
                        whitespace-nowrap transition-all duration-200
                        ${
                          isSidebarOpen
                            ? "opacity-100"
                            : "hidden"
                        }
                      `}
                    >
                      {navlink.label}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
