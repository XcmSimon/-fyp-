import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { categories, ProofCategory } from "../data/proofs";
import UnswWordmark from "./UnswWordmark";

type TopNavProps = {
  activeCategory?: ProofCategory | "Micro Proof Wall";
};

export default function TopNav({ activeCategory }: TopNavProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const categoryFromQuery = searchParams.get("category") as ProofCategory | null;
  const active = activeCategory ?? categoryFromQuery ?? "Micro Proof Wall";

  const handleCategory = (category: ProofCategory | "Micro Proof Wall") => {
    if (category === "Micro Proof Wall") {
      navigate("/");
      return;
    }

    navigate(`/?category=${encodeURIComponent(category)}`);
  };

  return (
    <header className="fixed left-0 right-0 top-0 z-40 border-b border-white/10 bg-black/60 backdrop-blur-xl">
      <div className="mx-auto flex h-20 w-full max-w-[1880px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        <a
          href="https://www.unsw.edu.au/"
          target="_blank"
          rel="noreferrer"
          className="group flex min-w-0 items-center gap-4"
          aria-label="Visit the UNSW official website"
        >
          <UnswWordmark compact className="transition-transform group-hover:scale-[1.03]" />
        </a>

        <div className="flex min-w-0 items-center gap-3">
          <Link
            to="/portal"
            className="inline-flex h-12 shrink-0 items-center gap-3 rounded-md border border-unsw-red/45 bg-unsw-red/10 px-3 text-sm font-black uppercase tracking-[0.08em] text-white/80 transition hover:border-unsw-red hover:bg-unsw-red/20 hover:text-white"
            aria-label="Open UNSW Student ID Portal"
          >
            <Search className="h-5 w-5 text-unsw-red" />
            <span className="hidden sm:inline">ID Portal</span>
          </Link>

          <nav className="flex max-w-full items-center gap-2 overflow-x-auto py-2 sm:gap-3" aria-label="Proof categories">
          {categories.map((category) => {
            const isActive =
              active === category ||
              (location.pathname === "/" && !categoryFromQuery && category === "Micro Proof Wall");

            return (
              <motion.button
                key={category}
                type="button"
                onClick={() => handleCategory(category)}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                className={[
                  "whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition sm:px-5 sm:py-2.5 sm:text-base",
                  isActive
                    ? "border-unsw-red/90 bg-unsw-red/10 text-unsw-paper shadow-[0_0_28px_rgba(239,51,40,0.18)]"
                    : "border-white/10 bg-white/[0.045] text-white/60 hover:border-white/30 hover:bg-white/[0.075] hover:text-white",
                ].join(" ")}
              >
                {category}
              </motion.button>
            );
          })}
          </nav>
        </div>
      </div>
    </header>
  );
}
