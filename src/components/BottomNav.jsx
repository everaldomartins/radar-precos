import { Link, useLocation } from "@tanstack/react-router";
import { Home, Camera, ShieldCheck, User } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";

export default function BottomNav() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const canReview = user?.role === "admin" || user?.is_curator === true;

  const items = [
    { to: "/", label: "Início", icon: Home },
    { to: "/capturar", label: "Capturar", icon: Camera, primary: true },
    ...(canReview ? [{ to: "/validar", label: "Validar", icon: ShieldCheck }] : []),
    { to: "/perfil", label: "Perfil", icon: User },
  ];

  const isActive = (to) => (to === "/" ? pathname === "/" : pathname.startsWith(to));

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-background/92 backdrop-blur-lg safe-bottom">
      <div
        className={cn(
          "mx-auto grid max-w-xl items-end px-2 pb-1.5 pt-1.5",
          items.length === 4 ? "grid-cols-4" : "grid-cols-3",
        )}
      >
        {items.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.to);
          if (item.primary) {
            return (
              <Link
                key={item.to}
                to={item.to}
                className="flex flex-col items-center justify-end gap-1"
                aria-label={item.label}
              >
                <span className="-mt-5 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/25 ring-4 ring-background transition-transform active:scale-95">
                  <Icon className="h-5 w-5" strokeWidth={2.1} />
                </span>
                <span className="text-[10px] font-semibold text-primary">{item.label}</span>
              </Link>
            );
          }
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex flex-col items-center gap-1 rounded-xl py-1.5 transition-colors",
                active ? "text-primary" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="h-[19px] w-[19px]" strokeWidth={active ? 2.3 : 1.9} />
              <span className={cn("text-[10px]", active ? "font-bold" : "font-medium")}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}