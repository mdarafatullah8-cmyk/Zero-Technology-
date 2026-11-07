import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { useState } from "react";
import { UserRound } from "lucide-react";

export default function About() {
  const [hoveredTeamMember, setHoveredTeamMember] = useState<string | null>(null);

  const teamMembers = [
    {
      name: "Md Arafat Ullah",
      role: "CEO & Founder",
      bio: "Visionary leader with 10+ years of experience in laptop repair and retail. Committed to delivering excellence.",
      specialization: "Business Strategy & Customer Relations",
      expertise: ["Leadership", "Business Development", "Customer Service"],
    },
    {
      name: "MD Arman",
      role: "Service Manager",
      bio: "Expert technician overseeing all service operations. Ensures quality and customer satisfaction.",
      specialization: "Service Operations & Quality Control",
      expertise: ["Operations Management", "Quality Assurance", "Team Coordination"],
    },
    {
      name: "Shakib Hossain",
      role: "Senior Technician",
      bio: "Certified technician with expertise in motherboard repair and data recovery.",
      specialization: "Hardware Repair & Data Recovery",
      expertise: ["Motherboard Repair", "Data Recovery", "Component Replacement"],
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1">
        {/* Hero */}
        <section className="py-12 bg-gradient-to-r from-primary/10 to-accent/10">
          <div className="container mx-auto px-4">
            <h1 className="text-4xl font-bold text-primary mb-4">
              About Zero Technology
            </h1>
            <p className="text-lg text-foreground/70">
              Your trusted partner for laptop repair and genuine accessories.
            </p>
          </div>
        </section>

        {/* Company Story */}
        <section className="py-20">
          <div className="container mx-auto px-4 max-w-3xl">
            <h2 className="text-3xl font-bold text-primary mb-6">Our Story</h2>
            <p className="text-foreground/80 mb-4 leading-relaxed">
              Zero Technology was founded with a simple mission: to provide
              professional, trustworthy laptop repair services to the people of
              Feni, Bangladesh. We believe that every laptop deserves expert
              care, and every customer deserves transparency and reliability.
            </p>
            <p className="text-foreground/80 mb-4 leading-relaxed">
              Starting from a small workshop, we've grown into a trusted service
              center known for our commitment to quality, genuine parts, and
              customer satisfaction. Our team of certified technicians brings
              years of experience to every repair.
            </p>
            <p className="text-foreground/80 leading-relaxed">
              Today, Zero Technology stands as a symbol of excellence in laptop
              service, combining technical expertise with genuine care for our
              customers' devices and data.
            </p>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="py-20 bg-muted">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12 text-primary">
              Why Choose Zero Technology?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  title: "Certified Technicians",
                  description:
                    "Our team consists of certified professionals with years of hands-on experience.",
                },
                {
                  title: "Genuine Parts Only",
                  description:
                    "We use only authentic, original parts for all repairs and upgrades.",
                },
                {
                  title: "Data Safety Guaranteed",
                  description:
                    "Your data is our priority. We follow strict security protocols.",
                },
                {
                  title: "Fast Service",
                  description:
                    "Most repairs completed within 24 hours. Express service available.",
                },
                {
                  title: "Warranty Coverage",
                  description:
                    "All repairs backed by comprehensive warranty for your peace of mind.",
                },
                {
                  title: "Transparent Pricing",
                  description:
                    "No hidden charges. Clear, upfront pricing for all services.",
                },
              ].map((item) => (
                <Card key={item.title} className="p-6">
                  <h3 className="text-lg font-bold text-primary mb-3">
                    {item.title}
                  </h3>
                  <p className="text-foreground/70">{item.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Team Section with Enhanced Animations */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12 text-primary">
              Meet Our Expert Team
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {teamMembers.map((member) => (
                <div
                  key={member.name}
                  onMouseEnter={() => setHoveredTeamMember(member.name)}
                  onMouseLeave={() => setHoveredTeamMember(null)}
                  className="group cursor-pointer"
                >
                  <Card className="overflow-hidden h-full transition-all duration-300 transform hover:scale-105 hover:shadow-2xl">
                    {/* Team portrait treatment is CSS-only so the team section remains complete without hosted media. */}
                    <div className="relative h-64 bg-muted flex items-center justify-center overflow-hidden">
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_35%_25%,rgba(249,115,22,0.45),transparent_32%),linear-gradient(145deg,#dbeafe,#1d4ed8)] transition-transform duration-500 group-hover:scale-110" />
                      <div className="relative flex flex-col items-center text-white">
                        <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-white/80 bg-white/20 shadow-xl backdrop-blur-sm">
                          <UserRound className="h-12 w-12" strokeWidth={1.3} aria-hidden="true" />
                        </div>
                        <span className="mt-3 text-sm font-black uppercase tracking-[0.22em]">{member.name.split(" ").map((part) => part[0]).join("")}</span>
                      </div>
                      {/* Overlay on hover */}
                      <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
                        <div className="text-white text-center">
                          <p className="font-bold text-sm">
                            {member.specialization}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Team Member Info */}
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-primary mb-1 transition-colors duration-300 group-hover:text-accent">
                        {member.name}
                      </h3>
                      <p className="text-accent font-semibold mb-3 text-sm">
                        {member.role}
                      </p>
                      <p className="text-foreground/70 text-sm mb-4">
                        {member.bio}
                      </p>

                      {/* Expertise Tags - Animated on hover */}
                      <div
                        className={`flex flex-wrap gap-2 transition-all duration-300 ${
                          hoveredTeamMember === member.name
                            ? "opacity-100 max-h-20"
                            : "opacity-0 max-h-0 overflow-hidden"
                        }`}
                      >
                        {member.expertise.map((skill) => (
                          <span
                            key={skill}
                            className="inline-block px-3 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full transition-all duration-300 transform hover:bg-primary hover:text-white"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Certifications */}
        <section className="py-20 bg-muted">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12 text-primary">
              Certifications & Partnerships
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              {[
                "ISO Certified",
                "Dell Authorized",
                "HP Partner",
                "Lenovo Service Center",
              ].map((cert) => (
                <Card
                  key={cert}
                  className="p-6 transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:bg-primary/5 cursor-pointer"
                >
                  <p className="font-semibold text-foreground">{cert}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
