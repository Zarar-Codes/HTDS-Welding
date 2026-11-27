export interface ImageAsset {
  slug: string;
  alt: string;
  has1500?: boolean;
  aspect?: string;
}

export interface ServicePathway {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  services: string[];
  description: string;
  extraNote?: string;
  suitedFor: string;
  problemAddressed: string;
  ctaLabel: string;
  enquiryType: string;
  image: ImageAsset;
  secondaryImage?: ImageAsset;
}

export interface PortfolioProject {
  id: string;
  title: string;
  category: 'Architectural Gates' | 'Garden & Landscape' | 'Bespoke Features' | 'Workshop & Steelwork';
  summary: string;
  details: string;
  mainImage: ImageAsset;
  additionalImages?: ImageAsset[];
  featured?: boolean;
  enquiryType: string;
  layoutSpan: 'wide' | 'tall' | 'standard';
}

export interface TeamMember {
  name: string;
  role: string;
  summary: string;
  highlights?: string[];
  image: ImageAsset;
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
  image: ImageAsset;
}

export interface Testimonial {
  quote: string;
  author: string;
  context: string;
}

export const HTDS_CONTACT = {
  companyName: 'HTDS Welding & Fabrications Ltd',
  phoneDisplay: '07716 888716',
  phoneHref: 'tel:+447716888716',
  email: 'info@htdsweldingfabrications.com',
  emailHref: 'mailto:info@htdsweldingfabrications.com',
  addressLines: [
    'The Boiler House',
    'Manor Nurseries',
    'Lagness Road, Runcton',
    'Chichester, West Sussex',
    'PO20 1LJ',
    'United Kingdom',
  ],
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=The+Boiler+House,+Manor+Nurseries,+Lagness+Road,+Runcton,+Chichester,+PO20+1LJ',
  websiteUrl: 'https://www.htdsweldingfabrications.com/',
  facebookUrl: 'https://www.facebook.com/HTDSWeldingFabrications/',
  instagramUrl: 'https://www.instagram.com/htdsweldingandfabrications/',
} as const;

export const INTRO_THEMES = [
  {
    number: '01',
    title: 'Architectural & Bespoke Metalwork',
    description:
      'Custom metalwork created for buildings, homes, gardens and individual architectural projects, fabricated to suit the setting.',
  },
  {
    number: '02',
    title: 'Welding & Fabrication Support',
    description:
      'Subcontract welding, pipe welding and practical fabrication assistance to support builders, contractors and commercial project requirements.',
  },
  {
    number: '03',
    title: 'Engineering & Industrial Repairs',
    description:
      'Practical plant and equipment repair, hardfacing, protective coating services and surface finishing for working metal components.',
  },
] as const;

export const SERVICE_PATHWAYS: ServicePathway[] = [
  {
    id: 'architectural-bespoke',
    number: '01',
    title: 'Architectural & Bespoke Fabrication',
    shortTitle: 'Architectural & Bespoke',
    services: [
      'Architectural fabrication and welding',
      'Bespoke fabrications',
      'Custom metalwork',
      'Design and installations',
      'Bespoke home and garden metalwork',
    ],
    description:
      'Custom metalwork created around the requirements of individual projects, from architectural features and bespoke commissions to practical home and garden installations.',
    suitedFor:
      'Homeowners, landscape designers, architects and builders commissioning tailored gates, garden structures, planters or one-off metalwork.',
    problemAddressed:
      'Off-the-shelf metalwork rarely fits irregular masonry openings, specific architectural lines or bespoke outdoor briefs. HTDS fabricates pieces made to suit the site from design through to installation.',
    ctaLabel: 'Discuss Bespoke Metalwork',
    enquiryType: 'Architectural and bespoke metalwork',
    image: {
      slug: 'red-barn-36',
      alt: 'Black vertical-bar architectural courtyard gate fitted between dark timber cladding and red brick wall alongside a weathered steel vessel',
      has1500: true,
    },
    secondaryImage: {
      slug: 'red-barn-10',
      alt: 'Arched weathered steel garden pergola with curved welded ribs framing outdoor seating and a low metal fire bowl',
      has1500: true,
    },
  },
  {
    id: 'subcontract-welding',
    number: '02',
    title: 'Subcontract Welding & Fabrication',
    shortTitle: 'Subcontract Welding',
    services: [
      'Subcontract welding',
      'Subcontract fabrication',
      'Project fabrication support',
      'Structural steel-related work where appropriate',
    ],
    description:
      'Additional welding and fabrication support for projects that require specialist metalworking capacity and dependable project communication.',
    extraNote:
      'Get in touch directly with Nick to discuss your project scope, drawings and practical fabrication requirements.',
    suitedFor:
      'Main contractors, specialist joiners, construction firms and fabrication partners needing reliable external welding and steelwork support.',
    problemAddressed:
      'Provides an experienced, communicative welding and fabrication partner when project schedules or specialist metalwork packages call for dedicated workshop support.',
    ctaLabel: 'Enquire About Subcontract Work',
    enquiryType: 'Subcontract welding and fabrication',
    image: {
      slug: 'nick-work-2',
      alt: 'Welding structural steel I-beam section on heavy fabrication trestles inside the HTDS workshop in Chichester',
      has1500: true,
    },
  },
  {
    id: 'pipe-specialist',
    number: '03',
    title: 'Pipe Welding & Specialist Metalwork',
    shortTitle: 'Pipe & Specialist Metals',
    services: [
      'Pipe welding',
      'Aluminium work',
      'Stainless steel work',
      'Specialist metal fabrication',
    ],
    description:
      'Fabrication and welding support for pipework and metal components across commercial and industrial requirements.',
    extraNote:
      'Whether a project calls for pipework fabrication or tailored aluminium and stainless steel components, discuss the exact material and site requirements before work begins.',
    suitedFor:
      'Commercial operators, marine and coastal property owners, industrial customers and contractors requiring pipework, stainless steel or aluminium fabrication.',
    problemAddressed:
      'Addresses fabrication and welding tasks involving pipework and non-standard metals where clean fit-up and careful material handling matter.',
    ctaLabel: 'Discuss Welding Requirements',
    enquiryType: 'Pipe welding',
    image: {
      slug: 'project-1c3e',
      alt: 'Custom fabricated brushed metal architectural stepping blocks alongside curved weathered steel landscape edging',
      has1500: true,
    },
  },
  {
    id: 'industrial-repair-hardfacing',
    number: '04',
    title: 'Industrial Repair, Hardfacing & Engineering',
    shortTitle: 'Repair & Hardfacing',
    services: [
      'Plant and industrial repair',
      'General engineering',
      'Hardfacing',
      'Coating services',
      'Bespoke repairs',
    ],
    description:
      'Practical repair and engineering support for metal components and equipment, including hardfacing services designed to help protect surfaces exposed to wear, abrasion, impact or erosion.',
    extraNote:
      'Hardfacing involves applying a protective layer to a metal surface to help improve resistance to wear and surface damage. Plant and industrial repair work is carried out to address damaged or worn equipment and components.',
    suitedFor:
      'Plant operators, agricultural and grounds teams, workshops and commercial businesses dealing with worn, cracked or damaged metal parts.',
    problemAddressed:
      'Helps repair damaged machinery components and reinforce high-wear metal surfaces rather than replacing entire assemblies unnecessarily.',
    ctaLabel: 'Discuss a Repair Requirement',
    enquiryType: 'Industrial repair',
    image: {
      slug: 'nick-work-1',
      alt: 'Finishing the welded edges of a heavy weathered steel box fabrication using a rotary sander with full protective equipment',
      has1500: true,
    },
  },
  {
    id: 'finishing-training',
    number: '05',
    title: 'Metal Finishing & Training',
    shortTitle: 'Finishing & Training',
    services: [
      'Metal polishing',
      'Surface finishing',
      'Training and lessons',
    ],
    description:
      'Metal polishing and finishing help improve the appearance of fabricated components. HTDS also offers hands-on training and lessons for people looking to develop welding and fabrication skills.',
    suitedFor:
      'Customers wanting polished or carefully prepared finishes on fabricated metalwork, as well as individuals interested in practical welding and fabrication lessons.',
    problemAddressed:
      'Refines raw fabricated surfaces for visible architectural or domestic settings, and provides direct workshop guidance for learners building hands-on metalwork skills.',
    ctaLabel: 'Ask About Finishing or Training',
    enquiryType: 'Metal polishing',
    image: {
      slug: 'tube-planters-3',
      alt: 'Smoothly finished tubular metal planter mounted on welded box-section legs inside a glasshouse setting',
      has1500: true,
    },
  },
];

export const PORTFOLIO_CATEGORIES = [
  'All Work',
  'Architectural Gates',
  'Garden & Landscape',
  'Bespoke Features',
  'Workshop & Steelwork',
] as const;

export type PortfolioCategoryFilter = (typeof PORTFOLIO_CATEGORIES)[number];

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'arched-driveway-gates',
    title: 'Bespoke Arched Driveway Gates & Pier Lanterns',
    category: 'Architectural Gates',
    summary:
      'Double arched metal driveway gates with geometric lattice infill, integrated keypad access box and matching fabricated pier lantern cages.',
    details:
      'Fabricated to fit between red-brick entrance piers with a sweeping curved top rail, asymmetric square-grid detailing, heavy-duty wall hinges and a central meeting stile housing the access keypad.',
    mainImage: {
      slug: 'bespoke-entry-gates',
      alt: 'Finished pair of arched dark charcoal metal driveway gates with geometric lattice infill and matching pier lanterns',
      has1500: true,
    },
    featured: true,
    enquiryType: 'Architectural and bespoke metalwork',
    layoutSpan: 'wide',
  },
  {
    id: 'weathered-steel-pavilion',
    title: 'Curved Weathered Steel Garden Pavilion',
    category: 'Garden & Landscape',
    summary:
      'Arched multi-ribbed weathered steel garden shelter framing a timber seating deck and low fabricated metal fire bowl.',
    details:
      'Constructed from evenly spaced curved steel ribs tied with welded horizontal purlins, finished in a natural weathered patina that complements the surrounding lawn and dark timber-clad barn.',
    mainImage: {
      slug: 'red-barn-10',
      alt: 'Completed arched weathered steel garden pavilion installed over a timber seating deck with a dark metal fire bowl',
      has1500: true,
    },
    additionalImages: [
      {
        slug: 'red-barn-14',
        alt: 'Close-up detail showing curved weathered steel pavilion ribs and welded purlin joints',
        has1500: true,
      },
      {
        slug: 'red-barn-25',
        alt: 'Curved-roof timber-clad barn setting adjacent to the bespoke metalwork installations',
        has1500: true,
      },
    ],
    featured: true,
    enquiryType: 'Architectural and bespoke metalwork',
    layoutSpan: 'tall',
  },
  {
    id: 'courtyard-architectural-gate',
    title: 'Courtyard Vertical-Bar Pedestrian Gate',
    category: 'Architectural Gates',
    summary:
      'Dark-finished vertical-bar steel pedestrian gate fitted cleanly between charred timber cladding and red brickwork.',
    details:
      'Clean architectural framing with closely spaced vertical bars, wall-mounted hinge brackets and integrated latch hardware, photographed alongside a slatted weathered steel sculptural vessel.',
    mainImage: {
      slug: 'red-barn-36',
      alt: 'Black vertical-bar steel courtyard pedestrian gate fitted between dark timber cladding and brick wall',
      has1500: true,
    },
    additionalImages: [
      {
        slug: 'red-barn-30',
        alt: 'Side elevation of the vertical-bar architectural steel pedestrian gate and handle hardware',
        has1500: true,
      },
      {
        slug: 'red-barn-35',
        alt: 'Full-height view of the courtyard pedestrian gate and adjacent brickwork',
        has1500: true,
      },
    ],
    enquiryType: 'Architectural and bespoke metalwork',
    layoutSpan: 'standard',
  },
  {
    id: 'structural-steel-workshop',
    title: 'Workshop Structural Steel Welding',
    category: 'Workshop & Steelwork',
    summary:
      'In-house welding of heavy structural I-beam sections on workshop fabrication trestles.',
    details:
      'Photographed inside the HTDS workshop in Chichester during active structural steel fabrication, illustrating practical steelwork capacity alongside bespoke metalwork.',
    mainImage: {
      slug: 'nick-work-2',
      alt: 'Nick welding a heavy structural steel I-beam section inside the HTDS fabrication workshop',
      has1500: true,
    },
    additionalImages: [
      {
        slug: 'nick-work-1',
        alt: 'Workshop surface preparation and edge finishing on a heavy weathered steel planter fabrication',
        has1500: true,
      },
    ],
    featured: true,
    enquiryType: 'Subcontract welding and fabrication',
    layoutSpan: 'wide',
  },
  {
    id: 'coastal-double-gates',
    title: 'Coastal Arched Pedestrian Double Gates',
    category: 'Architectural Gates',
    summary:
      'Tall double-leaf arched metal gates featuring geometric grid corners, keypad lock housing and heavy square steel posts.',
    details:
      'Installed along a coastal boundary overlooking shingle beach and sea, combining open vertical sightlines with structured geometric framing and a ground drop-bolt.',
    mainImage: {
      slug: 'project-9808',
      alt: 'Tall dark arched double pedestrian gates with geometric corner lattice overlooking a coastal beach',
      has1500: true,
    },
    enquiryType: 'Architectural and bespoke metalwork',
    layoutSpan: 'tall',
  },
  {
    id: 'weathered-steel-globe-fountain',
    title: 'Sculptural Steel Globe Water Feature',
    category: 'Bespoke Features',
    summary:
      'Hand-fabricated steel world globe mounted over a custom square weathered steel water basin.',
    details:
      'A one-off sculptural garden centrepiece with raised continental plate relief welded onto a spherical form, set on a curved cradle inside a matching folded-steel catch basin.',
    mainImage: {
      slug: 'insta-2',
      alt: 'Bespoke welded steel globe water feature mounted above a square weathered steel basin on stone paving',
      has1500: true,
    },
    additionalImages: [
      {
        slug: 'insta-1',
        alt: 'Interlaced weathered steel strap garden sphere resting in a wildflower meadow',
        has1500: true,
      },
    ],
    enquiryType: 'Architectural and bespoke metalwork',
    layoutSpan: 'standard',
  },
  {
    id: 'weathered-steel-planters',
    title: 'Bespoke Weathered Steel Planters & Tree Beds',
    category: 'Garden & Landscape',
    summary:
      'Custom folded and welded weathered steel planters built in cube, elongated trough and mature tree-framing formats.',
    details:
      'Clean mitred corners and warm rusted patina suited to contemporary terraces, glasshouses and landscaped courtyards.',
    mainImage: {
      slug: 'planters-06',
      alt: 'Square weathered steel planter planted with perennials inside a bright glasshouse',
      has1500: true,
    },
    additionalImages: [
      {
        slug: 'workshop-0721',
        alt: 'Large custom rectangular weathered steel tree planter framing twin olive trunks beside a stone wall',
        has1500: true,
      },
      {
        slug: 'tube-planters-3',
        alt: 'Cylindrical tube-steel raised planter on twin rectangular legs planted with bright cosmos',
        has1500: true,
      },
      {
        slug: 'project-f3c5',
        alt: 'Long elevated steel trough planter positioned alongside a brick residential facade',
        has1500: true,
      },
    ],
    enquiryType: 'Architectural and bespoke metalwork',
    layoutSpan: 'standard',
  },
  {
    id: 'garden-obelisk-sculpture',
    title: 'Tapered Weathered Steel Garden Obelisk',
    category: 'Bespoke Features',
    summary:
      'Four-sided tapered steel garden obelisk with welded horizontal rungs and a spherical top finial.',
    details:
      'Fabricated as a sculptural focal point and climbing-plant frame, finished with natural oxidised surface texture.',
    mainImage: {
      slug: 'htds-2',
      alt: 'Tapered weathered steel garden obelisk topped with a metal sphere rising above garden shrubs',
      has1500: true,
    },
    additionalImages: [
      {
        slug: 'htds-1',
        alt: 'Low-angle close-up looking up the welded weathered steel obelisk frame toward its spherical finial',
        has1500: true,
      },
    ],
    enquiryType: 'Architectural and bespoke metalwork',
    layoutSpan: 'tall',
  },
  {
    id: 'brushed-metal-stepping-blocks',
    title: 'Fabricated Metal Stepping Blocks & Curved Edging',
    category: 'Garden & Landscape',
    summary:
      'Ground-finish fabricated metal stepping blocks set alongside curved weathered steel lawn edging.',
    details:
      'Sharp folded box profiles with visible hand-ground swirl finish paired against natural limestone walling and contrasting rusty steel border edging.',
    mainImage: {
      slug: 'project-1c3e',
      alt: 'Three fabricated metal garden stepping blocks with ground surface texture and curved weathered steel lawn edging',
      has1500: true,
    },
    additionalImages: [
      {
        slug: 'project-ec5c',
        alt: 'Arched tubular steel garden walkway frame installed across a brick path',
        has1500: true,
      },
    ],
    enquiryType: 'Architectural and bespoke metalwork',
    layoutSpan: 'standard',
  },
  {
    id: 'galvanised-ring-side-gate',
    title: 'Galvanised Ring-Detail Side Gate',
    category: 'Architectural Gates',
    summary:
      'Durable galvanised steel side pedestrian gate featuring welded circular rings along the upper rail and wall-mounted latch.',
    details:
      'Practical residential side-access gate fabricated to fit neatly between brick pier and house wall with corrosion-resistant galvanised finish.',
    mainImage: {
      slug: 'garden-gate-2',
      alt: 'Galvanised steel pedestrian side gate with welded top-rail ring detail installed between brickwork',
      has1500: true,
    },
    enquiryType: 'Architectural and bespoke metalwork',
    layoutSpan: 'standard',
  },
];

export const WHY_HTDS_STRENGTHS = [
  {
    number: '01',
    title: 'Extensive Industry Experience',
    description:
      'Nick brings over 30 years of hands-on welding and fabrication experience, rooted in structural steelwork and expanded into specialist architectural commissions.',
  },
  {
    number: '02',
    title: 'Wide Fabrication Capability',
    description:
      'From bespoke architectural gates and landscape metalwork to subcontract steelwork, pipe welding, aluminium, stainless steel and industrial repair.',
  },
  {
    number: '03',
    title: 'Personal Project Communication',
    description:
      'You deal directly with the people fabricating your work — clear, practical discussions without layers of account management.',
  },
  {
    number: '04',
    title: 'From Design to Delivery',
    description:
      'HTDS handles projects from initial practical design discussions through workshop fabrication to delivery and installation where required.',
  },
  {
    number: '05',
    title: 'Projects Large and Small',
    description:
      'Whether it is a one-off repair, a bespoke garden commission or larger structural steelwork, every enquiry receives the same attention to detail.',
  },
] as const;

export const TEAM_MEMBERS: TeamMember[] = [
  {
    name: 'Nick',
    role: 'Owner of HTDS',
    summary:
      'Nick is the owner of HTDS Welding & Fabrications. With over 30 years of welding and fabrication experience, he began his career in structural steelwork and has expanded into bespoke commissions, architectural metalwork and landscaping-related fabrication.',
    highlights: [
      'Over 30 years of welding & fabrication experience',
      'Background in structural steelwork',
      'Bespoke commissions & architectural metalwork',
    ],
    image: {
      slug: 'team-nick',
      alt: 'Portrait of Nick, Owner of HTDS Welding & Fabrications Ltd',
      has1500: false,
    },
  },
  {
    name: 'Harry',
    role: 'Welding & Fabrication Assistant',
    summary:
      'Harry supports the team’s project work and is developing his skills across welding and fabrication, bringing a keen eye for detail to workshop projects alongside his father, Nick, in the family business.',
    highlights: [
      'Workshop & project fabrication support',
      'Developing welding & metalwork skills',
    ],
    image: {
      slug: 'team-harry',
      alt: 'Portrait of Harry, Welding & Fabrication Assistant at HTDS',
      has1500: false,
    },
  },
  {
    name: 'Lily',
    role: 'Marketing Manager',
    summary:
      'Lily supports HTDS through marketing, content creation and communication, working closely with the workshop team to help ensure the company’s services and completed projects are represented accurately.',
    highlights: [
      'Marketing & project documentation',
      'Client communication & brand presentation',
    ],
    image: {
      slug: 'team-lily',
      alt: 'Portrait of Lily, Marketing Manager at HTDS Welding & Fabrications Ltd',
      has1500: false,
    },
  },
];

export const APPROACH_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Initial Discussion',
    description:
      'Tell us about the project, what needs to be made or repaired, the setting it is going into and the outcome you are aiming for.',
    image: {
      slug: 'bespoke-entry-gates',
      alt: 'Bespoke architectural driveway gates installed on site',
      has1500: true,
    },
  },
  {
    number: '02',
    title: 'Requirements & Design',
    description:
      'We talk through the practical fabrication requirements, site constraints and material approach needed to suit the job.',
    image: {
      slug: 'red-barn-14',
      alt: 'Detailed view of curved steel ribs and welded joints on a bespoke garden pavilion',
      has1500: true,
    },
  },
  {
    number: '03',
    title: 'Fabrication',
    description:
      'Your metalwork is cut, welded, assembled and finished in our Chichester workshop according to the agreed project requirements.',
    image: {
      slug: 'nick-work-2',
      alt: 'Active welding on structural steelwork inside the HTDS Chichester workshop',
      has1500: true,
    },
  },
  {
    number: '04',
    title: 'Delivery or Installation',
    description:
      'Depending on the scope of your project, completed metalwork progresses to workshop collection, delivery or on-site installation.',
    image: {
      slug: 'red-barn-36',
      alt: 'Installed black architectural steel courtyard gate between timber cladding and brickwork',
      has1500: true,
    },
  },
];

export const VERIFIED_TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "I have run a specialist joinery business for 15 years and Nick is one of the most reliable and communicative contractors that we've used. I would highly recommend him.",
    author: 'Ed Johnson',
    context: 'Specialist Joinery Business Owner · Verified via HTDS official website',
  },
  {
    quote:
      "Nick is a fantastic metalworker & fabricator. He's very switched on and is quick to understand what you want from a project.",
    author: 'Verified Customer',
    context: 'Google Reviews · Featured on HTDS official website',
  },
];

export const ENQUIRY_TYPE_OPTIONS = [
  'Architectural and bespoke metalwork',
  'Subcontract welding and fabrication',
  'Pipe welding',
  'Aluminium or stainless steel work',
  'Industrial repair',
  'Hardfacing and coating',
  'Metal polishing',
  'Training and lessons',
  'Other',
] as const;
