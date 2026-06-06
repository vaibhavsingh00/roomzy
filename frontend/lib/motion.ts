export const easeOut = [0.16, 1, 0.3, 1] as const;

export const fadeUp = {
  hidden: { opacity: 0, y: 12, z: 0 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    z: 0,
    transition: { duration: 0.5, delay: i * 0.06, ease: easeOut },
  }),
};

export const scaleIn = {
  hidden: { opacity: 0, scale: 0.98, z: 0 },
  visible: (i = 0) => ({
    opacity: 1,
    scale: 1,
    z: 0,
    transition: { duration: 0.5, delay: i * 0.06, ease: easeOut },
  }),
};

export const stagger = {
  visible: { transition: { staggerChildren: 0.08 } },
};

