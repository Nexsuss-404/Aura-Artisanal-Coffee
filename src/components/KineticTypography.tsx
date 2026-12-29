import React, { useMemo, useState, useEffect } from 'react';
import { motion, useReducedMotion, Variants } from 'motion/react';

export const KINETIC_EASE_OUT = [0.16, 1, 0.3, 1] as const;

interface KineticHeroHeadlineProps {
  firstLine: string;
  accentWord: string;
  className?: string;
  delay?: number;
}

export const KineticHeroHeadline: React.FC<KineticHeroHeadlineProps> = ({
  firstLine,
  accentWord,
  className = '',
  delay = 0.05,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const firstLineWords = useMemo(() => firstLine.split(' ').filter(Boolean), [firstLine]);

  if (shouldReduceMotion) {
    return (
      <h1 className={className}>
        <span className="leading-[0.95] block">{firstLine}</span>
        <span className="font-normal italic pl-1 sm:pl-3 block mt-1 sm:mt-2">{accentWord}</span>
      </h1>
    );
  }

  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.038,
        delayChildren: delay,
      },
    },
  };

  const lineVariants: Variants = {
    hidden: {
      y: '125%',
      rotateZ: 4.2,
      opacity: 0.001,
    },
    visible: {
      y: '0%',
      rotateZ: 0,
      opacity: 1,
      transition: {
        duration: 1.0,
        ease: KINETIC_EASE_OUT,
      },
    },
  };

  const accentVariants: Variants = {
    hidden: {
      y: '130%',
      rotateZ: -3.2,
      scale: 0.96,
      opacity: 0.001,
    },
    visible: {
      y: '0%',
      rotateZ: 0,
      scale: 1,
      opacity: 1,
      transition: {
        duration: 1.1,
        ease: KINETIC_EASE_OUT,
      },
    },
  };

  return (
    <motion.h1
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={`${className} select-none`}
      style={{ perspective: '1200px' }}
    >
      <span className="block leading-[0.92] sm:leading-[0.95] tracking-[-0.035em]">
        {firstLineWords.map((word, idx) => (
          <span
            key={`hero-w-${idx}`}
            className="inline-block overflow-hidden align-top mr-[0.28em] py-1 -my-1"
          >
            <motion.span
              variants={lineVariants}
              className="inline-block origin-bottom-left will-change-transform"
              style={{ transformOrigin: '0% 100%' }}
            >
              {word}
            </motion.span>
          </span>
        ))}
      </span>

      <span className="block mt-1 sm:mt-2">
        <span className="inline-block overflow-hidden align-top py-1.5 -my-1.5">
          <motion.span
            variants={accentVariants}
            className="inline-block font-normal italic pl-1 sm:pl-3 origin-bottom-left will-change-transform"
            style={{ transformOrigin: '0% 100%' }}
          >
            {accentWord}
          </motion.span>
        </span>
      </span>
    </motion.h1>
  );
};

interface KineticParagraphRevealProps {
  text: string;
  className?: string;
  delay?: number;
}

export const KineticParagraphReveal: React.FC<KineticParagraphRevealProps> = ({
  text,
  className = '',
  delay = 0.22,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const words = useMemo(() => text.split(' ').filter(Boolean), [text]);

  if (shouldReduceMotion) {
    return <p className={className}>{text}</p>;
  }

  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.016,
        delayChildren: delay,
      },
    },
  };

  const wordVariants: Variants = {
    hidden: {
      y: '100%',
      opacity: 0,
    },
    visible: {
      y: '0%',
      opacity: 1,
      transition: {
        duration: 0.68,
        ease: KINETIC_EASE_OUT,
      },
    },
  };

  return (
    <motion.p
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={`${className} [text-wrap:pretty]`}
    >
      {words.map((word, i) => (
        <span
          key={`p-${i}`}
          className="inline-block overflow-hidden align-top mr-[0.24em] py-0.5 -my-0.5"
        >
          <motion.span
            variants={wordVariants}
            className="inline-block will-change-transform origin-bottom"
          >
            {word}
          </motion.span>
        </span>
      ))}
    </motion.p>
  );
};

interface KineticCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
}

export const KineticCounter: React.FC<KineticCounterProps> = ({
  value,
  prefix = '',
  suffix = '',
  decimals = 2,
  className = '',
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplayValue(value);
      return;
    }
    const start = displayValue;
    const end = value;
    if (start === end) return;
    const duration = 360;
    const startTime = performance.now();

    const animateNumber = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(start + (end - start) * easeProgress);

      if (progress < 1) {
        requestAnimationFrame(animateNumber);
      } else {
        setDisplayValue(end);
      }
    };

    const animFrame = requestAnimationFrame(animateNumber);
    return () => cancelAnimationFrame(animFrame);
  }, [value, shouldReduceMotion]);

  const formatted =
    decimals > 0 ? displayValue.toFixed(decimals) : Math.round(displayValue).toString();

  return (
    <span className={`inline-flex items-baseline tabular-nums ${className}`}>
      {prefix && <span>{prefix}</span>}
      <span>{formatted}</span>
      {suffix && <span>{suffix}</span>}
    </span>
  );
};

interface KineticTextRollProps {
  text: string;
  className?: string;
  stagger?: number;
  delay?: number;
}

export const KineticTextRoll: React.FC<KineticTextRollProps> = ({
  text,
  className = '',
  stagger = 0.02,
  delay = 0.05,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const words = useMemo(() => text.split(' '), [text]);

  if (shouldReduceMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={`inline-flex flex-wrap gap-x-[0.25em] ${className}`}>
      {words.map((word, wordIdx) => (
        <span key={`${word}-${wordIdx}`} className="inline-block overflow-hidden py-0.5 -my-0.5">
          <motion.span
            initial={{ y: '100%', opacity: 0, rotateZ: 3 }}
            animate={{ y: '0%', opacity: 1, rotateZ: 0 }}
            transition={{
              duration: 0.65,
              delay: delay + wordIdx * stagger,
              ease: KINETIC_EASE_OUT,
            }}
            className="inline-block origin-bottom-left will-change-transform"
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
};
