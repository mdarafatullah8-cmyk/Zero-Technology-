import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";

export default function Blog() {
  const posts = [
    {
      title: "5 Ways to Maintain Laptop Battery Health",
      excerpt: "Learn how to extend your laptop battery lifespan with these simple tips.",
      date: "July 20, 2026",
      category: "Maintenance",
    },
    {
      title: "Benefits of SSD Upgrades",
      excerpt: "Discover how upgrading to an SSD can dramatically improve your laptop performance.",
      date: "July 15, 2026",
      category: "Upgrades",
    },
    {
      title: "Common Laptop Issues and Solutions",
      excerpt: "A comprehensive guide to troubleshooting common laptop problems.",
      date: "July 10, 2026",
      category: "Troubleshooting",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1">
        <section className="py-12 bg-gradient-to-r from-primary/10 to-accent/10">
          <div className="container mx-auto px-4">
            <h1 className="text-4xl font-bold text-primary mb-4">
              Zero Technology Blog
            </h1>
            <p className="text-lg text-foreground/70">
              Tips, tricks, and insights for laptop care and maintenance.
            </p>
          </div>
        </section>

        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {posts.map((post) => (
                <Card key={post.title} className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
                  <div className="mb-3">
                    <span className="text-xs font-bold text-accent bg-accent/10 px-3 py-1 rounded-full">
                      {post.category}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-primary mb-3">
                    {post.title}
                  </h3>
                  <p className="text-foreground/70 mb-4">{post.excerpt}</p>
                  <p className="text-sm text-foreground/50">{post.date}</p>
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
