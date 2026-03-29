// Enhanced Framer Motion animation variants with 3D effects

// 3D Page Transitions
export const pageVariants = {
  initial: {
    opacity: 0,
    y: 50,
    rotateX: -15,
    scale: 0.95,
  },
  animate: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    scale: 1,
    transition: {
      duration: 0.6,
      ease: [0.6, -0.05, 0.01, 0.99],
    },
  },
  exit: {
    opacity: 0,
    y: -50,
    rotateX: 15,
    scale: 0.95,
    transition: {
      duration: 0.4,
    },
  },
};

export const slideInLeft = {
  initial: {
    x: -100,
    opacity: 0,
  },
  animate: {
    x: 0,
    opacity: 1,
    transition: {
      duration: 0.5,
      ease: 'easeOut',
    },
  },
};

export const slideInRight = {
  initial: {
    x: 100,
    opacity: 0,
  },
  animate: {
    x: 0,
    opacity: 1,
    transition: {
      duration: 0.5,
      ease: 'easeOut',
    },
  },
};

export const fadeIn = {
  initial: {
    opacity: 0,
  },
  animate: {
    opacity: 1,
    transition: {
      duration: 0.6,
    },
  },
};

export const scaleIn = {
  initial: {
    scale: 0.8,
    opacity: 0,
  },
  animate: {
    scale: 1,
    opacity: 1,
    transition: {
      duration: 0.4,
      ease: 'easeOut',
    },
  },
};

export const cardHover = {
  rest: {
    scale: 1,
    y: 0,
  },
  hover: {
    scale: 1.05,
    y: -10,
    transition: {
      duration: 0.3,
      ease: 'easeInOut',
    },
  },
};

export const buttonHover = {
  rest: {
    scale: 1,
  },
  hover: {
    scale: 1.05,
    transition: {
      duration: 0.2,
    },
  },
  tap: {
    scale: 0.95,
  },
};

export const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

export const listItem = {
  initial: {
    opacity: 0,
    x: -20,
  },
  animate: {
    opacity: 1,
    x: 0,
  },
};

export const modalVariants = {
  hidden: {
    opacity: 0,
    scale: 0.8,
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.3,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.8,
    transition: {
      duration: 0.2,
    },
  },
};

export const shakeAnimation = {
  x: [0, -10, 10, -10, 10, 0],
  transition: {
    duration: 0.5,
  },
};

export const pulseAnimation = {
  scale: [1, 1.05, 1],
  transition: {
    duration: 2,
    repeat: Infinity,
    ease: 'easeInOut',
  },
};

export const floatingAnimation = {
  y: [0, -10, 0],
  transition: {
    duration: 3,
    repeat: Infinity,
    ease: 'easeInOut',
  },
};

// 3D Card Animations
export const card3D = {
  initial: {
    opacity: 0,
    rotateY: -30,
    z: -100,
  },
  animate: {
    opacity: 1,
    rotateY: 0,
    z: 0,
    transition: {
      duration: 0.8,
      ease: 'easeOut',
    },
  },
  hover: {
    rotateY: 5,
    z: 50,
    scale: 1.05,
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    transition: {
      duration: 0.3,
    },
  },
};

// 3D Flip Animation
export const flipCard = {
  initial: {
    rotateY: 90,
    opacity: 0,
  },
  animate: {
    rotateY: 0,
    opacity: 1,
    transition: {
      duration: 0.6,
      ease: 'easeOut',
    },
  },
  hover: {
    rotateY: 10,
    scale: 1.05,
    transition: {
      duration: 0.3,
    },
  },
};

// 3D Cube Rotation
export const cubeRotate = {
  animate: {
    rotateY: [0, 360],
    transition: {
      duration: 20,
      repeat: Infinity,
      ease: 'linear',
    },
  },
};

// Parallax Effect
export const parallaxVariants = {
  initial: { y: 0 },
  animate: (custom) => ({
    y: custom * 50,
    transition: {
      duration: 0.5,
    },
  }),
};

// 3D Button Press
export const button3D = {
  rest: {
    scale: 1,
    rotateX: 0,
    y: 0,
    boxShadow: '0 10px 30px -10px rgba(0, 0, 0, 0.3)',
  },
  hover: {
    scale: 1.05,
    rotateX: -5,
    y: -5,
    boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.4)',
    transition: {
      duration: 0.2,
    },
  },
  tap: {
    scale: 0.95,
    rotateX: 5,
    y: 2,
    boxShadow: '0 5px 15px -5px rgba(0, 0, 0, 0.2)',
    transition: {
      duration: 0.1,
    },
  },
};

// Morphing Shape
export const morphShape = {
  animate: {
    borderRadius: ['30% 70% 70% 30% / 30% 30% 70% 70%', 
                   '70% 30% 30% 70% / 70% 70% 30% 30%',
                   '30% 70% 70% 30% / 30% 30% 70% 70%'],
    rotate: [0, 180, 360],
    transition: {
      duration: 10,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// Glitch Effect
export const glitchEffect = {
  animate: {
    x: [0, -5, 5, -5, 5, 0],
    skewX: [0, -2, 2, -2, 2, 0],
    transition: {
      duration: 0.5,
      repeat: Infinity,
      repeatDelay: 3,
    },
  },
};

// Neon Glow
export const neonGlow = {
  animate: {
    textShadow: [
      '0 0 10px #fff, 0 0 20px #fff, 0 0 30px #8b5cf6, 0 0 40px #8b5cf6',
      '0 0 20px #fff, 0 0 30px #ec4899, 0 0 40px #ec4899, 0 0 50px #ec4899',
      '0 0 10px #fff, 0 0 20px #fff, 0 0 30px #8b5cf6, 0 0 40px #8b5cf6',
    ],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// Liquid Motion
export const liquidMotion = {
  animate: {
    scale: [1, 1.1, 1],
    rotate: [0, 5, -5, 0],
    borderRadius: ['20%', '30%', '20%'],
    transition: {
      duration: 4,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// Particle Burst
export const particleBurst = {
  initial: {
    scale: 0,
    opacity: 1,
  },
  animate: {
    scale: [0, 1.5, 2],
    opacity: [1, 0.5, 0],
    transition: {
      duration: 1,
      ease: 'easeOut',
    },
  },
};

// Magnetic Effect
export const magneticEffect = {
  hover: {
    scale: 1.1,
    rotate: [0, -5, 5, -5, 0],
    transition: {
      duration: 0.5,
    },
  },
};

// Depth Layer
export const depthLayer = (depth) => ({
  initial: {
    z: -depth * 100,
    opacity: 0,
  },
  animate: {
    z: 0,
    opacity: 1,
    transition: {
      duration: 0.8,
      delay: depth * 0.1,
    },
  },
});

// Holographic Effect
export const holographic = {
  animate: {
    background: [
      'linear-gradient(45deg, #8b5cf6, #ec4899)',
      'linear-gradient(90deg, #ec4899, #06b6d4)',
      'linear-gradient(135deg, #06b6d4, #10b981)',
      'linear-gradient(180deg, #10b981, #8b5cf6)',
      'linear-gradient(45deg, #8b5cf6, #ec4899)',
    ],
    transition: {
      duration: 5,
      repeat: Infinity,
      ease: 'linear',
    },
  },
};

// Ripple Effect
export const rippleEffect = {
  initial: {
    scale: 0,
    opacity: 0.8,
  },
  animate: {
    scale: 2,
    opacity: 0,
    transition: {
      duration: 1,
      ease: 'easeOut',
    },
  },
};

// Tilt on Hover
export const tiltHover = {
  rest: {
    rotateX: 0,
    rotateY: 0,
  },
  hover: (event) => ({
    rotateX: (event.clientY - window.innerHeight / 2) / 50,
    rotateY: (event.clientX - window.innerWidth / 2) / 50,
    transition: {
      duration: 0.1,
    },
  }),
};

// Bounce In
export const bounceIn = {
  initial: {
    scale: 0,
    opacity: 0,
  },
  animate: {
    scale: [0, 1.2, 0.9, 1.05, 1],
    opacity: 1,
    transition: {
      duration: 0.8,
      times: [0, 0.4, 0.6, 0.8, 1],
      ease: 'easeOut',
    },
  },
};

// Slide and Fade
export const slideAndFade = (direction = 'up') => {
  const directions = {
    up: { y: 50 },
    down: { y: -50 },
    left: { x: 50 },
    right: { x: -50 },
  };

  return {
    initial: {
      ...directions[direction],
      opacity: 0,
    },
    animate: {
      x: 0,
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.6,
        ease: 'easeOut',
      },
    },
  };
};

// Zoom Rotate
export const zoomRotate = {
  initial: {
    scale: 0,
    rotate: -180,
    opacity: 0,
  },
  animate: {
    scale: 1,
    rotate: 0,
    opacity: 1,
    transition: {
      duration: 0.8,
      ease: [0.6, -0.05, 0.01, 0.99],
    },
  },
};

// Elastic Scale
export const elasticScale = {
  initial: {
    scale: 0,
  },
  animate: {
    scale: [0, 1.3, 0.9, 1.1, 1],
    transition: {
      duration: 1,
      times: [0, 0.3, 0.5, 0.7, 1],
      ease: 'easeInOut',
    },
  },
};
