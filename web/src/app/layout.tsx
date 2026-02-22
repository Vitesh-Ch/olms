

// app/layout.tsx
import '@/lib/polyFill';
import "@/app/globals.css";
import { Poppins } from "next/font/google";
import ClientLayout from "../app/clientLayout"; // new client-only layout wrapper
import Providers from "./providers";

const poppins = Poppins({
  variable: "--font-poppins",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

// ✅ Metadata here (this file must NOT be a client component)
export const metadata = {
  title: "AGile",
  description: "Welcome to Agile App",
  // icons: {
  //   icon: "/favicon.ico",
  // },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${poppins.variable} antialiased`}>
        <ClientLayout>{children}</ClientLayout>
          {/* <Providers>
      <main>{children}</main>
    </Providers> */}
      </body>
    </html>
  );
}

