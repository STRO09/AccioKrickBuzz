"use client";

import { CompanyPortalLayout } from "@/components/layout/CompanyPortalLayout";
import { Card, CardHeader, CardContent } from "@/components/common/card";
import { Button } from "@/components/common/button";

export default function Home() {
  return (
    <CompanyPortalLayout>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Welcome to your Next.js Application</h1>
          <p className="text-muted-foreground mt-1">
            Production-ready Next.js App Router starter with customizable UI components.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <h3 className="font-semibold text-lg">Reusable Components</h3>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Pre-built buttons, cards, dialogs, forms, tables, and sidebars.
              </p>
              <Button size="sm">Explore Components</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h3 className="font-semibold text-lg">Centralized API Layer</h3>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Separated client and server fetch abstractions with retry mechanisms.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h3 className="font-semibold text-lg">Dark Mode & Theming</h3>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Integrated theme provider powered by next-themes and Tailwind CSS.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </CompanyPortalLayout>
  );
}
