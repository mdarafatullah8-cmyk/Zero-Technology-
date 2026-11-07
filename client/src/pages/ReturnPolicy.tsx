import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";

export default function ReturnPolicy() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1">
        <section className="py-12 bg-gradient-to-r from-primary/10 to-accent/10">
          <div className="container mx-auto px-4">
            <h1 className="text-4xl font-bold text-primary mb-4">
              Return & Refund Policy
            </h1>
          </div>
        </section>

        <section className="py-20">
          <div className="container mx-auto px-4 max-w-3xl">
            <Card className="p-8">
              <div className="space-y-6 text-foreground/80">
                <div>
                  <h2 className="text-2xl font-bold text-primary mb-3">
                    Product Returns
                  </h2>
                  <p>
                    Products purchased from Zero Technology can be returned within
                    7 days of purchase if they are unused and in original
                    condition with all packaging.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-primary mb-3">
                    Return Conditions
                  </h2>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Product must be unused and in original packaging</li>
                    <li>All accessories and documentation included</li>
                    <li>No signs of wear or damage</li>
                    <li>Return initiated within 7 days of purchase</li>
                  </ul>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-primary mb-3">
                    Return Process
                  </h2>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>Contact Zero Technology with your order details</li>
                    <li>Obtain return authorization</li>
                    <li>Ship or bring the product to our service center</li>
                    <li>Product will be inspected</li>
                    <li>Refund processed within 5-7 business days</li>
                  </ol>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-primary mb-3">
                    Refund Policy
                  </h2>
                  <p>
                    Full refund will be issued for eligible returns. Refund
                    amount excludes shipping charges and any applicable taxes.
                    Refund will be credited to the original payment method.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-primary mb-3">
                    Non-Returnable Items
                  </h2>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Used or opened products</li>
                    <li>Damaged or defective items</li>
                    <li>Custom or personalized products</li>
                    <li>Clearance or sale items</li>
                  </ul>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-primary mb-3">
                    Repair Service Returns
                  </h2>
                  <p>
                    Repair services cannot be returned. However, if you're
                    unsatisfied with the repair quality, please contact us
                    within 7 days to discuss resolution options covered under
                    our warranty policy.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-primary mb-3">
                    Defective Products
                  </h2>
                  <p>
                    If you receive a defective product, contact us immediately
                    with photos and details. We'll arrange replacement or
                    refund at no cost to you.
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
