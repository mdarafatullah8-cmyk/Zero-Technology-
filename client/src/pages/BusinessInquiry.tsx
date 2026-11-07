import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export default function BusinessInquiry() {
  const [formData, setFormData] = useState({
    companyName: "",
    contactPerson: "",
    phone: "",
    email: "",
    numDevices: "",
    serviceNeeded: "",
    message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Inquiry submitted! Our team will contact you soon.");
    setFormData({
      companyName: "",
      contactPerson: "",
      phone: "",
      email: "",
      numDevices: "",
      serviceNeeded: "",
      message: "",
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1">
        <section className="py-12 bg-gradient-to-r from-primary/10 to-accent/10">
          <div className="container mx-auto px-4">
            <h1 className="text-4xl font-bold text-primary mb-4">
              Business Inquiry
            </h1>
            <p className="text-lg text-foreground/70">
              Bulk service and Annual Maintenance Contracts for organizations.
            </p>
          </div>
        </section>

        <section className="py-20">
          <div className="container mx-auto px-4 max-w-2xl">
            <Card className="p-8 mb-8">
              <h2 className="text-2xl font-bold text-primary mb-6">
                Corporate Service Inquiry
              </h2>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="companyName">Company Name *</Label>
                    <Input
                      id="companyName"
                      placeholder="Your company name"
                      value={formData.companyName}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          companyName: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="contactPerson">Contact Person *</Label>
                    <Input
                      id="contactPerson"
                      placeholder="Your name"
                      value={formData.contactPerson}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          contactPerson: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  <div>
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="your@company.com"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="numDevices">Number of Devices *</Label>
                  <Input
                    id="numDevices"
                    type="number"
                    placeholder="e.g., 50"
                    value={formData.numDevices}
                    onChange={(e) =>
                      setFormData({ ...formData, numDevices: e.target.value })
                    }
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="serviceNeeded">Service Needed *</Label>
                  <select
                    id="serviceNeeded"
                    value={formData.serviceNeeded}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        serviceNeeded: e.target.value,
                      })
                    }
                    required
                    className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                  >
                    <option value="">Select service type</option>
                    <option value="amc">Annual Maintenance Contract (AMC)</option>
                    <option value="bulk-repair">Bulk Repair Service</option>
                    <option value="upgrade">Bulk Upgrade Service</option>
                    <option value="mixed">Mixed Services</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="message">Additional Details</Label>
                  <Textarea
                    id="message"
                    placeholder="Tell us more about your requirements..."
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    rows={5}
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-accent hover:bg-accent/90 text-accent-foreground py-6 text-lg"
                >
                  Submit Inquiry
                </Button>
              </form>
            </Card>

            <Card className="p-6 bg-primary/10 border-primary">
              <h3 className="font-bold text-primary mb-3">
                Why Choose Zero Technology for Your Organization?
              </h3>
              <ul className="space-y-2 text-foreground/70">
                <li>✓ Customized service packages for your needs</li>
                <li>✓ Dedicated account manager</li>
                <li>✓ Priority service and support</li>
                <li>✓ Flexible payment terms</li>
                <li>✓ Comprehensive warranty coverage</li>
              </ul>
            </Card>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
