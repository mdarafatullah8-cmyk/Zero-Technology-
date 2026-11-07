import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1">
        <section className="py-12 bg-gradient-to-r from-primary/10 to-accent/10">
          <div className="container mx-auto px-4">
            <h1 className="text-4xl font-bold text-primary mb-4">
              Privacy Policy
            </h1>
          </div>
        </section>

        <section className="py-20">
          <div className="container mx-auto px-4 max-w-3xl">
            <Card className="p-8">
              <div className="space-y-6 text-foreground/80">
                <div>
                  <h2 className="text-2xl font-bold text-primary mb-3">
                    Data Collection
                  </h2>
                  <p>
                    Zero Technology collects personal information necessary to
                    provide repair and retail services, including:
                  </p>
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    <li>Name, phone number, and email address</li>
                    <li>Laptop model, brand, and serial number</li>
                    <li>Device specifications and issue descriptions</li>
                    <li>Payment and delivery information</li>
                  </ul>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-primary mb-3">
                    Data Usage
                  </h2>
                  <p>
                    Your data is used exclusively for:
                  </p>
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    <li>Processing repair and service requests</li>
                    <li>Sending service status updates</li>
                    <li>Payment processing</li>
                    <li>Delivery coordination</li>
                    <li>Customer support and communication</li>
                  </ul>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-primary mb-3">
                    Data Storage & Security
                  </h2>
                  <p>
                    We implement industry-standard security measures to protect
                    your data. Information is stored securely and retained only
                    as long as necessary for service provision and legal
                    compliance.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-primary mb-3">
                    Third-Party Sharing
                  </h2>
                  <p>
                    Your data may be shared with:
                  </p>
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    <li>Payment gateways (for transaction processing)</li>
                    <li>Courier services (for delivery)</li>
                    <li>SMS/WhatsApp providers (for notifications)</li>
                  </ul>
                  <p className="mt-2">
                    We do not sell or rent your personal information to third
                    parties.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-primary mb-3">
                    Your Rights
                  </h2>
                  <p>
                    You have the right to access, update, or delete your
                    personal information. Contact us for any data-related
                    requests.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-primary mb-3">
                    Contact Us
                  </h2>
                  <p>
                    For privacy concerns, please contact us at
                    info@zerotechnology.com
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
