import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { ChevronDown } from "lucide-react";

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqs = [
    {
      question: "What is the typical repair turnaround time?",
      answer:
        "Most repairs are completed within 24 hours. Express service is available for urgent cases.",
    },
    {
      question: "Do you use genuine parts?",
      answer:
        "Yes, we exclusively use authentic, original parts for all repairs and upgrades.",
    },
    {
      question: "Is my data safe during repair?",
      answer:
        "Your data is completely safe. We follow strict security protocols and backup procedures.",
    },
    {
      question: "What warranty do you provide?",
      answer:
        "All repairs come with a comprehensive warranty. Details are provided with your digital warranty card.",
    },
    {
      question: "Do you offer courier pickup and delivery?",
      answer:
        "Yes, we offer courier pickup and drop services for your convenience.",
    },
    {
      question: "What payment methods do you accept?",
      answer:
        "We accept bKash, Nagad, Rocket, Bank Transfer, Card payments, and Cash on Delivery.",
    },
    {
      question: "Can I track my repair status?",
      answer:
        "Yes, you can track your repair status anytime using your Ticket ID and phone number.",
    },
    {
      question: "Do you repair all laptop brands?",
      answer:
        "Yes, we repair all major laptop brands including Dell, HP, Lenovo, Asus, and more.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1">
        <section className="py-12 bg-gradient-to-r from-primary/10 to-accent/10">
          <div className="container mx-auto px-4">
            <h1 className="text-4xl font-bold text-primary mb-4">
              Frequently Asked Questions
            </h1>
            <p className="text-lg text-foreground/70">
              Find answers to common questions about our services.
            </p>
          </div>
        </section>

        <section className="py-20">
          <div className="container mx-auto px-4 max-w-3xl">
            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <Card
                  key={index}
                  className="p-6 cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() =>
                    setOpenIndex(openIndex === index ? null : index)
                  }
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-foreground text-lg">
                      {faq.question}
                    </h3>
                    <ChevronDown
                      size={20}
                      className={`text-accent transition-transform ${
                        openIndex === index ? "rotate-180" : ""
                      }`}
                    />
                  </div>

                  {openIndex === index && (
                    <p className="text-foreground/70 mt-4">{faq.answer}</p>
                  )}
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
