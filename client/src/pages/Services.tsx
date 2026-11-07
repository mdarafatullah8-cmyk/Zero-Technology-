import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export default function Services() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    brand: "",
    model: "",
    serialNumber: "",
    issue: "",
    serviceType: "walk-in",
    date: "",
  });

  const services = [
    { title: "Motherboard Repair", icon: "🔌" },
    { title: "Screen/Display Replacement", icon: "🖥️" },
    { title: "Battery Service", icon: "🔋" },
    { title: "Keyboard Replacement", icon: "⌨️" },
    { title: "Cooling Fan Repair", icon: "❄️" },
    { title: "OS Installation", icon: "💾" },
    { title: "Virus/Malware Removal", icon: "🛡️" },
    { title: "Data Recovery", icon: "📁" },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Service booked! Ticket ID: #TS" + Math.random().toString(36).substr(2, 9).toUpperCase());
    setFormData({
      name: "",
      phone: "",
      email: "",
      brand: "",
      model: "",
      serialNumber: "",
      issue: "",
      serviceType: "walk-in",
      date: "",
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1">
        {/* Hero */}
        <section className="py-12 bg-gradient-to-r from-primary/10 to-accent/10">
          <div className="container mx-auto px-4">
            <h1 className="text-4xl font-bold text-primary mb-4">
              Laptop Repair Services
            </h1>
            <p className="text-lg text-foreground/70">
              Professional repair services for all laptop brands and issues.
            </p>
          </div>
        </section>

        {/* Services Grid */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12 text-primary">
              Our Service Categories
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {services.map((service) => (
                <Card
                  key={service.title}
                  className="p-6 text-center hover:shadow-lg transition-shadow"
                >
                  <div className="text-4xl mb-3">{service.icon}</div>
                  <p className="font-semibold text-foreground">{service.title}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Booking Form */}
        <section className="py-20 bg-muted">
          <div className="container mx-auto px-4 max-w-2xl">
            <h2 className="text-3xl font-bold text-center mb-12 text-primary">
              Book Your Service
            </h2>

            <Card className="p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Personal Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input
                      id="phone"
                      placeholder="+880XXXXXXXXX"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      required
                    />
                  </div>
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

                {/* Laptop Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="brand">Laptop Brand *</Label>
                    <Input
                      id="brand"
                      placeholder="e.g., Dell, HP, Lenovo"
                      value={formData.brand}
                      onChange={(e) =>
                        setFormData({ ...formData, brand: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="model">Model *</Label>
                    <Input
                      id="model"
                      placeholder="e.g., Inspiron 15"
                      value={formData.model}
                      onChange={(e) =>
                        setFormData({ ...formData, model: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="serialNumber">Serial Number</Label>
                  <Input
                    id="serialNumber"
                    placeholder="Serial number (optional)"
                    value={formData.serialNumber}
                    onChange={(e) =>
                      setFormData({ ...formData, serialNumber: e.target.value })
                    }
                  />
                </div>

                {/* Issue Description */}
                <div>
                  <Label htmlFor="issue">Describe the Issue *</Label>
                  <Textarea
                    id="issue"
                    placeholder="Describe what's wrong with your laptop..."
                    value={formData.issue}
                    onChange={(e) =>
                      setFormData({ ...formData, issue: e.target.value })
                    }
                    required
                    rows={4}
                  />
                </div>

                {/* Service Type */}
                <div>
                  <Label>Service Type *</Label>
                  <div className="flex gap-4 mt-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="serviceType"
                        value="walk-in"
                        checked={formData.serviceType === "walk-in"}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            serviceType: e.target.value,
                          })
                        }
                      />
                      <span>Walk-in Service</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="serviceType"
                        value="courier"
                        checked={formData.serviceType === "courier"}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            serviceType: e.target.value,
                          })
                        }
                      />
                      <span>Courier Pickup/Drop</span>
                    </label>
                  </div>
                </div>

                {/* Preferred Date */}
                <div>
                  <Label htmlFor="date">Preferred Service Date *</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                    required
                  />
                </div>

                {/* Data Backup Consent */}
                <div className="flex items-start gap-3 p-4 bg-accent/10 rounded-lg">
                  <input
                    type="checkbox"
                    id="consent"
                    required
                    className="mt-1"
                  />
                  <label htmlFor="consent" className="text-sm text-foreground">
                    I understand that Zero Technology will take necessary precautions
                    to protect my data, but I acknowledge that data loss during
                    repair is rare but possible. I consent to proceed with the
                    service.
                  </label>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-accent hover:bg-accent/90 text-accent-foreground py-6 text-lg"
                >
                  Book Service Now
                </Button>
              </form>
            </Card>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
