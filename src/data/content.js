// Default fallback content for CartCraft Studio.
// Used immediately on load and whenever Supabase is unconfigured or paused, so the site never renders blank.

export const DEFAULT_SETTINGS = {
  id: 'default',
  brand_name: 'CartCraft Studio',
  tagline: 'We Build Shopify Stores That Help Brands Grow.',
  email: 'hello@cartcraftstudio.com',
  whatsapp_number: '',
  whatsapp_default_message: 'Hi CartCraft Studio, I would like to discuss a Shopify store project.',
  linkedin_url: 'https://www.linkedin.com',
  location: 'Quetta, Pakistan',
  experience_label: '2 Years Shopify Experience',
  logo_url: '',
  favicon_url: '',
  header_cta_label: 'Get Free Audit',
  header_cta_link: '/contact?type=audit',
  nav_items: [
    { id: 'nav-home', label: 'Home', path: '/' },
    { id: 'nav-services', label: 'Services', path: '/services' },
    { id: 'nav-portfolio', label: 'Portfolio', path: '/portfolio' },
    { id: 'nav-process', label: 'Process', path: '/process' },
    { id: 'nav-about', label: 'About', path: '/about' },
    { id: 'nav-contact', label: 'Contact', path: '/contact' }
  ],
  footer_columns: [
    {
      id: 'col-pages',
      heading: 'Navigation',
      links: [
        { label: 'Home', path: '/' },
        { label: 'Services', path: '/services' },
        { label: 'Portfolio', path: '/portfolio' },
        { label: 'Process', path: '/process' },
        { label: 'About', path: '/about' }
      ]
    },
    {
      id: 'col-solutions',
      heading: 'Shopify Solutions',
      links: [
        { label: 'Full Store Build', path: '/contact?package=Full%20Shopify%20Store%20Build' },
        { label: 'Store Redesign & CRO', path: '/contact?package=Store%20Redesign%20%26%20CRO' },
        { label: 'Custom Liquid & Speed', path: '/contact?package=Custom%20Liquid%20%26%20Speed%20Fix' },
        { label: 'Free Store Audit', path: '/contact?type=audit' }
      ]
    },
    {
      id: 'col-connect',
      heading: 'Get in Touch',
      links: [
        { label: 'Contact & Inquiry', path: '/contact' },
        { label: 'LinkedIn', path: 'https://www.linkedin.com', external: true }
      ]
    }
  ],
  footer_legal_links: [
    { label: 'Privacy Policy', path: '/privacy-policy' },
    { label: 'Terms & Conditions', path: '/terms' }
  ],
  copyright_text: 'CartCraft Studio. All rights reserved.',
  seo_defaults: {
    title: 'CartCraft Studio | We Build Shopify Stores That Help Brands Grow.',
    description: 'Shopify store builds, redesigns, CRO, speed optimization, and custom Liquid development for growing eCommerce brands.',
    og_image: ''
  }
};

export const DEFAULT_PAGES = {
  home: {
    slug: 'home',
    title: 'Home',
    meta_title: 'CartCraft Studio | We Build Shopify Stores That Help Brands Grow.',
    meta_description: 'Full Shopify store builds, redesigns, conversion optimization, speed tuning, and custom Liquid development.',
    og_image: '',
    status: 'published',
    sort_order: 1
  },
  services: {
    slug: 'services',
    title: 'Services',
    meta_title: 'Shopify Services & Custom Packages | CartCraft Studio',
    meta_description: 'Full Shopify store builds from scratch, store redesigns and CRO, and custom Liquid, speed, and technical problem solving.',
    og_image: '',
    status: 'published',
    sort_order: 2
  },
  portfolio: {
    slug: 'portfolio',
    title: 'Portfolio',
    meta_title: 'Shopify Store Portfolio | CartCraft Studio',
    meta_description: 'Explore Shopify storefronts across Beauty & Skincare, Health & Fitness, Fashion, Home & Lifestyle, and Electronics.',
    og_image: '',
    status: 'published',
    sort_order: 3
  },
  about: {
    slug: 'about',
    title: 'About',
    meta_title: 'About CartCraft Studio | Shopify Development Studio',
    meta_description: 'Learn about CartCraft Studio, led by Sibghat with 2 years of hands-on Shopify experience building fast, conversion-focused stores.',
    og_image: '',
    status: 'published',
    sort_order: 4
  },
  process: {
    slug: 'process',
    title: 'Process',
    meta_title: 'How We Build & Launch Shopify Stores | CartCraft Studio',
    meta_description: 'Our clear workflow from discovery and custom build to testing, handover, and post-launch support.',
    og_image: '',
    status: 'published',
    sort_order: 5
  },
  contact: {
    slug: 'contact',
    title: 'Contact & Free Audit',
    meta_title: 'Request a Quote or Free Store Audit | CartCraft Studio',
    meta_description: 'Send a project inquiry, request a custom package quote, or ask for a free Shopify store audit.',
    og_image: '',
    status: 'published',
    sort_order: 6
  },
  'privacy-policy': {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    meta_title: 'Privacy Policy | CartCraft Studio',
    meta_description: 'How CartCraft Studio handles contact inquiries, store audit requests, and privacy consent.',
    og_image: '',
    status: 'published',
    sort_order: 7
  },
  terms: {
    slug: 'terms',
    title: 'Terms & Conditions',
    meta_title: 'Terms & Conditions | CartCraft Studio',
    meta_description: 'Scope, communication, and usage terms for visiting CartCraft Studio and submitting project inquiries.',
    og_image: '',
    status: 'published',
    sort_order: 8
  }
};

export const DEFAULT_SECTIONS = {
  home: [
    {
      id: 'sec-home-hero',
      page_slug: 'home',
      section_type: 'hero',
      title: 'We Build Shopify Stores That Help Brands Grow.',
      subtitle: 'Focused on 2 years of Shopify design and development, CartCraft Studio builds fast, clean storefronts from scratch, redesigns existing stores, and resolves technical bottlenecks for US, UK, Canada, and Australia brands.',
      enabled: true,
      sort_order: 1,
      content: {
        badge: '2 Years Shopify Experience',
        primary_cta_label: 'Request a Custom Quote',
        primary_cta_link: '/contact',
        secondary_cta_label: 'Explore Portfolio',
        secondary_cta_link: '/portfolio',
        panel_title: 'What We Help Brands Do',
        panel_items: [
          'Launch complete Shopify stores built cleanly from scratch',
          'Redesign slow or dated stores for stronger conversions',
          'Solve custom Liquid, theme, and speed issues without app bloat'
        ],
        image_url: ''
      }
    },
    {
      id: 'sec-home-capabilities',
      page_slug: 'home',
      section_type: 'capabilities_strip',
      title: 'Core Technical Capabilities',
      subtitle: 'Clean code and practical merchandising built for mobile shoppers.',
      enabled: true,
      sort_order: 2,
      content: {
        items: [
          { title: 'Shopify Store Builds', detail: 'Structured from scratch for clarity and growth' },
          { title: 'Custom Liquid Code', detail: 'Tailored sections without heavy third-party apps' },
          { title: 'Mobile-First CRO', detail: 'Clear hierarchy, fast actions, and clean UX' },
          { title: 'Speed & Bug Fixes', detail: 'Targeted solutions for layout and performance issues' }
        ]
      }
    },
    {
      id: 'sec-home-packages',
      page_slug: 'home',
      section_type: 'packages',
      title: 'Tailored Project Scopes',
      subtitle: 'Every store and technical challenge has different needs. Instead of rigid pricing tables, we scope around your goals and send a clear custom quote.',
      enabled: true,
      sort_order: 3,
      content: {
        cta_label: 'Inquire for Scope',
        packages: [
          {
            id: 'pkg-full-build',
            name: 'Full Shopify Store Build',
            summary: 'Complete end-to-end Shopify store creation from scratch for new or launching brands.',
            features: [
              'Store setup, navigation, and essential pages',
              'Custom-styled homepage, collection, and product layouts',
              'Mobile-first responsiveness and clean speed foundation',
              'Launch checklist and smooth store handover'
            ]
          },
          {
            id: 'pkg-redesign-cro',
            name: 'Store Redesign & CRO',
            summary: 'Refresh an existing Shopify store to improve visual clarity, user flow, and conversion readiness.',
            features: [
              'Storefront UI/UX overhaul aligned with your brand',
              'Product and cart experience refinements for higher engagement',
              'Reduction of unnecessary app clutter and layout friction',
              'Cross-device testing across mobile and desktop'
            ]
          },
          {
            id: 'pkg-custom-fixes',
            name: 'Custom Liquid, Speed & Technical Fixes',
            summary: 'Dedicated help for stores facing specific code, layout, speed, or functional issues.',
            features: [
              'Custom Liquid sections and theme modifications',
              'Store speed optimization and asset cleanup',
              'Fixing broken layouts, mobile bugs, or theme conflicts',
              'Clear documentation of changes made'
            ]
          }
        ]
      }
    },
    {
      id: 'sec-home-portfolio',
      page_slug: 'home',
      section_type: 'portfolio_grid',
      title: 'Selected Storefront Work',
      subtitle: 'Browse examples across categories. Live links are included where available.',
      enabled: true,
      sort_order: 4,
      content: {
        limit: 3,
        cta_label: 'View All Portfolio Stores',
        cta_link: '/portfolio'
      }
    },
    {
      id: 'sec-home-why-liquid',
      page_slug: 'home',
      section_type: 'custom_vs_apps',
      title: 'Why Custom Code Over Heavy App Bloat?',
      subtitle: 'Stacking too many apps slows down storefronts and adds recurring monthly costs. Custom Liquid keeps your theme lean.',
      enabled: true,
      sort_order: 5,
      content: {
        points: [
          {
            title: 'Cleaner Storefront Code',
            description: 'Purpose-built sections avoid unused scripts and bloated stylesheets that weigh down page loads.'
          },
          {
            title: 'Flexible Layout Control',
            description: 'Sections are structured so your team can update text, headings, and imagery easily inside Shopify.'
          },
          {
            title: 'Predictable Maintenance',
            description: 'Fewer overlapping plugins means fewer theme conflicts when updating sections or adding features.'
          }
        ]
      }
    },
    {
      id: 'sec-home-industries',
      page_slug: 'home',
      section_type: 'industries',
      title: 'Industries We Work With',
      subtitle: 'Experience tailoring storefronts for product-led brands, while remaining open to other niches.',
      enabled: true,
      sort_order: 6,
      content: {
        industries: [
          { name: 'Beauty & Skincare', description: 'Ingredient clarity, routine bundles, and editorial product presentation.' },
          { name: 'Health & Fitness', description: 'Benefit-focused product pages, clear comparisons, and mobile checkout flow.' },
          { name: 'Fashion & Clothing', description: 'Lookbook rhythm, size guidance, and clean collection filtering.' },
          { name: 'Home & Lifestyle', description: 'Warm storytelling, room/usage context, and structured catalogs.' },
          { name: 'Electronics & Gadgets', description: 'Spec clarity, feature highlights, and trustworthy technical layout.' },
          { name: 'Other Niches Welcome', description: 'Have a different Shopify category? Share your goals and we will review fit.' }
        ]
      }
    },
    {
      id: 'sec-home-process',
      page_slug: 'home',
      section_type: 'process_steps',
      title: 'How We Work Together',
      subtitle: 'A straightforward process designed so you always know what is happening next.',
      enabled: true,
      sort_order: 7,
      content: {
        steps: [
          { step: '01', title: 'Discovery & Scope', description: 'We review your store goals, reference examples, or specific issues and define a clear scope.' },
          { step: '02', title: 'Structure & Build', description: 'We design and code your Shopify pages, sections, and custom Liquid features with mobile in mind.' },
          { step: '03', title: 'Review & Refinement', description: 'You test the store across desktop and mobile while we polish details and fix edge cases.' },
          { step: '04', title: 'Launch & Handover', description: 'We complete launch checks and hand over a clean, manageable Shopify store.' }
        ]
      }
    },
    {
      id: 'sec-home-support',
      page_slug: 'home',
      section_type: 'support_handover',
      title: 'Clean Handover & Post-Launch Support',
      subtitle: 'Launching or updating a store should never leave you guessing how to manage it.',
      enabled: true,
      sort_order: 8,
      content: {
        items: [
          'Clear walkthrough of how to edit sections, products, and navigation in Shopify',
          'Organized code and clean theme structure for future updates',
          'Post-launch support window to address any immediate adjustments'
        ],
        cta_label: 'See Full Process',
        cta_link: '/process'
      }
    },
    {
      id: 'sec-home-audit',
      page_slug: 'home',
      section_type: 'audit_cta',
      title: 'Want a Free Shopify Store Audit?',
      subtitle: 'Share your store URL and main priority—whether that is layout clarity, mobile experience, speed, or conversion flow.',
      enabled: true,
      sort_order: 9,
      content: {
        cta_label: 'Request Free Store Audit',
        cta_link: '/contact?type=audit'
      }
    },
    {
      id: 'sec-home-faq',
      page_slug: 'home',
      section_type: 'faq',
      title: 'Frequently Asked Questions',
      subtitle: 'Practical answers before we start working on your store.',
      enabled: true,
      sort_order: 10,
      content: {
        faqs: [
          {
            question: 'Do you build full stores from scratch or only fix existing stores?',
            answer: 'Both. We build complete Shopify stores from scratch as well as redesign existing stores and fix specific Liquid, layout, or speed issues.'
          },
          {
            question: 'Why do you not display fixed prices on the website?',
            answer: 'Every store build, redesign, and custom fix depends on scope, page count, and technical complexity. We provide a tailored quote after understanding your requirements.'
          },
          {
            question: 'Which regions do you work with?',
            answer: 'We primarily work with brands and store owners in the US, UK, Canada, and Australia, communicating clearly via email, chat, and WhatsApp.'
          },
          {
            question: 'Will I be able to edit text and sections after launch?',
            answer: 'Yes. Sections are structured so you can update content and imagery cleanly inside Shopify without needing code changes for everyday edits.'
          }
        ]
      }
    },
    {
      id: 'sec-home-final-cta',
      page_slug: 'home',
      section_type: 'cta_banner',
      title: 'Ready to Build or Improve Your Shopify Store?',
      subtitle: 'Tell us what you are building or what needs fixing and get a direct response.',
      enabled: true,
      sort_order: 11,
      content: {
        primary_label: 'Start an Inquiry',
        primary_link: '/contact',
        secondary_label: 'Chat on WhatsApp',
        use_whatsapp: true
      }
    }
  ],
  services: [
    {
      id: 'sec-services-hero',
      page_slug: 'services',
      section_type: 'hero',
      title: 'Shopify Services Built Around Your Store Goals',
      subtitle: 'Whether you are launching a brand from zero, overhauling an existing storefront, or fixing targeted technical bottlenecks, every engagement is scoped to what your store actually needs.',
      enabled: true,
      sort_order: 1,
      content: {
        badge: 'Services & Packages',
        primary_cta_label: 'Request Custom Quote',
        primary_cta_link: '/contact',
        secondary_cta_label: 'Free Store Audit',
        secondary_cta_link: '/contact?type=audit',
        panel_title: 'Scoped for Real Needs',
        panel_items: [
          'Full store builds from scratch',
          'Redesigns & conversion-focused improvements',
          'Custom Liquid, speed & technical issue fixes'
        ]
      }
    },
    {
      id: 'sec-services-packages',
      page_slug: 'services',
      section_type: 'packages',
      title: 'Core Packages (Custom Quoted)',
      subtitle: 'Select any scope below to pre-fill your inquiry form and discuss details directly.',
      enabled: true,
      sort_order: 2,
      content: {
        cta_label: 'Request Quote for This Package',
        packages: [
          {
            id: 'pkg-full-build-2',
            name: 'Full Shopify Store Build',
            summary: 'Ideal for brands launching a new store or moving to Shopify with a clean foundation.',
            features: [
              'Complete Shopify store setup and structure',
              'Custom homepage, collection, and product templates',
              'Mobile-first layout and responsive tuning',
              'Launch preparation and store handover'
            ]
          },
          {
            id: 'pkg-redesign-cro-2',
            name: 'Store Redesign & CRO',
            summary: 'Ideal for existing stores that feel outdated, clunky on mobile, or need clearer buying paths.',
            features: [
              'Visual and structural storefront redesign',
              'Improved product page hierarchy and cart clarity',
              'Theme cleanup and performance improvements',
              'Testing across key screens and browsers'
            ]
          },
          {
            id: 'pkg-custom-fixes-2',
            name: 'Custom Liquid, Speed & Technical Fixes',
            summary: 'Ideal for targeted builds, custom sections, speed tuning, and resolving specific store issues.',
            features: [
              'Custom Liquid blocks and tailored section features',
              'Page speed and asset load improvements',
              'Bug fixes for layout, CSS/JS, or section behavior',
              'Clear notes on everything implemented'
            ]
          }
        ]
      }
    },
    {
      id: 'sec-services-liquid',
      page_slug: 'services',
      section_type: 'custom_vs_apps',
      title: 'Custom Liquid Development vs. App Bloat',
      subtitle: 'Keep your store fast, maintainable, and easy to manage.',
      enabled: true,
      sort_order: 3,
      content: {
        points: [
          {
            title: 'Tailored to Your Brand',
            description: 'Custom sections match your exact design system instead of forcing generic app popups or mismatched styles.'
          },
          {
            title: 'Lighter Performance',
            description: 'Avoid extra external scripts that slow down mobile browsing and add recurring subscription fees.'
          },
          {
            title: 'Editable in Practice',
            description: 'Built with clean settings so content updates stay straightforward over time.'
          }
        ]
      }
    }
  ],
  portfolio: [
    {
      id: 'sec-portfolio-intro',
      page_slug: 'portfolio',
      section_type: 'hero',
      title: 'Shopify Store Portfolio',
      subtitle: 'A growing collection of Shopify stores across categories. Add, edit, or remove stores anytime from the Admin Panel, and include live links whenever you want them shown.',
      enabled: true,
      sort_order: 1,
      content: {
        badge: 'Store Showcase',
        primary_cta_label: 'Discuss a Similar Store',
        primary_cta_link: '/contact',
        secondary_cta_label: 'Request Free Audit',
        secondary_cta_link: '/contact?type=audit',
        panel_title: 'Categories Covered',
        panel_items: [
          'Beauty & Skincare',
          'Health & Fitness',
          'Fashion, Home & Electronics'
        ]
      }
    }
  ],
  about: [
    {
      id: 'sec-about-hero',
      page_slug: 'about',
      section_type: 'hero',
      title: 'About CartCraft Studio',
      subtitle: 'Founded by Sibghat in Quetta, Pakistan, CartCraft Studio helps brands build and improve Shopify storefronts with 2 years of hands-on Shopify experience.',
      enabled: true,
      sort_order: 1,
      content: {
        badge: '2 Years Shopify Experience',
        primary_cta_label: 'Work With Us',
        primary_cta_link: '/contact',
        secondary_cta_label: 'View Services',
        secondary_cta_link: '/services',
        panel_title: 'Studio Focus',
        panel_items: [
          'Serving clients across US, UK, Canada & Australia',
          'Full store builds, redesigns, CRO & custom Liquid',
          'Clear communication and practical execution'
        ]
      }
    },
    {
      id: 'sec-about-industries',
      page_slug: 'about',
      section_type: 'industries',
      title: 'Industries We Build For',
      subtitle: 'We tailor layout, merchandising, and mobile flow to how shoppers actually browse each category.',
      enabled: true,
      sort_order: 2,
      content: {
        industries: [
          { name: 'Beauty & Skincare', description: 'Clean product storytelling, routine clarity, and mobile-first layouts.' },
          { name: 'Health & Fitness', description: 'Clear value propositions, structured benefits, and smooth navigation.' },
          { name: 'Fashion & Clothing', description: 'Editorial visual balance, collections, and responsive grids.' },
          { name: 'Home & Lifestyle', description: 'Thoughtful spacing, room/use-case framing, and calm aesthetics.' },
          { name: 'Electronics & Gadgets', description: 'Clear specifications, feature callouts, and structured comparison.' },
          { name: 'Custom Niches', description: 'Open to additional product categories after scope review.' }
        ]
      }
    }
  ],
  process: [
    {
      id: 'sec-process-hero',
      page_slug: 'process',
      section_type: 'hero',
      title: 'Our Step-by-Step Shopify Process',
      subtitle: 'From initial scope to final launch and handover, every step is structured to keep progress clear and avoid surprises.',
      enabled: true,
      sort_order: 1,
      content: {
        badge: 'Clear Workflow',
        primary_cta_label: 'Start Your Project',
        primary_cta_link: '/contact',
        secondary_cta_label: 'Explore Portfolio',
        secondary_cta_link: '/portfolio',
        panel_title: 'Built for Clarity',
        panel_items: [
          'Defined scope before build begins',
          'Mobile & speed checks prior to launch',
          'Smooth handover and post-launch support'
        ]
      }
    },
    {
      id: 'sec-process-steps',
      page_slug: 'process',
      section_type: 'process_steps',
      title: '4 Stages From Idea to Live Store',
      subtitle: 'Adapted to whether you need a brand-new build, a redesign, or targeted technical fixes.',
      enabled: true,
      sort_order: 2,
      content: {
        steps: [
          { step: '01', title: 'Discovery & Scope', description: 'We align on your store goals, brand style, required pages/sections, and any existing issues.' },
          { step: '02', title: 'Design & Custom Liquid Build', description: 'We assemble and customize your Shopify storefront with clean code, typography, and mobile responsiveness.' },
          { step: '03', title: 'QA, Speed & Mobile Check', description: 'We test navigation, forms, sections, and page load behavior across mobile and desktop views.' },
          { step: '04', title: 'Handover & Launch Support', description: 'We complete launch checks, share store management guidance, and support post-launch refinements.' }
        ]
      }
    },
    {
      id: 'sec-process-support',
      page_slug: 'process',
      section_type: 'support_handover',
      title: 'Post-Launch Support & Handover',
      subtitle: 'You receive a clean, organized store ready for day-to-day operations.',
      enabled: true,
      sort_order: 3,
      content: {
        items: [
          'Practical guidance on editing sections, menus, and products inside Shopify',
          'Clean theme structure without unnecessary leftover test sections',
          'Responsive support for post-launch questions and adjustments'
        ],
        cta_label: 'Request a Quote',
        cta_link: '/contact'
      }
    }
  ],
  contact: [],
  'privacy-policy': [],
  terms: []
};

export const DEFAULT_PORTFOLIO = [
  {
    id: 'port-skincare-1',
    title: 'Botanical Skincare Storefront',
    slug: 'botanical-skincare-storefront',
    category: 'Beauty & Skincare',
    summary: 'Clean, mobile-friendly Shopify storefront designed to highlight skincare routines, product benefits, and smooth collection browsing.',
    highlights: [
      'Custom Liquid product & benefit sections',
      'Mobile-first layout and fast image loading',
      'Clear navigation and streamlined cart flow'
    ],
    image_url: '',
    image_alt: 'Botanical Skincare Shopify storefront layout',
    live_url: '',
    featured: true,
    published: true,
    sort_order: 1
  }
];

export const DEFAULT_BLOG_POSTS = [
  {
    id: 'blog-1',
    title: 'How Custom Liquid Helps Keep Shopify Stores Fast',
    slug: 'how-custom-liquid-helps-keep-shopify-stores-fast',
    excerpt: 'Why writing targeted Liquid sections instead of stacking heavy apps improves storefront speed and maintainability.',
    content: 'Every extra app added to a Shopify store can inject scripts, styles, and tracking snippets that slow down mobile visitors.\n\nWhen a layout or feature is built directly with clean Liquid, HTML, and CSS, you keep control over what loads and how sections behave—giving shoppers a faster, cleaner experience.',
    category: 'Shopify Speed & Liquid',
    cover_image: '',
    cover_alt: 'Shopify theme code and speed optimization',
    published: true,
    published_at: '2026-01-15'
  }
];

export const DEFAULT_REVIEWS = [];
