import WorkloadForm from "@/components/workload-form"
import Link from "next/link"
import { ArrowRight, ChartNoAxesCombined, ShieldCheck, Zap } from "lucide-react"

export default function Page() {
  return (
    <main className="min-h-screen bg-[#080d19] text-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <Link href="/" className="text-2xl font-bold tracking-tight">
          meter<span className="text-cyan-400">line</span>
        </Link>

        <Link
          href="/#optimizer"
          className="rounded-full border border-slate-700 px-5 py-2 text-sm text-slate-300 transition hover:border-cyan-400 hover:text-white"
        >
          Get started
        </Link>
      </nav>

      <section className="mx-auto grid max-w-7xl items-center gap-14 px-6 pt-20 pb-24 md:grid-cols-2 md:pt-28">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-900 bg-cyan-950/40 px-4 py-2 text-sm text-cyan-300">
            <Zap size={15} />
            Intelligent LLM cost optimization
          </div>

          <h1 className="text-5xl leading-tight font-bold tracking-tight md:text-7xl">
            Stop overpaying for
            <span className="block text-cyan-400">AI intelligence.</span>
          </h1>

          <p className="mt-7 max-w-xl text-lg leading-8 text-slate-400">
            Find the right models, reduce unnecessary token costs, and optimize
            your AI infrastructure without compromising quality.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href="/#optimizer"
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-6 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300"
            >
              Analyze my workload
              <ArrowRight size={18} />
            </Link>

            <a
              href="#how-it-works"
              className="rounded-xl border border-slate-700 px-6 py-3 font-medium text-slate-300 transition hover:bg-slate-900"
            >
              How it works
            </a>
          </div>

          <p className="mt-6 text-sm text-slate-400">
            Free analysis · No signup required
          </p>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-7 shadow-2xl shadow-cyan-950/20">
          <div className="flex items-center justify-between border-b border-slate-800 pb-5">
            <div>
              <p className="text-sm text-slate-400">
                Illustrative optimization
              </p>
              <h2 className="mt-1 text-xl font-semibold">Monthly AI spend</h2>
            </div>
            <ChartNoAxesCombined className="text-cyan-400" size={28} />
          </div>

          <div className="mt-8">
            <p className="text-sm text-slate-400">Current estimated spend</p>
            <p className="mt-2 text-4xl font-bold">$4,800</p>
          </div>

          <div className="my-7 h-px bg-slate-800" />

          <div>
            <p className="text-sm text-slate-400">After optimization</p>
            <p className="mt-2 text-4xl font-bold text-cyan-400">$2,950</p>
          </div>

          <div className="mt-8 rounded-2xl border border-cyan-900 bg-cyan-950/40 p-5">
            <p className="text-sm text-cyan-300">Potential monthly savings</p>
            <p className="mt-2 text-3xl font-bold text-cyan-400">$1,850</p>
            <p className="mt-2 text-xs text-slate-400">
              Illustrative figures, not actual pricing or a guaranteed result.
            </p>
          </div>
        </div>
      </section>

      <section
        id="how-it-works"
        className="border-t border-slate-800 bg-slate-900/30 px-6 py-20"
      >
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold tracking-widest text-cyan-400 uppercase">
              Why Meterline
            </p>
            <h2 className="mt-4 text-3xl font-bold md:text-4xl">
              Smarter AI spending starts here.
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <Feature
              icon={<ChartNoAxesCombined size={25} />}
              title="Understand your spend"
              description="Break down your workload and understand where your LLM budget goes."
            />
            <Feature
              icon={<Zap size={25} />}
              title="Find optimization opportunities"
              description="Compare model choices, caching, batching, and routing strategies."
            />
            <Feature
              icon={<ShieldCheck size={25} />}
              title="Protect output quality"
              description="Explore cost reductions while respecting your workload's quality requirements."
            />
          </div>
        </div>
      </section>

      <section id="optimizer" className="px-6 py-20">
        <div className="mx-auto max-w-4xl">
          <div className="mb-10 text-center">
            <p className="text-sm font-semibold tracking-widest text-cyan-400 uppercase">
              Workload Analyzer
            </p>

            <h2 className="mt-4 text-3xl font-bold md:text-4xl">
              
            </h2>

            <p className="mt-4 text-slate-400">
              Enter your current LLM usage details to explore optimization
              opportunities.
            </p>
          </div>

          <WorkloadForm />
        </div>
      </section>

      <footer className="border-t border-slate-800 px-6 py-8 text-center text-sm text-slate-400">
        © 2026 Meterline. Built for smarter AI economics.
      </footer>
    </main>
  )
}

function Feature({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-7">
      <div className="mb-5 inline-flex rounded-xl bg-cyan-950 p-3 text-cyan-400">
        {icon}
      </div>
      <h3 className="text-xl font-semibold">{title}</h3>
      <p className="mt-3 leading-7 text-slate-400">{description}</p>
    </div>
  )
}

