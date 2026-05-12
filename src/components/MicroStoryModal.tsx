import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, BriefcaseBusiness, Target, UserRound, X } from "lucide-react";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { ProofItem } from "../data/proofs";

type MicroStoryModalProps = {
  proof: ProofItem | null;
  onClose: () => void;
};

export default function MicroStoryModal({ proof, onClose }: MicroStoryModalProps) {
  useEffect(() => {
    if (!proof) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, proof]);

  return (
    <AnimatePresence>
      {proof ? (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 px-4 py-6 text-unsw-paper backdrop-blur-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.article
            role="dialog"
            aria-modal="true"
            aria-labelledby="micro-story-title"
            className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-lg border border-white/10 bg-[#0b0907] shadow-[0_32px_100px_rgba(0,0,0,0.62),0_0_0_1px_rgba(239,51,40,0.18)]"
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="absolute inset-0 opacity-[0.11] [background-image:linear-gradient(rgba(255,255,255,0.16)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.14)_1px,transparent_1px)] [background-size:28px_28px]" />
            <div className="relative grid gap-0 lg:grid-cols-[0.78fr_1.22fr]">
              <aside className="border-b border-white/10 bg-unsw-red/10 p-6 sm:p-8 lg:border-b-0 lg:border-r">
                <div className="mb-8 flex items-start justify-between gap-5">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.16em] text-unsw-red">15-second micro story</p>
                    <h2 id="micro-story-title" className="mt-4 text-4xl font-black leading-[0.94] text-white sm:text-5xl">
                      {proof.title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-white/10 bg-black/30 text-white/70 transition hover:border-unsw-red/60 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-unsw-red"
                    aria-label="Close micro story"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="grid gap-3">
                  <span className="w-fit rounded-md border border-unsw-red/50 bg-unsw-red/10 px-3 py-2 text-xs font-black uppercase tracking-[0.12em] text-white">
                    {proof.category} Proof
                  </span>
                  <p className="text-lg font-semibold leading-relaxed text-white/70">{proof.explanation}</p>
                </div>

                <div className="mt-8 grid gap-3 text-sm font-semibold text-white/70">
                  <p className="rounded-md border border-white/10 bg-black/20 p-4">
                    <span className="block text-[11px] font-black uppercase tracking-[0.14em] text-unsw-red">
                      Skill trained
                    </span>
                    <span className="mt-2 block">{proof.skillTrained}</span>
                  </p>
                  <p className="rounded-md border border-white/10 bg-black/20 p-4">
                    <span className="block text-[11px] font-black uppercase tracking-[0.14em] text-unsw-red">
                      Future application
                    </span>
                    <span className="mt-2 block">{proof.futureApplication}</span>
                  </p>
                </div>
              </aside>

              <div className="relative p-6 sm:p-8 lg:p-10">
                <figure className="mb-5 overflow-hidden rounded-lg border border-white/10 bg-black/35 p-3 shadow-[0_18px_70px_rgba(0,0,0,0.38),0_0_0_1px_rgba(239,51,40,0.14)]">
                  <div className="relative flex max-h-[360px] min-h-[180px] items-center justify-center overflow-hidden rounded-md bg-[#050504]">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(239,51,40,0.16),transparent_58%)]" />
                    <img
                      src={proof.imageSrc}
                      alt={`${proof.title} evidence`}
                      className="relative z-10 max-h-[360px] w-full object-contain"
                    />
                  </div>
                  <figcaption className="mt-3 flex items-center justify-between gap-4 text-[10px] font-black uppercase tracking-[0.14em] text-white/40">
                    <span>Evidence image</span>
                    <span>{proof.category} proof</span>
                  </figcaption>
                </figure>

                <div className="grid gap-4">
                  <StoryPanel
                    icon={<BookOpen className="h-5 w-5" />}
                    title="What this comes from"
                    body={proof.story.source}
                  />
                  <StoryPanel
                    icon={<UserRound className="h-5 w-5" />}
                    title="What the student actually did"
                    body={proof.story.studentAction}
                  />
                  <StoryPanel
                    icon={<Target className="h-5 w-5" />}
                    title="What ability was trained"
                    body={proof.story.trainedAbility}
                  />
                  <StoryPanel
                    icon={<BriefcaseBusiness className="h-5 w-5" />}
                    title="How it answers concerns"
                    body={proof.story.concernAnswer}
                    accent
                  />
                </div>

                <div className="mt-8 border-t border-white/10 pt-6">
                  <p className="mb-3 text-xs font-black uppercase tracking-[0.14em] text-white/40">Evidence traces</p>
                  <div className="flex flex-wrap gap-2">
                    {proof.evidenceChips.map((chip) => (
                      <span
                        key={chip}
                        className="rounded-md border border-white/10 bg-white/[0.055] px-3 py-2 text-sm font-bold text-white/70"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.article>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function StoryPanel({
  icon,
  title,
  body,
  accent = false,
}: {
  icon: ReactNode;
  title: string;
  body: string;
  accent?: boolean;
}) {
  return (
    <section
      className={[
        "rounded-lg border p-4 sm:p-5",
        accent ? "border-unsw-red/40 bg-unsw-red/10" : "border-white/10 bg-white/[0.04]",
      ].join(" ")}
    >
      <div className="mb-3 flex items-center gap-3 text-unsw-red">
        {icon}
        <h3 className="text-xs font-black uppercase tracking-[0.14em] text-white/50">{title}</h3>
      </div>
      <p className="text-base font-semibold leading-relaxed text-white/75">{body}</p>
    </section>
  );
}
