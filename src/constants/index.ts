import {
  LucideIcon,
  LayoutDashboard,
  Layers3,
  Bird,
  TriangleAlert,
  ListTodoIcon,
  ShoppingCart,
  Wallet,
  NotebookTextIcon,
} from "lucide-react";

export const stats = [
  {
    title: "Cycles actifs",
    value: 3,
    trend: "+1",
    trendDirection: "up" as const,
    icon: Layers3,
    variant: "green" as const,
  },
  {
    title: "Sujets actuels",
    value: 240,
    trend: "+0%",
    trendDirection: "neutral" as const,
    icon: Bird,
    variant: "blue" as const,
  },
  {
    title: "Mortalité totale",
    value: 8,
    trend: "+1",
    trendDirection: "up" as const,
    icon: TriangleAlert,
    variant: "orange" as const,
  },
  {
    title: "Solde actuel",
    value: "310 000 Ar",
    trend: "-12%",
    trendDirection: "down" as const,
    icon: Wallet,
    variant: "mint" as const,
  },
];

interface NavLinkType {
  label: string;
  href: string;
  Icon: LucideIcon;
}

export const NAV_LINKS: NavLinkType[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    Icon: LayoutDashboard,
  },
  {
    label: "Cycles",
    href: "/production-cycles",
    Icon: Layers3,
  },
  {
    label: "Daily Logs",
    href: "/daily-logs",
    Icon: ListTodoIcon,
  },
  {
    label: "Expenses",
    href: "/expenses",
    Icon: Wallet,
  },
  {
    label: "Sales",
    href: "/sale",
    Icon: ShoppingCart,
  },
  {
    label: "Report",
    href: "/report",
    Icon: NotebookTextIcon,
  },
];

export const chartData = [
  { date: "17/12", mortality: 25, sales: 48 },
  { date: "18/12", mortality: 25, sales: 57 },
  { date: "19/12", mortality: 30, sales: 54 },
  { date: "20/12", mortality: 42, sales: 72 },
  { date: "21/12", mortality: 39, sales: 75 },
  { date: "23/12", mortality: 35, sales: 70 },
];

export const recentCycles = [
  {
    id: 1,
    name: "Cycle A",
    breed: "Ross 308",
    dateLabel: "Démarré le 12 déc. 2026",
    status: "ACTIVE" as const,
    imageSrc: "/images/chicks.jpg",
  },
  {
    id: 2,
    name: "Cycle B",
    breed: "Arbor Acres",
    dateLabel: "Démarré le 18 déc. 2026",
    status: "ACTIVE" as const,
    imageSrc: "/images/chicks.jpg",
  },
  {
    id: 3,
    name: "Cycle C",
    breed: "Ross 308",
    dateLabel: "Terminé le 01 déc. 2026",
    status: "COMPLETED" as const,
    imageSrc: "/images/chicks.jpg",
  },
];
