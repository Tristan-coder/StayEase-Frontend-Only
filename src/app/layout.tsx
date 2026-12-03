import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import "@fontsource-variable/manrope";
import "@fontsource-variable/playfair-display";
import "react-day-picker/style.css";
import "./styles.css";
import { Provider } from "@/domain/store";
import { Site } from "@/components/Layout";
export const metadata: Metadata = {
  title: {
    default: "StayEase | A Boutique Hotel Demo",
    template: "%s | StayEase",
  },
  description:
    "An editorial hotel booking demo set on the shores of El Nido, Palawan.",
  icons: { icon: "/mark.svg" },
};
export default function Root({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Provider>
          <Site>
            <Suspense
              fallback={
                <div className="wrap loading" role="status">
                  Loading StayEase…
                </div>
              }
            >
              {children}
            </Suspense>
          </Site>
        </Provider>
      </body>
    </html>
  );
}
