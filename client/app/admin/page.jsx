// src/app/admin/page.jsx
import { AppShell } from "@/components/layout/AppShell";
import { AdminPanel } from "@/components/admin/AdminPanel";

export const metadata = { title: "Admin — Krikbuzz Live" };

export default function AdminPage() {
  return (
    <AppShell>
      <AdminPanel />
    </AppShell>
  );
}
