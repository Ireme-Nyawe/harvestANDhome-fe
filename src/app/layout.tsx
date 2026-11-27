import "@/styles/globals.css";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { CartProvider } from "@/context/cart-context";
import { AuthProvider } from "@/context/auth-context";
import { ToastProvider } from "@/components/layout/toast-provider";

export const metadata = {
  title: "Harvest & Home | Fresh from nearby farms",
  description: "Browse fresh local produce and connect with growers in your community.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <AuthProvider>
            <ToastProvider>
              <CartProvider>{children}</CartProvider>
            </ToastProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}