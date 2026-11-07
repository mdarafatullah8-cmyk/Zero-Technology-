import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";

export default function WarrantyPolicy() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1">
        <section className="py-12 bg-gradient-to-r from-primary/10 to-accent/10">
          <div className="container mx-auto px-4">
            <h1 className="text-4xl font-bold text-primary mb-4">
              Warranty Policy
            </h1>
          </div>
        </section>

        <section className="py-20">
          <div className="container mx-auto px-4 max-w-3xl">
            <Card className="p-8">
              <div className="space-y-6 text-foreground/80">
                <div>
                  <h2 className="text-2xl font-bold text-primary mb-3">
                    Repair Warranty
                  </h2>
                  <p>
                    All repairs performed by Zero Technology come with a
                    comprehensive warranty covering the specific repair work
                    completed. Warranty period is typically 90 days from the
                    date of repair completion.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-primary mb-3">
                    What's Covered
                  </h2>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Defects in repair work</li>
                    <li>Failure of replaced parts</li>
                    <li>Related issues arising from the repair</li>
                  </ul>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-primary mb-3">
                    What's Not Covered
                  </h2>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Accidental damage or misuse</li>
                    <li>Damage from liquid spills</li>
                    <li>Physical damage or drops</li>
                    <li>Unauthorized repairs or modifications</li>
                    <li>Normal wear and tear</li>
                  </ul>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-primary mb-3">
                    Product Warranty
                  </h2>
                  <p>
                    Accessories and upgrade parts sold by Zero Technology come with
                    manufacturer warranty. Warranty period varies by product and
                    is specified at the time of purchase.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-primary mb-3">
                    Warranty Claim Process
                  </h2>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>Contact Zero Technology with your Ticket ID</li>
                    <li>Describe the issue in detail</li>
                    <li>Bring the device to our service center</li>
                    <li>We'll diagnose and repair at no additional cost</li>
                  </ol>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-primary mb-3">
                    Digital Warranty Card
                  </h2>
                  <p>
                    Your digital warranty card is automatically generated after
                    repair completion and can be accessed anytime using your
                    Ticket ID and phone number.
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
