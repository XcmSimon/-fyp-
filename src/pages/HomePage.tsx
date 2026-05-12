import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import MicroStoryModal from "../components/MicroStoryModal";
import ProofWall from "../components/ProofWall";
import ShinyText from "../components/ShinyText";
import TopNav from "../components/TopNav";
import { ProofCategory, ProofItem, proofItems } from "../data/proofs";

const categoryNames: ProofCategory[] = ["Academic", "Process", "Personal", "Career"];

const experiencePanels = [
  {
    step: "01",
    title: "Micro Proof Wall",
    text: "The Micro Proof Wall brings together 40 micro-proofs collected from official UNSW stories and public-facing material. Each tile represents a small but concrete piece of evidence, organised across Career, Academic, Process and Personal fields. Visitors can open every tile to read the detail behind the claim.",
    meta: "40 clickable records",
  },
  {
    step: "02",
    title: "ID Portal",
    text: "The ID Portal turns the campaign into an interactive challenge. Visitors enter a student-style portal, follow the tasks step by step, solve the puzzles, and unlock the reward experience. Registration feels simple, but the proof is earned through the assignments inside.",
    meta: "4 step-by-step assignments",
  },
];

const experienceCategoryChips: ProofCategory[] = ["Career", "Academic", "Process", "Personal"];

export default function HomePage() {
  const [searchParams] = useSearchParams();
  const [selectedProof, setSelectedProof] = useState<ProofItem | null>(null);
  const category = searchParams.get("category");
  const activeCategory = categoryNames.includes(category as ProofCategory) ? (category as ProofCategory) : null;
  const visibleCount = useMemo(
    () => (activeCategory ? proofItems.filter((item) => item.category === activeCategory).length : proofItems.length),
    [activeCategory],
  );

  return (
    <motion.main
      className="relative min-h-screen bg-[#050504]/45 text-unsw-paper"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28 }}
    >
      <TopNav activeCategory={activeCategory ?? "Micro Proof Wall"} />
      <section className="relative isolate min-h-screen overflow-hidden pt-20">
        <ProofWall activeCategory={activeCategory} onSelectProof={setSelectedProof} />
        <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_51%_43%,transparent_0%,rgba(0,0,0,0.02)_40%,rgba(0,0,0,0.62)_94%)]" />

        <div className="pointer-events-none relative z-20 mx-auto flex min-h-[calc(100vh-5rem)] max-w-[1880px] flex-col justify-between px-5 pb-10 pt-10 sm:px-8 lg:px-12">
          <div className="mt-3 flex max-w-2xl items-center gap-3 text-[11px] font-black uppercase tracking-[0.14em] text-white/40">
            <span className="h-px w-14 bg-unsw-red" />
            <span>{activeCategory ? `${activeCategory} evidence field` : "Live evidence field"}</span>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
            className="mb-4 max-w-[920px]"
          >
            <p className="mb-3 text-xs font-black uppercase tracking-[0.14em] text-unsw-red sm:text-sm">
              See the big, see the micro
            </p>
            <h1 className="max-w-[980px] text-balance text-[clamp(2.6rem,6.2vw,6.6rem)] font-black leading-[0.94] tracking-normal text-white hero-unsw-shadow">
              UNSW is not only seen in rankings. It is proven in the smallest details.
            </h1>
            <p className="mt-8 max-w-2xl text-xl font-semibold leading-relaxed text-white/60 sm:text-2xl">
              See the reputation. Zoom into the proof.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.55 }}
            className="flex max-w-[760px] items-center gap-4 text-xs font-bold uppercase tracking-[0.12em] text-white/40"
          >
            <span className="h-px flex-1 bg-gradient-to-r from-unsw-red/70 to-transparent" />
            <span>
              {activeCategory ? `${visibleCount} ${activeCategory.toLowerCase()} records highlighted` : `${visibleCount} proof records`}
            </span>
          </motion.div>
        </div>
      </section>

      <section className="relative overflow-hidden border-t border-white/10 bg-[#090807]/62 px-5 py-24 sm:px-8 lg:px-12">
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(255,255,255,0.15)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:36px_36px]" />
        <div className="pointer-events-none absolute right-0 top-0 h-72 w-[44vw] bg-[radial-gradient(circle_at_top_right,rgba(239,51,40,0.18),transparent_64%)]" />

        <div className="relative mx-auto grid max-w-[1400px] gap-14 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-120px" }}
            transition={{ type: "spring", stiffness: 96, damping: 22 }}
            className="lg:sticky lg:top-28"
          >
            <p className="text-xs font-black uppercase tracking-[0.22em] text-unsw-red">Campaign Experience</p>
            <h2 className="mt-5 max-w-[12ch] text-[clamp(3.4rem,7.2vw,7.8rem)] font-black leading-[0.88] tracking-normal text-white">
              <ShinyText
                text="From Big Reputation to Small Proofs"
                speed={1.8}
                delay={0}
                color="#dbeafe"
                shineColor="#fff6f2"
                spread={112}
              />
            </h2>
            <div className="mt-9 grid max-w-md grid-cols-2 border-y border-white/10 text-sm font-black uppercase tracking-[0.12em] text-white/[0.48]">
              <div className="border-r border-white/10 py-4 pr-4">
                <span className="block text-3xl text-white">40</span>
                Proof Records
              </div>
              <div className="py-4 pl-4">
                <span className="block text-3xl text-white">4</span>
                Evidence Fields
              </div>
            </div>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-120px" }}
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.08 } },
            }}
            className="grid gap-5"
          >
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 18 },
                visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100, damping: 22 } },
              }}
              className="relative overflow-hidden rounded-lg border border-white/10 bg-[#050504]/70 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] sm:p-8"
            >
              <div className="pointer-events-none absolute right-0 top-0 h-40 w-40 bg-[radial-gradient(circle_at_top_right,rgba(239,51,40,0.18),transparent_68%)]" />
              <p className="relative text-[11px] font-black uppercase tracking-[0.18em] text-unsw-red">What This Site Does</p>
              <p className="relative mt-5 max-w-[72ch] text-xl font-black leading-snug text-white/[0.84] sm:text-2xl">
                This website turns UNSW's reputation into an evidence-based experience.
              </p>
              <p className="relative mt-4 max-w-[76ch] text-base font-semibold leading-relaxed text-white/[0.72] sm:text-lg">
                Instead of asking visitors to believe a big claim, it lets them inspect small, specific traces of learning,
                support, process and career preparation.
              </p>
            </motion.div>

            <div className="grid gap-4 xl:grid-cols-2">
              {experiencePanels.map((item) => (
                <motion.article
                  key={item.step}
                  variants={{
                    hidden: { opacity: 0, y: 18 },
                    visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100, damping: 22 } },
                  }}
                  className="group flex min-h-[300px] flex-col rounded-lg border border-white/10 bg-[#050504]/70 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.07)] transition-colors hover:border-unsw-red/45 hover:bg-[#120908]/74"
                >
                  <div className="flex items-start justify-between gap-5 border-b border-white/10 pb-5">
                    <div>
                      <span className="font-mono text-xs font-black text-unsw-red">{item.step}</span>
                      <h3 className="mt-3 text-2xl font-black leading-tight text-white">{item.title}</h3>
                    </div>
                    <span className="max-w-[12rem] text-right text-[11px] font-black uppercase tracking-[0.12em] text-white/[0.48] transition-colors group-hover:text-unsw-red">
                      {item.meta}
                    </span>
                  </div>
                  <p className="mt-5 max-w-[62ch] text-base font-semibold leading-relaxed text-white/[0.72]">{item.text}</p>
                </motion.article>
              ))}
            </div>

            <motion.div
              variants={{
                hidden: { opacity: 0, y: 18 },
                visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100, damping: 22 } },
              }}
              className="grid gap-5 rounded-lg border border-unsw-red/30 bg-unsw-red/10 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] md:grid-cols-[1fr_auto] md:items-center"
            >
              <div>
                <p className="text-base font-black leading-relaxed text-white sm:text-lg">
                  First, inspect the evidence. Then, enter the portal and prove that you can follow the trail.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {experienceCategoryChips.map((chip) => (
                    <span
                      key={chip}
                      className="rounded-md border border-white/10 bg-black/25 px-3 py-2 text-[11px] font-black uppercase tracking-[0.12em] text-white/[0.72]"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>
              <Link
                to="/portal"
                className="inline-flex min-h-12 items-center justify-center rounded-md bg-unsw-red px-5 py-3 text-sm font-black uppercase tracking-[0.1em] text-white transition hover:brightness-110 active:translate-y-px"
              >
                Enter ID Portal
              </Link>
            </motion.div>
          </motion.div>
        </div>

      </section>

      <MicroStoryModal proof={selectedProof} onClose={() => setSelectedProof(null)} />
    </motion.main>
  );
}
