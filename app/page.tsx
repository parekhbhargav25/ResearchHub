import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Brain,
  FileSearch,
  GitCompareArrows,
  MessageSquareText,
  NotebookPen,
  Sparkles,
  Upload,
} from "lucide-react";

const features = [
  {
    icon: MessageSquareText,
    title: "Chat with your papers",
    description:
      "Ask questions about research papers and get answers grounded in their content.",
  },
  {
    icon: Brain,
    title: "Understand complex ideas",
    description:
      "Turn dense academic writing into clear explanations and useful summaries.",
  },
  {
    icon: GitCompareArrows,
    title: "Compare research papers",
    description:
      "Explore similarities, differences, and connections across multiple papers.",
  },
  {
    icon: NotebookPen,
    title: "Keep your research organized",
    description: "Save important insights, notes, and ideas in one place.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#FAF9F6] text-[#252923]">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-[#EAE9E2] bg-[#FAF9F6]/90 backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-10">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#75896B] text-white">
              <BookOpen size={20} />
            </div>
            <span className="text-xl font-semibold tracking-tight">
              ResearchHub
            </span>
          </Link>

          <nav className="hidden items-center gap-9 text-sm text-[#4F554A] md:flex">
            <a href="#features" className="transition hover:text-[#75896B]">
              Features
            </a>
            <a href="#how-it-works" className="transition hover:text-[#75896B]">
              How it works
            </a>
            <a href="#about" className="transition hover:text-[#75896B]">
              About
            </a>
          </nav>

          <div className="flex items-center gap-5">
            <Link
              href="/login"
              className="hidden text-sm font-medium text-[#555B51] transition hover:text-[#75896B] sm:block"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="rounded-full bg-[#75896B] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#64795B]"
            >
              Get started <span className="ml-1">→</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden px-6 pb-24 pt-24 lg:px-10 lg:pb-32 lg:pt-32">
        <div className="absolute -right-32 -top-20 h-96 w-96 rounded-full bg-[#E9EDDF] opacity-60 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">
          <div>
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#DDE3D4] bg-[#F1F3EB] px-4 py-2 text-sm text-[#64795B]">
              <Sparkles size={15} />A smarter way to explore research
            </div>

            <h1 className="max-w-2xl text-5xl font-semibold leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl">
              Research more.
              <br />
              <span className="text-[#75896B]">Understand better.</span>
            </h1>

            <p className="mt-7 max-w-lg text-lg leading-8 text-[#555B51]">
              Reading research papers shouldn't feel overwhelming. ResearchHub
              helps you understand complex ideas, explore discoveries, and
              connect insights with AI.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-full bg-[#75896B] px-7 py-4 text-sm font-medium text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#64795B]"
              >
                Start exploring <ArrowRight size={17} />
              </Link>
              <a
                href="#features"
                className="rounded-full border border-[#DEDED5] px-7 py-4 text-sm font-medium text-[#555B51] transition hover:bg-white"
              >
                Explore features
              </a>
            </div>

            <p className="mt-6 text-sm text-[#686D63]">
              Your research workspace, all in one place.
            </p>
          </div>

          {/* Product preview */}
          <div className="relative">
            <div className="absolute -inset-5 rounded-[2rem] bg-[#E8EBDD] opacity-70 blur-2xl" />
            <div className="relative overflow-hidden rounded-2xl border border-[#E6E5DD] bg-white shadow-2xl shadow-[#454D35]/10">
              <div className="flex items-center justify-between border-b border-[#EEEEEA] px-5 py-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#75896B] text-white">
                    <BookOpen size={15} />
                  </div>
                  <span className="text-sm font-semibold">ResearchHub</span>
                </div>
                <span className="rounded-full bg-[#F0F3EB] px-3 py-1 text-xs text-[#75896B]">
                  Workspace
                </span>
              </div>

              <div className="grid min-h-[340px] grid-cols-[105px_1fr] sm:grid-cols-[145px_1fr]">
                <aside className="border-r border-[#EEEEEA] bg-[#FCFCFA] p-3">
                  <p className="mb-4 text-[10px] font-semibold uppercase tracking-wider text-[#686D63]">
                    Workspace
                  </p>
                  {[
                    ["Chat", MessageSquareText],
                    ["My Papers", BookOpen],
                    ["Compare", GitCompareArrows],
                    ["Notes", NotebookPen],
                  ].map(([label, Icon]) => {
                    const ItemIcon = Icon as typeof BookOpen;
                    return (
                      <div
                        key={label as string}
                        className={`mb-2 flex items-center gap-2 rounded-lg px-2 py-2 text-[11px] ${
                          label === "Chat"
                            ? "bg-[#EDF1E7] font-medium text-[#64795B]"
                            : "text-[#5F645B]"
                        }`}
                      >
                        <ItemIcon size={13} />
                        {label as string}
                      </div>
                    );
                  })}
                </aside>

                <div className="p-5 sm:p-7">
                  <div className="mb-6">
                    <p className="text-xs text-[#686D63]">PAPER ASSISTANT</p>
                    <h3 className="mt-2 text-lg font-semibold">
                      Let's explore this paper.
                    </h3>
                    <p className="mt-2 text-xs leading-5 text-[#5F645B]">
                      Ask questions, understand findings, and discover important
                      insights.
                    </p>
                  </div>

                  <div className="ml-auto max-w-[85%] rounded-xl bg-[#F1F3EB] p-3 text-xs leading-5 text-[#515C48]">
                    What are the main findings of this research?
                  </div>

                  <div className="mt-5 flex gap-3">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#75896B] text-white">
                      <Sparkles size={14} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold">ResearchHub AI</p>
                      <p className="mt-2 text-xs leading-6 text-[#74776E]">
                        The paper highlights three key findings:
                      </p>
                      <div className="mt-3 space-y-2">
                        {[1, 2, 3].map((item) => (
                          <div
                            key={item}
                            className="flex items-center gap-2 text-xs text-[#4F554A]"
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-[#8DA17E]" />
                            <div className="h-2 w-full rounded-full bg-[#F0F0EB]" />
                          </div>
                        ))}
                      </div>
                      <span className="mt-4 inline-block rounded-md bg-[#F1F3EB] px-2 py-1 text-[10px] text-[#75896B]">
                        Source · Page 4
                      </span>
                    </div>
                  </div>

                  <div className="mt-7 rounded-lg border border-[#EAEAE4] px-3 py-3 text-[11px] text-[#777C72]">
                    Ask anything about this paper...
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-6 -left-6 hidden rounded-xl border border-[#E9E8E0] bg-white p-4 shadow-lg sm:block">
              <div className="flex items-center gap-2 text-xs font-medium text-[#64795B]">
                <Sparkles size={14} /> AI-powered insights
              </div>
              <p className="mt-1 text-xs text-[#686D63]">
                From papers to understanding
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="border-y border-[#ECEBE4] bg-white px-6 py-24 lg:px-10"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-medium uppercase tracking-widest text-[#75896B]">
              Everything you need
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              Make research feel simpler.
            </h2>
            <p className="mt-4 leading-7 text-[#5F645B]">
              Spend less time getting lost in papers and more time discovering
              what matters.
            </p>
          </div>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-[#ECEBE4] bg-[#FAF9F6] p-7 transition hover:-translate-y-1 hover:border-[#D8DFCE] hover:shadow-lg hover:shadow-[#454D35]/5"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EAF0E4] text-[#75896B]">
                    <Icon size={22} />
                  </div>
                  <h3 className="mt-6 font-semibold">{feature.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[#5F645B]">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="px-6 py-24 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="text-sm font-medium uppercase tracking-widest text-[#75896B]">
              Simple by design
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              From paper to understanding.
            </h2>
          </div>

          <div className="mt-16 grid gap-12 md:grid-cols-3">
            {[
              {
                number: "01",
                icon: Upload,
                title: "Upload your papers",
                description:
                  "Bring your research PDFs into one organized workspace.",
              },
              {
                number: "02",
                icon: FileSearch,
                title: "Explore with AI",
                description:
                  "Ask questions, find key information, and understand the details.",
              },
              {
                number: "03",
                icon: Brain,
                title: "Connect your ideas",
                description:
                  "Compare findings, collect notes, and build on what you learn.",
              },
            ].map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.number} className="text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF0E4] text-[#75896B]">
                    <Icon size={27} />
                  </div>
                  <p className="mt-6 text-xs font-semibold tracking-widest text-[#9BA08F]">
                    STEP {step.number}
                  </p>
                  <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
                  <p className="mx-auto mt-3 max-w-xs text-sm leading-6 text-[#5F645B]">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="about" className="px-6 pb-24 lg:px-10">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-[#75896B] px-8 py-16 text-center text-white sm:px-16">
          <Sparkles className="mx-auto mb-5" size={27} />
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Your next discovery starts here.
          </h2>
          <p className="mx-auto mt-5 max-w-xl leading-7 text-white/75">
            Bring your research together and make every paper easier to
            understand.
          </p>
          <Link
            href="/signup"
            className="mt-9 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-[#64795B] transition hover:bg-[#F1F3EB]"
          >
            Get started for free <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#EAE9E2] px-6 py-8 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-sm text-[#686D63] sm:flex-row">
          <Link
            href="/"
            className="flex items-center gap-2 font-semibold text-[#454D40]"
          >
            <BookOpen size={18} />
            ResearchHub
          </Link>
          <p>Making research easier to explore and understand.</p>
          <p>© 2026 ResearchHub</p>
        </div>
      </footer>
    </main>
  );
}
