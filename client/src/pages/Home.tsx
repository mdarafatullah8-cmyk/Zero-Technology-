import { useState } from "react";
import { useLocation } from "wouter";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ShopByCategory from "@/components/ShopByCategory";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CheckCircle, Zap, Shield, Users, Laptop, Sparkles } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function Home() {
  const [, navigate] = useLocation();
  const { data: settings } = trpc.personal.settings.get.useQuery();
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePosition({ x: x * 20, y: y * 20 });
  };

  const handleMouseEnter = () => setIsHovering(true);
  const handleMouseLeave = () => {
    setIsHovering(false);
    setMousePosition({ x: 0, y: 0 });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-20 bg-gradient-to-r from-primary/10 to-accent/10">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <div>
                <h1 className="text-4xl md:text-5xl font-bold text-primary mb-4">
                  Expert Laptop Repair & Genuine Accessories
                </h1>
                <p className="text-lg text-foreground/80 mb-6">
                  Fast, reliable service with certified technicians. Same-day repairs, genuine parts, and complete data safety guaranteed.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button
                    onClick={() => navigate("/services")}
                    className="w-full sm:w-auto bg-accent hover:bg-accent/90 text-accent-foreground px-8 py-6 text-lg"
                  >
                    Book Service Now
                  </Button>
                  <Button
                    onClick={() => navigate("/track-repair")}
                    variant="outline"
                    className="w-full sm:w-auto px-8 py-6 text-lg"
                  >
                    Track My Repair
                  </Button>
                </div>
              </div>
              <div
                className="relative h-96 overflow-hidden rounded-2xl bg-slate-950 shadow-2xl cursor-pointer"
                onMouseMove={handleMouseMove}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                style={{
                  perspective: "1000px",
                }}
              >
                {settings?.homepageHeroMediaUrl ? settings.homepageHeroMediaType === "video" ? <video src={settings.homepageHeroMediaUrl} className="absolute inset-0 h-full w-full object-cover" autoPlay muted loop playsInline controls aria-label={settings.homepageHeroMediaName ?? "Homepage hero video"} /> : <img src={settings.homepageHeroMediaUrl} alt={settings.homepageHeroMediaName ?? "Homepage hero visual"} className="absolute inset-0 h-full w-full object-cover" /> : <div
                  className="absolute inset-0 bg-[radial-gradient(circle_at_70%_25%,rgba(59,130,246,0.38),transparent_34%),linear-gradient(135deg,#0f172a,#1e3a8a_56%,#f97316)] transition-transform duration-300 ease-out"
                  style={{
                    transform: isHovering
                      ? `rotateX(${mousePosition.y}deg) rotateY(${-mousePosition.x}deg) scale(1.05)`
                      : "rotateX(0deg) rotateY(0deg) scale(1)",
                    transformStyle: "preserve-3d" as any,
                  }}
                  role="img"
                  aria-label="Professional laptop repair and upgrade service"
                >
                  <div className="absolute right-8 top-8 rounded-full border border-white/20 bg-white/10 p-3 text-white backdrop-blur-sm">
                    <Sparkles className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="absolute inset-x-10 bottom-16 flex flex-col items-center">
                    <div className="flex h-36 w-full max-w-sm items-center justify-center rounded-t-[2rem] border-4 border-slate-300/70 bg-slate-900/70 shadow-[0_20px_45px_rgba(0,0,0,0.35)] backdrop-blur-sm">
                      <Laptop className="h-20 w-20 text-blue-200" strokeWidth={1.25} aria-hidden="true" />
                    </div>
                    <div className="h-4 w-[110%] rounded-[50%] bg-slate-200/80 shadow-[0_10px_20px_rgba(0,0,0,0.25)]" />
                  </div>
                  <div className="absolute bottom-7 left-8 text-white">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-200">Zero Technology</p>
                    <p className="mt-1 text-2xl font-black tracking-tight">Built to perform.</p>
                  </div>
                </div>}
              </div>
            </div>
          </div>
        </section>

        {/* Trust Badges */}
        <section className="py-12 bg-white border-b border-border">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { icon: "✓", label: "100% Genuine Parts" },
                { icon: "⚡", label: "1-Day Express Service" },
                { icon: "👨‍💼", label: "Certified Technicians" },
                { icon: "🔒", label: "Data Safety Guaranteed" },
              ].map((badge) => (
                <div key={badge.label} className="flex flex-col items-center text-center">
                  <div className="text-4xl mb-2">{badge.icon}</div>
                  <p className="font-semibold text-foreground">{badge.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Shop By Category Section */}
        <ShopByCategory />

        {/* CTA Section */}
        <section className="py-20 bg-primary text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-4xl font-bold mb-4">
              Ready to Get Your Laptop Fixed?
            </h2>
            <p className="text-lg mb-8 text-white/90">
              Book a service today and experience professional laptop care.
            </p>
            <Button
              onClick={() => navigate("/services")}
              className="bg-accent hover:bg-accent/90 text-foreground px-8 py-6 text-lg"
            >
              Book Service Now
            </Button>
          </div>
        </section>
        {/* Services Overview */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <h2 className="text-4xl font-bold text-center mb-12 text-primary">
              Our Services
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  title: "Repair Services",
                  description: "Motherboard, display, battery, keyboard, cooling fan, OS installation, virus removal, and data recovery.",
                  icon: "🔧",
                },
                {
                  title: "Genuine Accessories",
                  description: "Premium laptop accessories including mice, keyboards, headphones, bags, stands, and cooling pads.",
                  icon: "🎧",
                },
                {
                  title: "Upgrade Parts",
                  description: "RAM, SSD, HDD, and power adapters to enhance your laptop's performance and storage.",
                  icon: "⚙️",
                },
              ].map((service) => (
                <Card
                  key={service.title}
                  className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => navigate("/services")}
                >
                  <div className="text-5xl mb-4">{service.icon}</div>
                  <h3 className="text-xl font-bold text-primary mb-2">
                    {service.title}
                  </h3>
                  <p className="text-foreground/70">{service.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="py-20 bg-muted">
          <div className="container mx-auto px-4">
            <h2 className="text-4xl font-bold text-center mb-12 text-primary">
              Why Choose Zero Technology?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[
                {
                  icon: <Zap className="w-8 h-8 text-accent" />,
                  title: "Fast Turnaround",
                  description: "Most repairs completed within 24 hours. Express service available.",
                },
                {
                  icon: <Shield className="w-8 h-8 text-accent" />,
                  title: "Data Protection",
                  description: "Your data is completely safe. We use secure backup procedures.",
                },
                {
                  icon: <CheckCircle className="w-8 h-8 text-accent" />,
                  title: "Quality Guarantee",
                  description: "All work backed by warranty. Only genuine parts used.",
                },
                {
                  icon: <Users className="w-8 h-8 text-accent" />,
                  title: "Expert Team",
                  description: "Certified technicians with years of experience.",
                },
              ].map((item) => (
                <div key={item.title} className="flex gap-4">
                  <div className="flex-shrink-0">{item.icon}</div>
                  <div>
                    <h3 className="text-lg font-bold text-foreground mb-2">
                      {item.title}
                    </h3>
                    <p className="text-foreground/70">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
}
