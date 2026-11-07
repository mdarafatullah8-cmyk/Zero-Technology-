import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MapPin, Phone, Mail, Clock, MessageCircle } from "lucide-react";
import { toast } from "sonner";

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Message sent! We'll get back to you soon.");
    setFormData({ name: "", email: "", phone: "", message: "" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1">
        {/* Hero */}
        <section className="py-12 bg-gradient-to-r from-primary/10 to-accent/10">
          <div className="container mx-auto px-4">
            <h1 className="text-4xl font-bold text-primary mb-4">
              Contact Us
            </h1>
            <p className="text-lg text-foreground/70">
              Get in touch with our team. We're here to help!
            </p>
          </div>
        </section>

        {/* Contact Info & Form */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {/* Contact Information */}
              <div>
                <h2 className="text-3xl font-bold text-primary mb-8">
                  Get In Touch
                </h2>

                {/* Address */}
                <Card className="p-6 mb-6">
                  <div className="flex gap-4">
                    <MapPin className="w-6 h-6 text-accent flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-bold text-foreground mb-2">
                        Shop Address
                      </h3>
                      <p className="text-foreground/70">
                        Shop No: 70, Somobay Super Market Complex
                        <br />
                        3 SSK Road, Feni
                        <br />
                        Bangladesh
                      </p>
                      <a
                        href="https://maps.app.goo.gl/McELJqVQmNykkfZHA"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-accent hover:text-accent/80 transition-colors text-sm mt-2 inline-block underline"
                      >
                        View on Google Maps
                      </a>
                    </div>
                  </div>
                </Card>

                {/* Phone */}
                <Card className="p-6 mb-6">
                  <div className="flex gap-4">
                    <Phone className="w-6 h-6 text-accent flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-bold text-foreground mb-2">
                        Phone
                      </h3>
                      <p className="text-foreground/70">
                        <a
                          href="tel:+8801898896050"
                          className="hover:text-accent transition-colors"
                        >
                          +880-1898-896050
                        </a>
                      </p>
                    </div>
                  </div>
                </Card>

                {/* WhatsApp */}
                <Card className="p-6 mb-6">
                  <div className="flex gap-4">
                    <MessageCircle className="w-6 h-6 text-accent flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-bold text-foreground mb-2">
                        WhatsApp
                      </h3>
                      <a
                        href="https://wa.me/8801898896050"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-foreground/70 hover:text-accent transition-colors"
                      >
                        +880-1898-896050
                      </a>
                    </div>
                  </div>
                </Card>

                {/* Email */}
                <Card className="p-6 mb-6">
                  <div className="flex gap-4">
                    <Mail className="w-6 h-6 text-accent flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-bold text-foreground mb-2">Email</h3>
                      <a
                        href="mailto:info@zerotechnology.com"
                        className="text-foreground/70 hover:text-accent transition-colors"
                      >
                        info@zerotechnology.com
                      </a>
                    </div>
                  </div>
                </Card>

                {/* Business Hours */}
                <Card className="p-6">
                  <div className="flex gap-4">
                    <Clock className="w-6 h-6 text-accent flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-bold text-foreground mb-2">
                        Business Hours
                      </h3>
                      <p className="text-foreground/70">
                        Monday - Friday: 9:00 AM - 6:00 PM
                        <br />
                        Saturday: 10:00 AM - 4:00 PM
                        <br />
                        Sunday: Closed
                      </p>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Contact Form */}
              <div>
                <h2 className="text-3xl font-bold text-primary mb-8">
                  Send us a Message
                </h2>

                <Card className="p-8">
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                      <Label htmlFor="name">Full Name *</Label>
                      <Input
                        id="name"
                        placeholder="Your name"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="email">Email Address *</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="your@email.com"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        placeholder="+880XXXXXXXXX"
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({ ...formData, phone: e.target.value })
                        }
                      />
                    </div>

                    <div>
                      <Label htmlFor="message">Message *</Label>
                      <Textarea
                        id="message"
                        placeholder="Your message..."
                        value={formData.message}
                        onChange={(e) =>
                          setFormData({ ...formData, message: e.target.value })
                        }
                        required
                        rows={5}
                      />
                    </div>

                    <Button
                      type="submit"
                      className="w-full bg-accent hover:bg-accent/90 text-accent-foreground py-6 text-lg"
                    >
                      Send Message
                    </Button>
                  </form>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* Map Section */}
        <section className="py-20 bg-muted">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-8 text-primary">
              Find Us on the Map
            </h2>
            <div className="w-full h-96 bg-gray-300 rounded-lg flex items-center justify-center">
              <p className="text-foreground/70">
                Google Maps integration coming soon
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
