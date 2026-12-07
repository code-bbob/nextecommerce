/** @type {import('tailwindcss').Config} */
export default {
    darkMode: ["class"],
    content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
  	extend: {
      fontFamily: {
        sora: ['var(--font-sora)'],
        merriweather: ['var(--font-merriweather)'],
        outfit: ['var(--font-outfit)'],
        // Homepage redesign: Fraunces for headings, Albert Sans for text (both set on <main> by next/font)
        heading: ['var(--font-fraunces)', 'Fraunces', 'Georgia', 'Times New Roman', 'serif'],
        albert: ['var(--font-albert)', 'Albert Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      // Homepage redesign type scale
      fontSize: {
        'dt-xs': '0.8125rem',
        'dt-sm': '0.875rem',
        'dt-md': '1.0625rem',
        'dt-lg': '1.25rem',
        'dt-xl': '1.5rem',
        'dt-title': 'clamp(1.25rem, 0.6vw + 0.95rem, 1.625rem)',
        'dt-index': 'clamp(1.5rem, 1.1vw + 1rem, 2.25rem)',
        'dt-hero': 'clamp(1.875rem, 1.4vw + 1.1rem, 2.75rem)',
        'dt-section': 'clamp(2.25rem, 2.2vw + 1rem, 3.5rem)',
        'dt-figure': 'clamp(2.5rem, 2vw + 1.5rem, 3.5rem)',
      },
      transitionTimingFunction: {
        dt: 'cubic-bezier(0.16, 1, 0.3, 1)',
        nav: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
      },
  		colors: {
  			// Homepage redesign palette: cool paper, near-black ink, a night band, Digitech orange
  			dt: {
  				paper: 'oklch(97.4% 0.005 250)',
  				paper2: 'oklch(94.6% 0.009 250)',
  				paper3: 'oklch(91.4% 0.013 250)',
  				white: 'oklch(99.6% 0.002 250)',
  				ink: 'oklch(17.5% 0.01 255)',
  				ink2: 'oklch(36% 0.012 255)',
  				muted: 'oklch(49% 0.013 255)',
  				rule: 'oklch(87.5% 0.01 250)',
  				night: 'oklch(19.5% 0.012 255)',
  				night2: 'oklch(25.5% 0.013 255)',
  				nightink: 'oklch(96.5% 0.005 250)',
  				nightmuted: 'oklch(77% 0.012 250)',
  				nightrule: 'oklch(35% 0.012 255)',
  				black: 'oklch(15% 0.006 255)',
  				black2: 'oklch(24% 0.008 255)',
  				blackrule: 'oklch(34% 0.01 255)',
  				onblack: 'oklch(97% 0.004 250)',
  				onblackmuted: 'oklch(80% 0.01 250)',
  				tile: 'oklch(23.5% 0.008 255)',
  				tile2: 'oklch(27% 0.01 255)',
  				accent: 'oklch(72% 0.17 50)',
  				orange: 'oklch(76% 0.16 60)',
  				orange2: 'oklch(71% 0.17 55)',
  				focus: 'oklch(50% 0.2 258)',
  				focusnight: 'oklch(80% 0.12 250)',
  				focusblack: 'oklch(82% 0.12 70)',
  				scrim: 'oklch(17.5% 0.01 255 / 0.06)',
  				veil: 'oklch(17.5% 0.01 255 / 0.45)',
  			},
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			}
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
		  keyframes: {
			heroProgress: { from: { transform: "scaleX(0)" }, to: { transform: "scaleX(1)" } },
			navDrop: { from: { opacity: "0", transform: "translateY(-6px)" }, to: { opacity: "1", transform: "none" } },
			navFade: { from: { opacity: "0" } },
			navSlide: { from: { transform: "translateX(-100%)" } },
			neonGradientGlow: {
			  "0%": { borderColor: "rgba(255, 0, 102, 0.7)", boxShadow: "0 0 10px rgba(255, 0, 102, 0.5)" }, /* Reddish-Pink */
			  "50%": { borderColor: "rgba(0, 102, 255, 0.8)", boxShadow: "0 0 20px rgba(0, 102, 255, 0.6)" }, /* Electric Blue */
			  "100%": { borderColor: "rgba(128, 0, 128, 0.7)", boxShadow: "0 0 10px rgba(128, 0, 128, 0.5)" }, /* Deep Purple */
			},
			float: {
			  "0%, 100%": { transform: "translateY(0px)" },
			  "50%": { transform: "translateY(-20px)" },
			},
			shimmer: {
			  "0%": { transform: "translateX(-100%)" },
			  "100%": { transform: "translateX(100%)" },
			},
			pulse: {
			  "0%, 100%": { opacity: "1" },
			  "50%": { opacity: "0.8" },
			},
			fadeIn: {
			  "0%": { opacity: "0", transform: "translateY(10px)" },
			  "100%": { opacity: "1", transform: "translateY(0)" },
			},
			slideDown: {
			  "0%": { transform: "translateY(-100%)", opacity: "0" },
			  "100%": { transform: "translateY(0)", opacity: "1" },
			},
		  },
		  animation: {
			"nav-drop": "navDrop 160ms cubic-bezier(0.2, 0.7, 0.2, 1)",
			"nav-fade": "navFade 160ms cubic-bezier(0.2, 0.7, 0.2, 1)",
			"nav-slide": "navSlide 160ms cubic-bezier(0.2, 0.7, 0.2, 1)",
			"gradient-neon": "neonGradientGlow 4s ease-in-out infinite",
			"float": "float 6s ease-in-out infinite",
			"shimmer": "shimmer 1.5s ease-in-out infinite",
			"pulse-soft": "pulse 3s ease-in-out infinite",
			"fade-in": "fadeIn 0.6s ease-out forwards",
			"fadeIn": "fadeIn 0.4s ease-out forwards",
			"slideDown": "slideDown 0.5s ease-out forwards",
		  },
		  boxShadow: {
			"dt-nav": "0 18px 40px -24px oklch(17.5% 0.01 255 / 0.28)",
			"dt-soft": "0 6px 20px -10px oklch(17.5% 0.01 255 / 0.25)",
			"dt-frame": "inset 0 0 0 1px oklch(17.5% 0.01 255 / 0.06)",
			"dt-ring": "0 0 0 3px oklch(50% 0.2 258 / 0.18)",
			"neon-gradient-soft": "0 0 15px rgba(255, 0, 102, 0.6), 0 0 20px rgba(0, 102, 255, 0.5), 0 0 25px rgba(128, 0, 128, 0.4)",
			"glass": "0 8px 32px 0 rgba(31, 38, 135, 0.37)",
			"modern": "0 4px 20px 0 rgba(0, 0, 0, 0.1)",
			"futuristic": "0 0 20px rgba(59, 130, 246, 0.3)",
		  },
  	}
  },
  plugins: [require("tailwindcss-animate")],
};
