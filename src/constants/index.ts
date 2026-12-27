import { LucideIcon, LayoutDashboard, Layers3, ListTodoIcon, ShoppingCart, Wallet, NotebookTextIcon } from "lucide-react"

interface NavLinkType {
    label: string,
    href: string,
    Icon: LucideIcon
}

export const NAV_LINKS: NavLinkType[] = [
    {
        label: "Dashboard", 
        href: "",
        Icon: LayoutDashboard
    },
    {
        label: "Cycles",
        href: "/production-cycles",
        Icon: Layers3
    },
    {
        label: "Daily Logs",
        href: "/daily-logs",
        Icon: ListTodoIcon
    },
    {
        label: "Expenses",
        href: "/expenses",
        Icon: Wallet
    },
    {
        label: "Sales",
        href: "/sale",
        Icon: ShoppingCart
    },
    {
        label: "Report",
        href: "/report",
        Icon: NotebookTextIcon
    },
]