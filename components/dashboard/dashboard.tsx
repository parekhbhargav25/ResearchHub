import {
  Search,
  Upload,
  FileText,
  MessageSquare,
  GitCompareArrows,
  ArrowUpRight,
  Clock3,
} from "lucide-react";

const papers = [
  {
    title: "Attention Is All You Need",
    authors: "Ashish Vaswani et al.",
    category: "Deep Learning",
    date: "June 2017",
    color: "bg-blue-100 text-blue-700",
  },
  {
    title: "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks",
    authors: "Patrick Lewis et al.",
    category: "Natural Language Processing",
    date: "May 2020",
    color: "bg-purple-100 text-purple-700",
  },
  {
    title: "Language Models are Few-Shot Learners",
    authors: "Tom B. Brown et al.",
    category: "Large Language Models",
    date: "May 2020",
    color: "bg-green-100 text-green-700",
  },
];

const actions = [
  {
    title: "Chat with a paper",
    description: "Ask questions about your research papers.",
    icon: MessageSquare,
  },
  {
    title: "Compare papers",
    description: "Compare methodologies, findings and results.",
    icon: GitCompareArrows,
  },
  {
    title: "Generate summary",
    description: "Extract the important ideas from a paper.",
    icon: FileText,
  },
];

export default function Dashboard() {
  return (
    <div className="mx-auto max-w-6xl px-8 py-10">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-muted-foreground">
          YOUR RESEARCH WORKSPACE
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">
          Welcome back 👋
        </h1>
        <p className="text-muted-foreground">
          What would you like to research today?
        </p>
      </div>

      <div className="mt-10 rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h2 className="text-lg font-semibold">Find your next research paper</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Search papers or explore your existing research library.
        </p>

        <div className="mt-5 flex items-center gap-3 rounded-xl border border-border px-4 py-3">
          <Search size={20} className="text-muted-foreground" />
          <input
            placeholder="Search by title, author, topic or DOI..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        <button className="mt-4 flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium hover:bg-background">
          <Upload size={17} />
          Upload PDF
        </button>
      </div>

      <section className="mt-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Quick actions</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {actions.map((action) => (
            <button
              key={action.title}
              className="rounded-xl border border-border bg-card p-5 text-left transition hover:border-gray-400 hover:shadow-sm"
            >
              <action.icon size={21} />
              <h3 className="mt-4 font-medium">{action.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {action.description}
              </p>
              <ArrowUpRight size={17} className="mt-4 text-muted-foreground" />
            </button>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recently viewed</h2>
          <button className="text-sm text-muted-foreground hover:text-black">
            View all →
          </button>
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-card">
          {papers.map((paper, index) => (
            <div
              key={paper.title}
              className={`flex items-center gap-4 p-5 ${
                index !== papers.length - 1 ? "border-b" : ""
              }`}
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-muted">
                <FileText size={21} className="text-foreground" />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-medium">{paper.title}</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {paper.authors}
                </p>
              </div>

              <span
                className={`hidden rounded-full px-3 py-1 text-xs md:block ${paper.color}`}
              >
                {paper.category}
              </span>

              <div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
                <Clock3 size={14} />
                {paper.date}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
