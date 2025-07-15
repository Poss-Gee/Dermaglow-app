import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { SkinAnalyzer } from "@/components/features/skin-analyzer";
import { SkinTypeQuiz } from "@/components/features/skin-type-quiz";
import { ProductRecommendations } from "@/components/features/product-recommendations";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

export default function Home() {
  return (
    <>
      <Header />
      <main className="flex-1">
        <section className="relative overflow-hidden border-b bg-primary/20 py-20 text-center sm:py-32 lg:py-40">
           <div
            aria-hidden="true"
            className="absolute inset-0 top-20 grid grid-cols-2 -space-x-52 opacity-40"
          >
            <div className="h-64- w-64- bg-gradient-to-br from-primary to-purple-300 blur-3xl" />
            <div className="h-64- w-64- bg-gradient-to-tr from-accent to-pink-300 blur-3xl" />
          </div>
          <div className="container relative mx-auto px-4">
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl md:text-6xl">
              Meet <span className="text-accent-foreground">DermAssist AI</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
              Your personal AI-powered skincare assistant. Upload a photo of your skin, get instant analysis, and receive personalized advice.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Button size="lg" asChild>
                <a href="#analyzer">
                  <Sparkles className="mr-2 h-5 w-5" />
                  Analyze Your Skin
                </a>
              </Button>
            </div>
          </div>
        </section>
        
        <section id="analyzer" className="py-20 sm:py-24 lg:py-32">
          <div className="container mx-auto px-4">
            <SkinAnalyzer />
          </div>
        </section>
        
        <section id="quiz" className="bg-card">
          <div className="container mx-auto px-4 py-20 sm:py-24 lg:py-32">
            <SkinTypeQuiz />
          </div>
        </section>

        <section id="products" className="py-20 sm:py-24 lg:py-32">
          <div className="container mx-auto px-4">
            <ProductRecommendations />
          </div>
        </section>

      </main>
      <Footer />
    </>
  );
}
