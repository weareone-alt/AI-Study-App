import {
  BookOpen,
  Brain,
  FileText,
  ListChecks,
  Sparkles,
  Upload,
} from "lucide-react";
import Link from "next/link";

import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const features = [
  {
    icon: FileText,
    title: "Summaries",
    description: "Get condensed overviews of your study materials",
  },
  {
    icon: Brain,
    title: "Flashcards",
    description: "Auto-generate flashcards for key terms and concepts",
  },
  {
    icon: ListChecks,
    title: "Quizzes",
    description:
      "Test your knowledge with multiple choice, true/false, and more",
  },
  {
    icon: BookOpen,
    title: "Study Guides",
    description: "Structured review materials organized by topic",
  },
  {
    icon: Sparkles,
    title: "AI Explanations",
    description: "Get clear explanations for concepts you find difficult",
  },
  {
    icon: Upload,
    title: "Multiple Formats",
    description: "Upload PDFs, DOCX, PPTX, text files, and images",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-full flex-col">
      <header className="flex h-14 items-center justify-between border-b px-4 lg:px-8">
        <span className="text-sm font-semibold tracking-tight">
          AI Study App
        </span>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/dashboard" className={buttonVariants({ size: "sm" })}>
            Get Started
          </Link>
        </div>
      </header>

      <main id="main-content" className="flex flex-1 flex-col">
        <section className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-16 text-center lg:py-24">
          <div className="flex max-w-2xl flex-col gap-4">
            <h1 className="text-4xl font-bold tracking-tight lg:text-5xl">
              Study smarter with AI
            </h1>
            <p className="text-muted-foreground text-lg lg:text-xl">
              Upload your notes, PDFs, or study materials. AI transforms them
              into summaries, flashcards, quizzes, and study guides — so you can
              focus on learning.
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/dashboard" className={buttonVariants({ size: "lg" })}>
              Get Started
            </Link>
            <Link
              href="#features"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              See Features
            </Link>
          </div>
        </section>

        <section
          id="features"
          className="bg-muted/50 border-t px-4 py-16 lg:px-8 lg:py-24"
        >
          <div className="mx-auto max-w-5xl">
            <div className="mb-10 text-center">
              <h2 className="text-2xl font-semibold tracking-tight lg:text-3xl">
                Everything you need to study effectively
              </h2>
              <p className="text-muted-foreground mt-2 text-base">
                AI-powered tools that adapt to your learning materials
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <Card key={feature.title}>
                  <CardHeader>
                    <div className="bg-primary/10 mb-2 flex size-10 items-center justify-center rounded-lg">
                      <feature.icon className="text-primary size-5" />
                    </div>
                    <CardTitle>{feature.title}</CardTitle>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="flex flex-col items-center gap-4 px-4 py-16 text-center lg:py-24">
          <h2 className="text-2xl font-semibold tracking-tight">
            Ready to get started?
          </h2>
          <p className="text-muted-foreground max-w-md text-base">
            Upload your first study material and let AI do the heavy lifting.
          </p>
          <Link href="/dashboard" className={buttonVariants({ size: "lg" })}>
            Start Studying
          </Link>
        </section>
      </main>

      <footer className="border-t px-4 py-6 text-center lg:px-8">
        <p className="text-muted-foreground text-xs">
          AI Study App — A free study tool for students
        </p>
      </footer>
    </div>
  );
}
