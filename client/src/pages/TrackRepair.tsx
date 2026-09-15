import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle, Clock } from "lucide-react";

export default function TrackRepair() {
  const [ticketId, setTicketId] = useState("");
  const [phone, setPhone] = useState("");
  const [showStatus, setShowStatus] = useState(false);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (ticketId && phone) {
      setShowStatus(true);
    }
  };

  const statuses = [
    { label: "Received", completed: true },
    { label: "Diagnosing", completed: true },
    { label: "In Repair", completed: true },
    { label: "Testing", completed: false },
    { label: "Ready for Pickup", completed: false },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1">
        {/* Hero */}
        <section className="py-12 bg-gradient-to-r from-primary/10 to-accent/10">
          <div className="container mx-auto px-4">
            <h1 className="text-4xl font-bold text-primary mb-4">
              Track Your Repair
            </h1>
            <p className="text-lg text-foreground/70">
              Enter your ticket ID and phone number to check your repair status.
            </p>
          </div>
        </section>

        {/* Tracking Form */}
        <section className="py-20">
          <div className="container mx-auto px-4 max-w-2xl">
            <Card className="p-8 mb-8">
              <form onSubmit={handleTrack} className="space-y-6">
                <div>
                  <Label htmlFor="ticketId">Ticket ID *</Label>
                  <Input
                    id="ticketId"
                    placeholder="e.g., #TS1234ABCD"
                    value={ticketId}
                    onChange={(e) => setTicketId(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    placeholder="+880XXXXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-accent hover:bg-accent/90 text-accent-foreground py-6 text-lg"
                >
                  Track Repair
                </Button>
              </form>
            </Card>

            {/* Status Display */}
            {showStatus && (
              <Card className="p-8">
                <h2 className="text-2xl font-bold text-primary mb-6">
                  Repair Status
                </h2>

                {/* Status Timeline */}
                <div className="mb-8">
                  {statuses.map((status, index) => (
                    <div key={status.label} className="flex items-start mb-6">
                      <div className="flex flex-col items-center mr-6">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            status.completed
                              ? "bg-green-500 text-white"
                              : "bg-gray-300 text-gray-600"
                          }`}
                        >
                          {status.completed ? (
                            <CheckCircle size={20} />
                          ) : (
                            <Clock size={20} />
                          )}
                        </div>
                        {index < statuses.length - 1 && (
                          <div
                            className={`w-1 h-12 ${
                              status.completed ? "bg-green-500" : "bg-gray-300"
                            }`}
                          />
                        )}
                      </div>
                      <div className="pt-2">
                        <p
                          className={`font-bold ${
                            status.completed
                              ? "text-green-600"
                              : "text-gray-600"
                          }`}
                        >
                          {status.label}
                        </p>
                        <p className="text-sm text-foreground/70">
                          {status.completed
                            ? "Completed"
                            : "In progress..."}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Repair Details */}
                <div className="border-t border-border pt-6 mt-6">
                  <h3 className="font-bold text-lg text-foreground mb-4">
                    Repair Details
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-foreground/70">Device:</span>
                      <span className="font-semibold">Dell Inspiron 15</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-foreground/70">Issue:</span>
                      <span className="font-semibold">Screen Replacement</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-foreground/70">
                        Estimated Completion:
                      </span>
                      <span className="font-semibold">Today, 5:00 PM</span>
                    </div>
                  </div>
                </div>

                {/* Digital Warranty Card */}
                <div className="mt-8 p-6 bg-primary/10 rounded-lg border-2 border-primary">
                  <h3 className="font-bold text-lg text-primary mb-3">
                    Digital Warranty Card
                  </h3>
                  <p className="text-sm text-foreground/70 mb-4">
                    Your warranty card will be available here once the repair is
                    complete. You can download and print it for your records.
                  </p>
                  <Button
                    disabled
                    className="bg-primary/50 text-white cursor-not-allowed"
                  >
                    Download Warranty Card (Coming Soon)
                  </Button>
                </div>
              </Card>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
