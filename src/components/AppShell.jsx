import AppHeader from "@/components/AppHeader";
import BottomNav from "@/components/BottomNav";

export default function AppShell({ children }) {
  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="mx-auto w-full max-w-xl px-4 pb-28 pt-4">{children}</main>
      <BottomNav />
    </div>
  );
}