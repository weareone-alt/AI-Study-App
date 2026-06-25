import {
  BookOpen,
  Home,
  Library,
  Settings,
  Swords,
  Upload,
} from "lucide-react";

export const navItems = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/upload", label: "Upload", icon: Upload },
  { href: "/library", label: "Library", icon: Library },
  { href: "/study", label: "Study", icon: BookOpen },
  { href: "/arena", label: "Arena", icon: Swords },
  { href: "/settings", label: "Settings", icon: Settings },
] as const;
