export interface NavItem {
  href: string;
  label: string;
  badgeKey?: "alerts";
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Overview" },
  { href: "/rooms", label: "Rooms" },
  { href: "/energy", label: "Energy" },
  { href: "/alerts", label: "Alerts", badgeKey: "alerts" },
  { href: "/logs", label: "Logs" },
  { href: "/settings", label: "Settings" },
];
