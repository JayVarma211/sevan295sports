import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { Container } from "@/components/ui/container";
import { buttonStyles } from "@/components/ui/button";
import { editorialCricketImage } from "@/lib/tournament-images";

export function CommunityCta() {
  return (
    <section className="relative overflow-hidden bg-[#061533] py-16 text-white lg:py-20">
      <img
        src={editorialCricketImage(2)}
        alt=""
        aria-hidden
        loading="lazy"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.14] mix-blend-luminosity"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,#04122e_0%,rgba(6,21,51,0.92)_55%,rgba(10,36,80,0.86)_100%)]"
      />
      <div className="pointer-events-none absolute inset-0 hero-grid opacity-45" aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/10" aria-hidden />

      <Container className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-flame-300">
            <span className="h-1.5 w-1.5 rounded-full bg-flame-400" />
            Join the community
          </p>
          <h2 className="mt-3 font-display text-[32px] font-extrabold leading-[1.06] tracking-[-0.025em] [word-spacing:0.02em] sm:text-[42px]">
            Be a Part of the Cricket Community
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-7 text-slate-300">
            Register now and be a part of our growing cricket family.
          </p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.98 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="shrink-0"
        >
          <Link
            to="/register"
            className={buttonStyles({
              size: "lg",
              className: "group w-full justify-center sm:w-auto",
            })}
          >
            Join Now
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </Link>
        </motion.div>
      </Container>
    </section>
  );
}
