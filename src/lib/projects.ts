/**
 * Portfolio case studies — real Alphabyte projects.
 * Each entry links to a live website or public reference where available.
 */
export type VisualKind = "mobile" | "web" | "dashboard" | "crm" | "ar" | "ecommerce" | "platform" | "saas";

export interface Project {
  slug: string;
  title: string;
  category: string;
  industry: string;
  featured: boolean;
  visual: VisualKind;
  overview: string;
  challenge: string;
  solution: string;
  features: string[];
  technologies: string[];
  demoUrl?: string;
  liveUrl?: string;
}

export const projects: Project[] = [
  {
    slug: "1sas-business-website",
    title: "1SAS — Business Website",
    category: "Website Development",
    industry: "Accounting & Professional Services",
    featured: true,
    visual: "web",
    overview:
      "A live business website for 1SAS, a brand in the accounting and professional-services space. The website provides a clear online presence and a place for prospective customers to learn about its services.",
    challenge:
      "1SAS needed a professional online presence that communicates their accounting services clearly to prospective clients and establishes credibility in the professional-services market.",
    solution:
      "We designed and developed a responsive business website that presents services clearly, builds trust with visitors and provides straightforward paths to enquiry and engagement.",
    features: [
      "Professional service presentation and branding",
      "Responsive design across all devices",
      "Clear navigation and service hierarchy",
      "Contact and enquiry pathways",
      "SEO-friendly page structure",
    ],
    technologies: ["Web Development", "Responsive Design", "SEO"],
    liveUrl: "https://www.1sas.co/",
  },
  {
    slug: "mehfil-community-platform",
    title: "Mehfil — Community & Event Platform",
    category: "Web & Mobile Development",
    industry: "Community & Events",
    featured: true,
    visual: "mobile",
    overview:
      "A community and event-ticketing platform scoped by Alphabyte. The project covers a responsive website/web application first, followed by Android and iOS applications connected to the same backend.",
    challenge:
      "Community organisers needed a unified platform for member engagement, event creation, ticketing and check-in — spanning web and mobile with a shared backend.",
    solution:
      "We planned and scoped a full-stack platform covering member registration, community spaces, event management with paid/free ticketing, QR-based check-in and an admin moderation layer — delivered web-first with native mobile apps to follow.",
    features: [
      "Member registration, login and profiles",
      "Community spaces with posts and engagement",
      "Event creation with free and paid ticket types",
      "QR-based e-tickets and event check-in workflow",
      "Admin controls for users, communities and moderation",
      "Connected web and mobile platforms",
    ],
    technologies: ["Web Application", "Android", "iOS", "Backend API", "QR Ticketing"],
  },
  {
    slug: "swynol-ecommerce",
    title: "Swynol — E-commerce Store",
    category: "E-commerce Development",
    industry: "Skincare & Beauty",
    featured: true,
    visual: "ecommerce",
    overview:
      "An online storefront for a skincare brand, presenting product ranges and curated bundles through a product-led shopping experience with full cart and checkout journeys.",
    challenge:
      "A skincare brand needed a polished e-commerce experience that supports product discovery by skin concern and ingredient, promotional merchandising, and a smooth path from browsing to purchase.",
    solution:
      "We built a complete online store with product catalogues, category and concern-based browsing, curated bundles, promotional campaigns, cart and checkout flows, and customer support information.",
    features: [
      "Product catalogue for serums, face wash, moisturizers and suncare",
      "Browse by skin concern, ingredient and routine",
      "Shopping cart and checkout journey",
      "Promotions, bundles and best-seller areas",
      "FAQ, shipping, returns and order tracking",
      "Newsletter subscription and skincare guides",
    ],
    technologies: ["E-commerce", "Web Development", "Payment Integration", "Responsive Design"],
    liveUrl: "https://swynol.com/",
  },
  {
    slug: "etransit-punjab",
    title: "eTransit Punjab — Transit Platform",
    category: "Web & Mobile Development",
    industry: "Public Transportation",
    featured: true,
    visual: "platform",
    overview:
      "A digital transit experience for public transportation in Punjab, providing journey planning, live arrival and departure information, transit network details and service alerts.",
    challenge:
      "Commuters in Punjab lacked a unified digital platform to plan public-transport journeys, check live schedules and receive updates about delays and disruptions.",
    solution:
      "We contributed to the development of a transit information platform covering journey planning, live arrival/departure data, network information and real-time service alerts for commuters.",
    features: [
      "Journey planning for public transport",
      "Live arrival and departure time updates",
      "Transit network information access",
      "Service alerts for delays and disruptions",
      "Schedule change notifications",
    ],
    technologies: ["Web Portal", "Mobile Application", "Real-time Data", "Public APIs"],
    liveUrl: "https://etransit.punjab.gov.pk",
  },
  {
    slug: "salaf-apps-collection",
    title: "Salaf Apps — Android Collection",
    category: "Mobile App Development",
    industry: "Islamic Education",
    featured: false,
    visual: "mobile",
    overview:
      "A collection of Android applications in the Islamic learning and reference-content space, covering Islamic texts, scholarly explanations, hadith material and educational resources.",
    challenge:
      "Islamic educational content needed to be made accessible on mobile devices in a structured, readable format for a global audience seeking religious learning resources.",
    solution:
      "We developed a series of Android applications that present Islamic texts, scholarly explanations and hadith resources in a clean, readable mobile format — distributed publicly through Google Play.",
    features: [
      "Digital access to Islamic educational materials",
      "Islamic texts and scholarly explanations",
      "Hadith reference content",
      "Clean, readable mobile interface",
      "Public distribution via Google Play",
    ],
    technologies: ["Android", "Mobile Development", "Google Play"],
    liveUrl: "https://play.google.com/store/apps/developer?id=Salaf+Apps",
  },
  {
    slug: "jay-order-ahead",
    title: "JAY — Order-Ahead Shopping & Pickup",
    category: "E-commerce Development",
    industry: "Food, Grocery & Retail",
    featured: true,
    visual: "ecommerce",
    overview:
      "A digital ordering experience that helps customers discover participating stores and restaurants, browse items, place orders and collect them at a convenient time.",
    challenge:
      "Customers needed a way to order ahead from local stores and restaurants and pick up at their convenience, while merchants needed an onboarding path to join the platform.",
    solution:
      "We contributed to a commerce and on-demand ordering platform with store discovery, product browsing, online ordering, scheduled pickup and merchant registration flows.",
    features: [
      "Store and restaurant discovery",
      "Product selection and online ordering",
      "Scheduled order pickup",
      "Merchant and service-representative registration",
      "Location-based store browsing",
    ],
    technologies: ["Web Platform", "E-commerce", "Order Management", "Merchant Tools"],
    liveUrl: "https://jay.sa/",
  },
  {
    slug: "ad2sale-marketplace",
    title: "Ad2Sale — Classified Marketplace",
    category: "Web Development",
    industry: "Classifieds & Marketplace",
    featured: false,
    visual: "web",
    overview:
      "A classifieds platform for browsing and publishing listings across multiple UAE cities and categories, supporting location-based discovery of ads.",
    challenge:
      "The UAE market needed a classifieds platform that supports multi-city browsing, category-based discovery and a marketplace-style listing experience for sellers and buyers.",
    solution:
      "We contributed to a classified marketplace website with city and region-based browsing, multi-category listings, ad discovery and seller visibility features.",
    features: [
      "City and region-based browsing",
      "Multi-category classified listings",
      "Ad discovery and seller visibility",
      "Marketplace-style listing experience",
      "Automobiles, services, fashion and home goods categories",
    ],
    technologies: ["Web Platform", "Marketplace", "Classifieds", "Location Services"],
    liveUrl: "https://www.ad2sale.com/",
  },
  {
    slug: "punjab-egazette",
    title: "Punjab eGazette — Digital Publication Portal",
    category: "Web Development",
    industry: "Government & Public Sector",
    featured: false,
    visual: "platform",
    overview:
      "A digital government-publishing portal providing online access to official Punjab Gazette publications and notifications.",
    challenge:
      "Government gazette publications needed a digital access point so citizens and professionals could find official notifications and publications online.",
    solution:
      "We contributed to a government information and publishing portal that provides digital access to gazette publications and public-facing information.",
    features: [
      "Digital access to gazette publications",
      "Government publication and notification reference",
      "Public-facing information access",
      "Searchable publication archive",
    ],
    technologies: ["Web Portal", "Government Systems", "Document Management"],
    liveUrl: "https://egazette.punjab.gov.pk/",
  },
  {
    slug: "dastak-govt-services",
    title: "Dastak — Government Services Platform",
    category: "Web & Mobile Development",
    industry: "Public Sector & Citizen Services",
    featured: true,
    visual: "platform",
    overview:
      "A public-facing platform bringing multiple Punjab government services into one online experience, with self-service and facilitator-assisted doorstep delivery options.",
    challenge:
      "Citizens needed one-window access to multiple government services without visiting separate offices, with options for both self-service and assisted delivery.",
    solution:
      "We contributed to a centralised digital services platform with a service catalogue, online application journeys, tracking, and a citizen/facilitator app ecosystem supporting doorstep delivery.",
    features: [
      "Centralised service catalogue",
      "Online application and service journeys",
      "Application tracking for supported services",
      "Citizen and facilitator app ecosystem",
      "Self-service and doorstep-delivery options",
    ],
    technologies: ["Web Platform", "Mobile Apps", "Government Services", "Application Tracking"],
    liveUrl: "https://dastak.punjab.gov.pk/",
  },
  {
    slug: "leadpops-mortgage-platform",
    title: "LeadPops — Mortgage Marketing Platform",
    category: "SaaS Development",
    industry: "Financial Services & Mortgage",
    featured: false,
    visual: "saas",
    overview:
      "A specialised marketing platform for mortgage professionals combining conversion-focused websites, lead capture, calculators, pipeline tools and automated follow-up.",
    challenge:
      "Mortgage professionals and loan officers needed an integrated platform for lead generation, conversion optimisation and automated follow-up — replacing scattered marketing tools.",
    solution:
      "We contributed to a SaaS marketing platform with mortgage-focused landing pages, lead capture forms and calculators, contact/pipeline management, automated email/SMS follow-up and third-party CRM integrations.",
    features: [
      "Mortgage-focused websites and landing pages",
      "Lead capture forms and mortgage calculators",
      "Contacts and pipeline management",
      "Automated email and SMS follow-up",
      "Third-party CRM and marketing integrations",
    ],
    technologies: ["SaaS Platform", "Lead Generation", "Marketing Automation", "CRM Integration"],
    liveUrl: "https://leadpops.com/",
  },
  {
    slug: "morse-labs-collaboration",
    title: "Morse Labs — Secure Collaboration Platform",
    category: "Enterprise Software",
    industry: "Enterprise Communications",
    featured: false,
    visual: "saas",
    overview:
      "A secure collaboration suite for organisations needing control over deployment and data, with encrypted communications, documents, project boards and private AI.",
    challenge:
      "Organisations required a self-hosted, secure alternative to mainstream collaboration tools — with encrypted email, messaging, voice/video, documents and AI capabilities under their own control.",
    solution:
      "We contributed to an enterprise collaboration platform with encrypted email/chat/voice/video, calendars, documents, team sites, project boards, open standards support and private AI capabilities.",
    features: [
      "Encrypted email, chat, voice and video",
      "Calendar, contacts and shared workspace",
      "Documents, team sites and project boards",
      "Open standards and self-hosted deployment options",
      "Private AI and organisation-level administration",
    ],
    technologies: ["Enterprise Platform", "Encryption", "Self-hosted", "AI Integration", "Collaboration Tools"],
    liveUrl: "https://morselabs.net/",
  },
];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

export const featuredProjects = projects.filter((p) => p.featured);
