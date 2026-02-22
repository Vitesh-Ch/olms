// app/client-layout.tsx
'use client';

import React from "react";
import Providers from "./providers";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <Providers>
      <main>{children}</main>
    </Providers>
  );
}
