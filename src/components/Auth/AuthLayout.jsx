import { useEffect } from "react";
import { motion, MotionConfig, useAnimate, useReducedMotion } from "framer-motion";
import { cardVariants, rowVariants } from "./authMotion";

// Slow back-and-forth drift for the background glows
const drift = (duration) => ({
  duration,
  repeat: Infinity,
  repeatType: "mirror",
  ease: "easeInOut",
});

/**
 * Shared frame for the login / register pages:
 * brand panel on the left (desktop only) and the form card on the right.
 * Increase `failedAttempts` after a rejected submit to shake the card.
 */
export default function AuthLayout({
  headline,
  description,
  title,
  subtitle,
  cardClassName = "max-w-[450px]",
  failedAttempts = 0,
  children,
}) {
  const [shakeRef, animateShake] = useAnimate();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (failedAttempts === 0 || reduceMotion) return;
    animateShake(
      shakeRef.current,
      { x: [0, -8, 8, -5, 5, 0] },
      { duration: 0.4, ease: "easeInOut" }
    );
  }, [failedAttempts, reduceMotion, animateShake, shakeRef]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col lg:flex-row bg-surface md:bg-surface-muted text-ink transition-colors">
        <div className="hidden lg:flex lg:w-1/2 flex-col justify-center px-12 xl:px-24 relative overflow-hidden">
          <motion.div
            animate={{ x: [0, -50], y: [0, 60], scale: [1, 1.2] }}
            transition={drift(12)}
            className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-primary-soft rounded-full blur-3xl opacity-60"
            aria-hidden="true"
          />
          <motion.div
            animate={{ x: [0, 70], y: [0, -50], scale: [1, 1.15] }}
            transition={drift(16)}
            className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-primary-soft rounded-full blur-3xl opacity-40"
            aria-hidden="true"
          />

          <div className="relative z-10">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="flex items-center gap-5 mb-10">
              <div className="w-[72px] h-[72px] bg-surface rounded-3xl flex items-center justify-center border border-line shadow-sm">
                <i
                  className="fa-regular fa-comment-dots text-primary-ink text-4xl"
                  aria-hidden="true"
                />
              </div>
              <span className="text-5xl font-black text-primary-ink tracking-tight">Socialix</span>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-5xl xl:text-6xl font-black text-ink leading-tight mb-8">
              {headline}
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="text-xl text-ink-muted leading-relaxed max-w-xl">
              {description}
            </motion.p>
          </div>
        </div>

        <main className="flex-1 flex flex-col justify-center items-center py-10 px-4">
          <div ref={shakeRef} className={`w-full ${cardClassName} m-auto`}>
            <motion.div
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              className="p-6 md:p-10 bg-surface shadow-sm rounded-2xl border border-line">
              <motion.div variants={rowVariants} className="mb-8 text-left">
                <h1 className="text-3xl font-black text-ink tracking-tight leading-tight">
                  {title}
                </h1>
                {subtitle && <p className="text-ink-muted mt-2 font-medium">{subtitle}</p>}
              </motion.div>
              {children}
            </motion.div>
          </div>
        </main>
      </div>
    </MotionConfig>
  );
}
