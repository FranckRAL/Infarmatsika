import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/pieces/Sidebar";
import { SidebarProvider } from "@/contexts/sidebar-context";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "InFarmatsika",
  description: "Application de gestion de ferme avicole",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} ${inter.variable} h-full antialiased`}
    >
      <SidebarProvider>
        <body className="min-h-screen w-full">
          <div className="flex min-h-screen w-full">
            <Sidebar />

            <main className="min-w-0 flex-1 p-6">{children}</main>
          </div>
        </body>
      </SidebarProvider>
    </html>
  );
}
