import React from 'react';
import { motion } from 'framer-motion';

interface PageTransitionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

/**
 * 🚀 ELITE Page Transition
 * Implements a high-end, subtle scale-up and fade-in (Linear-style UI).
 */
export function PageTransition({ children, className = '', delay = 0 }: PageTransitionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -4, scale: 0.995 }}
      transition={{
        duration: 0.4,
        ease: [0.22, 1, 0.36, 1], // Custom elite spring ease
        delay,
      }}
      className={`w-full h-full ${className}`}
    >
      {children}
    </motion.div>
  );
}
