"use client";

import React from "react";
import { ThemeProvider } from "./theme-provider";
import { ToastProvider } from "@/context/toast-context";
import { FleetProvider } from "@/context/fleet-context";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <ToastProvider>
        <FleetProvider>{children}</FleetProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
