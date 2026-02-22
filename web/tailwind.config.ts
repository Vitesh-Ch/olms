
import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";
export default {
    darkMode: ["class"],
    content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
  	extend: {
  		borderWidth: {
  			'1.5': '1.75px'
  		},
  		colors: {
  			'olms-primary-black': '#000000',
  			'olms-primary-white': '#FFFFFF',
  			'olms-primary-green': '#4BBA5C',
  			'olms-primary-dark-cyan': '#008F83',
  			'olms-platinum': '#E4E4E4',
  			'olms-primary-dark-blue': '#0B5F72',
  			'olms-primary-dark-gray': '#2F4858',
  			'olms-secondary-red': '#FF0000',
  			'olms-secondary-gold': '#FFEC03',
  			'olms-primary-cultured': '#F4F4F4',
  			'olms-primary-argent': '#C1C1C1',
  			'olms-dark-slate-gray': '#2F4859',
  			'olms-white-smoke': '#f5f5f5',
  			'olms-linear-gradient': 'linear-gradient(244deg, #4BBA5C 0%, #008F83 100%)',
  			sidebar: {
  				DEFAULT: 'hsl(var(--sidebar-background))',
  				foreground: 'hsl(var(--sidebar-foreground))',
  				primary: 'hsl(var(--sidebar-primary))',
  				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
  				accent: 'hsl(var(--sidebar-accent))',
  				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
  				border: 'hsl(var(--sidebar-border))',
  				ring: 'hsl(var(--sidebar-ring))'
  			}
  		},
  		container: {
  			center: true,
  			screens: {
  				sm: '450px',
  				md: '768px',
  				lg: '1024px',
  				xl: '1440px',
  				xxl: '1920px'
  			},
  			padding: {
  				DEFAULT: '16px',
  				sm: '20px',
  				md: '50px',
  				lg: '80px',
  				xl: '120px',
  				xxl: '260px'
  			}
  		},
  		screens: {
  			sm: '450px',
  			md: '768px',
  			lg: '1024px',
  			xl: '1440px',
  			xxl: '1920px'
  		},
  		fontFamily: {
  			poppins: [
  				'var(--font-poppins)'
  			]
  		},
  		backgroundImage: {
  			loginbackground: 'url("/api/image?name=loginIntroBackground.png")',
  			linearOverlay: 'linear-gradient(to right, #43e97b 0%, #38f9d7 100%)',
  			farmerbackground: 'url("/api/image?name=farmersBackground.png")',
			linearGradient: 'linear-gradient(244deg, #4BBA5C 0%, #0B5F72 100%)'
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
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		keyframes: {
  			'accordion-down': {
  				from: {
  					height: '0'
  				},
  				to: {
  					height: 'var(--radix-accordion-content-height)'
  				}
  			},
  			'accordion-up': {
  				from: {
  					height: 'var(--radix-accordion-content-height)'
  				},
  				to: {
  					height: '0'
  				}
  			}
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out'
  		}
  	}
  },
  // eslint-disable-next-line @typescript-eslint/no-require-imports
plugins: [animate],
} satisfies Config;
