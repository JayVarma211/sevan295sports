import { CalendarOff, CreditCard, LayoutDashboard, UserRound } from "lucide-react";
import { NavLink } from "react-router-dom";

import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";

const items = [
  { label: "Overview", to: "/dashboard", icon: LayoutDashboard, end: true },
  { label: "My Profile", to: "/dashboard/profile", icon: UserRound, end: false },
  { label: "My ID Card", to: "/dashboard/id-card", icon: CreditCard, end: false },
  { label: "Blackout Dates", to: "/dashboard/blackout-dates", icon: CalendarOff, end: false },
];

export function DashboardNav() {
  return (
    <div className="border-b border-line bg-white">
      <Container>
        <nav aria-label="Dashboard sections" className="flex gap-1.5 overflow-x-auto py-2.5">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    "inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition",
                    isActive
                      ? "bg-ink text-white"
                      : "text-ink-soft hover:bg-surface hover:text-ink",
                  )
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </Container>
    </div>
  );
}
