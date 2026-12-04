import { useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";

const HeroBanner = () => {
  const navigate = useNavigate();

  return (
    <section className="relative flex min-h-[460px] items-center overflow-hidden rounded-3xl border border-neutral-800/80 bg-[#0B1324] px-6 py-14 shadow-xl shadow-black/15 sm:px-12 lg:min-h-[540px] lg:px-16 xl:px-20">
      {/* Stadium-to-Crimson Gradient Backdrop */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(112deg, #0B1324 0%, #0E101C 45%, #340C18 76%, #8B1D2C 100%)",
        }}
      />

      {/* Ambient Lighting & Diagonal Pitch Texture */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-sky-400/10 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-10 h-96 w-96 rounded-full bg-[#C81E3A]/30 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-25"
        style={{
          backgroundImage:
            "repeating-linear-gradient(125deg, rgba(0,0,0,0.4) 0px, rgba(0,0,0,0.4) 16px, transparent 16px, transparent 36px)",
        }}
      />

      {/* Hero Content */}

      <div className="relative z-10 max-w-2xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#C81E3A]/45 bg-[#C81E3A]/20 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#F4B4BF] backdrop-blur-xs">
          <Sparkles size={13} />
          The Football Collection
        </span>

        <h1 className="mt-6 text-4xl font-black leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl xl:text-7xl">
          Live the Game.
          <span className="mt-1.5 block bg-linear-to-r from-[#F4B4BF] via-[#E5A8B0] to-white bg-clip-text text-transparent">
            Wear the Passion.
          </span>
        </h1>

        <p className="mt-6 max-w-xl text-base leading-relaxed text-neutral-300/90 sm:text-lg">
          Discover official matchday jerseys, precision boots, and training
          gear engineered for those who live and breathe the beautiful game.
        </p>

        {/* Navigation Buttons */}

        <div className="mt-9 flex flex-wrap items-center gap-3.5 sm:gap-4">
          <button
            type="button"
            onClick={() => navigate("/shop")}
            className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl bg-linear-to-r from-[#C81E3A] to-[#8B1D2C] px-7 py-4 text-sm font-bold tracking-wide text-white shadow-lg shadow-[#8B1D2C]/40 transition-all duration-200 hover:from-[#DC2645] hover:to-[#A12335] hover:shadow-xl hover:shadow-[#8B1D2C]/50 active:scale-[0.98]"
          >
            <span>Shop Now</span>
            <ArrowRight size={18} />
          </button>

          <button
            type="button"
            onClick={() => navigate("/categories")}
            className="cursor-pointer rounded-xl border border-white/25 bg-white/8 px-7 py-4 text-sm font-bold tracking-wide text-white backdrop-blur-xs transition-all duration-200 hover:border-white/45 hover:bg-white/16 active:scale-[0.98]"
          >
            Explore Categories
          </button>
        </div>
      </div>
    </section>
  );
};

export default HeroBanner;
