import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export default function SellLaptop() {
  const [formData, setFormData] = useState({
    brand: "",
    model: "",
    age: "",
    condition: "",
    phone: "",
    email: "",
    message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Trade-in inquiry submitted! We'll contact you soon.");
    setFormData({
      brand: "",
      model: "",
      age: "",
      condition: "",
      phone: "",
      email: "",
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
              Sell Your Old Laptop
            </h1>
            <p className="text-lg text-foreground/70">
              Trade in your old laptop for instant cash or credit.
            </p>
          </div>
        </section>

        <section className="py-20">
          <div className="container mx-auto px-4 max-w-2xl">
            <Card className="p-8 mb-8">
              <h2 className="text-2xl font-bold text-primary mb-6">
                Trade-In Inquiry
              </h2>

              <form onSubmit={handleSubmit} className="space-y-6">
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="age">Age of Laptop *</Label>
                    <select
                      id="age"
                      value={formData.age}
                      onChange={(e) =>
                        setFormData({ ...formData, age: e.target.value })
                      }
                      required
                      className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                    >
                      <option value="">Select age</option>
                      <option value="0-1">Less than 1 year</option>
                      <option value="1-2">1-2 years</option>
                      <option value="2-3">2-3 years</option>
                      <option value="3-5">3-5 years</option>
                      <option value="5+">More than 5 years</option>
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="condition">Condition *</Label>
                    <select
                      id="condition"
                      value={formData.condition}
                      onChange={(e) =>
                        setFormData({ ...formData, condition: e.target.value })
                      }
                      required
                      className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                    >
                      <option value="">Select condition</option>
                      <option value="excellent">Excellent (Like New)</option>
                      <option value="good">Good (Minor Wear)</option>
                      <option value="fair">Fair (Some Damage)</option>
                      <option value="poor">Poor (Heavy Damage)</option>
                    </select>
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
                      placeholder="your@email.com"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="message">
                    Additional Details (Optional)
                  </Label>
                  <Textarea
                    id="message"
                    placeholder="Describe any issues, damage, or special features..."
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    rows={4}
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-accent hover:bg-accent/90 text-accent-foreground py-6 text-lg"
                >
                  Submit Trade-In Inquiry
                </Button>
              </form>
            </Card>

            <Card className="p-6 bg-primary/10 border-primary">
              <h3 className="font-bold text-primary mb-3">
                How Our Trade-In Works
              </h3>
              <ol className="space-y-2 text-foreground/70 list-decimal list-inside">
                <li>Submit your laptop details</li>
                <li>We evaluate your device</li>
                <li>Receive a fair quote</li>
                <li>Get instant cash or credit towards new purchase</li>
              </ol>
            </Card>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
