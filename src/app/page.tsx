import { MotionConfig } from "motion/react";
import { BatchBar } from "@/components/BatchBar";
import { CartProvider } from "@/components/CartProvider";
import { CraftBand } from "@/components/CraftBand";
import { DropInfo } from "@/components/DropInfo";
import { FlavorSlab } from "@/components/FlavourSlab";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { ReceiptDrawer } from "@/components/ReceiptDrawer";
import { MenuLayerRail } from "@/components/MenuLayerRail";
import { FLAVORS } from "@/app/data/menu";

export default function HomePage() {
  return (
    <MotionConfig reducedMotion="user">
      <CartProvider>
        <div className="min-h-screen bg-cream text-ink">

          <MenuLayerRail />
          <BatchBar />
          <Header />

          <main>
            <Hero />

            <section id="menu" className="relative overflow-x-clip">
              {FLAVORS.map((flavor, i) => (
                <FlavorSlab
                  key={flavor.id}
                  flavor={flavor}
                  isFeatured={i === 0}
                  orderIndex={i}
                  isLast={i === FLAVORS.length - 1}
                />
              ))}
            </section>

            <CraftBand />
            <DropInfo />
          </main>

          <Footer />
          <ReceiptDrawer />
        </div>
      </CartProvider>
    </MotionConfig>
  );
}