import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";

export default function TermsConditions() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1">
        <section className="py-12 bg-gradient-to-r from-primary/10 to-accent/10">
          <div className="container mx-auto px-4">
            <h1 className="text-4xl font-bold text-primary mb-4">
              Terms & Conditions
            </h1>
          </div>
        </section>

        <section className="py-20">
          <div className="container mx-auto px-4 max-w-3xl">
            <Card className="p-8">
              <div className="space-y-6 text-foreground/80">
                <div>
                  <h2 className="text-2xl font-bold text-primary mb-3">
                    Service Agreement
                  </h2>
                  <p>
                    By using Zero Technology services, you agree to these terms and
                    conditions. Our services include laptop repair, accessory
                    sales, and upgrade services.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-primary mb-3">
                    Repair Services
                  </h2>
                  <p>
                    Customers must provide accurate information about their
                    devices. Zero Technology is not responsible for data loss,
                    though we take all necessary precautions. A data loss
                    disclaimer must be signed before service commencement.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-primary mb-3">
                    Pricing & Payment
                  </h2>
                  <p>
                    Prices are subject to change. Payment must be made before
                    device pickup. We accept bKash, Nagad, Rocket, Bank
                    Transfer, Card, and Cash on Delivery.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-primary mb-3">
                    Warranty
                  </h2>
                  <p>
                    All repairs come with a warranty period as specified in the
                    digital warranty card. Warranty does not cover accidental
                    damage or misuse.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-primary mb-3">
                    Liability
                  </h2>
                  <p>
                    Zero Technology is not liable for any indirect or consequential
                    damages. Our liability is limited to the cost of the
                    service provided.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-primary mb-3">
                    Dispute Resolution
                  </h2>
                  <p>
                    Any disputes shall be resolved through mutual agreement or
                    legal proceedings as per Bangladesh law.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-primary mb-3">
                    Changes to Terms
                  </h2>
                  <p>
                    Zero Technology reserves the right to modify these terms at any
                    time. Continued use of services implies acceptance of
                    updated terms.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
