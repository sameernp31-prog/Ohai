import type { Metadata, Viewport } from "next";
import { Space_Grotesk } from "next/font/google";
import { Providers } from "@/components/Providers";
import { APP_NAME } from "@/lib/brand";
import { tokenValue } from "@/lib/tokens.server";
import "@/styles/globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: APP_NAME,
  description: "Say hi to the right people, anywhere.",
};

export const viewport: Viewport = {
  colorScheme: "dark",
  // Meta tags need a literal colour, so read it from the --surface token.
  themeColor: tokenValue("surface"),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-surface font-sans text-text">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
