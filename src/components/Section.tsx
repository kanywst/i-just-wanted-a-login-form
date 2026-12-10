import { m, useScroll, useSpring } from 'framer-motion';
import { createPortal } from 'react-dom';
import type { ReactNode } from 'react';

const defaultContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.1 }
  }
};

interface SectionProps {
  children: ReactNode;
  className?: string;
  /** DOM id, so `/#<id>` and the share pages can land on this section. */
  id?: string;
}

export function Section({ children, className = '', id }: SectionProps) {
  return (
    <m.section
      id={id}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px 0px" }}
      variants={defaultContainer}
      className={`min-h-screen flex flex-col justify-center items-center py-32 px-4 ${className}`}
    >
      {children}
    </m.section>
  );
}

// Progress bar for the overall site. Portaled to <body> so a transform on
// #root (the barrel-roll easter egg) cannot turn `fixed` into scrolling.
export function ProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return createPortal(
    <m.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-1 bg-(--color-terminal) origin-left z-50 mix-blend-difference"
    />,
    document.body,
  );
}
