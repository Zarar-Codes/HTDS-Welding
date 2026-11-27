import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Expand,
  Mail,
  MapPin,
  Menu,
  Phone,
  X,
} from 'lucide-react';
import {
  APPROACH_STEPS,
  HTDS_CONTACT,
  INTRO_THEMES,
  PORTFOLIO_CATEGORIES,
  PORTFOLIO_PROJECTS,
  SERVICE_PATHWAYS,
  TEAM_MEMBERS,
  VERIFIED_TESTIMONIALS,
  WHY_HTDS_STRENGTHS,
  type PortfolioCategoryFilter,
  type PortfolioProject,
} from './data/htdsData';
import { OptimizedImage } from './components/OptimizedImage';
import { FabricationStudio3D } from './components/FabricationStudio3D';
import { PortfolioLightbox } from './components/PortfolioLightbox';
import { EnquiryForm } from './components/EnquiryForm';
import { Reveal } from './components/Reveal';

const NAV_LINKS = [
  { href: '#services', label: 'Services' },
  { href: '#workshop-3d', label: '3D Study' },
  { href: '#projects', label: 'Projects' },
  { href: '#team', label: 'Team' },
  { href: '#location', label: 'Location' },
] as const;

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePortfolioFilter, setActivePortfolioFilter] =
    useState<PortfolioCategoryFilter>('All Work');
  const [lightboxProject, setLightboxProject] = useState<PortfolioProject | null>(null);
  const [preselectedEnquiry, setPreselectedEnquiry] = useState<string | undefined>(
    undefined
  );

  const jumpToEnquiry = (enquiryType?: string) => {
    if (enquiryType) {
      setPreselectedEnquiry(enquiryType);
    }
    setMobileMenuOpen(false);
    const el = document.getElementById('enquiry');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const filteredProjects =
    activePortfolioFilter === 'All Work'
      ? PORTFOLIO_PROJECTS
      : PORTFOLIO_PROJECTS.filter((p) => p.category === activePortfolioFilter);

  const [pathway1, pathway2, pathway3, pathway4, pathway5] = SERVICE_PATHWAYS;

  return (
    <div className="min-h-screen bg-htds-alabaster text-htds-ink selection:bg-htds-corten/30 selection:text-htds-ink">
      {/* Skip to main content for keyboard accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-sm focus:bg-htds-obsidian focus:px-4 focus:py-2 focus:text-sm focus:text-htds-alabaster"
      >
        Skip to content
      </a>

      {/* TOP BAR CONTRACT: 1 row, strictly 3 zones (Brand | 5 single-line nav links | 1 primary CTA) */}
      <header className="sticky top-0 z-40 border-b border-htds-charcoal/12 bg-htds-alabaster/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-6 lg:h-[72px] lg:px-10">
          {/* Zone 1: Single-line HTDS Brand Mark */}
          <a
            href="#top"
            className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:rounded-sm"
            aria-label="HTDS Welding & Fabrications Ltd — Back to top"
          >
            <img
              src="/images/htds/logo-500w.webp"
              alt="HTDS Weld & Fab. Ltd"
              width={52}
              height={39}
              className="h-9 w-auto object-contain"
              loading="eager"
              decoding="async"
            />
            <span className="hidden font-display text-base font-semibold tracking-wide text-htds-charcoal sm:inline">
              HTDS Welding &amp; Fabrications
            </span>
          </a>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-sm font-medium text-htds-ink-muted md:flex"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-htds-ink after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:origin-left after:scale-x-0 after:bg-htds-corten-deep after:transition-transform hover:after:scale-x-100"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Drawer Toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => jumpToEnquiry()}
              className="hidden whitespace-nowrap shrink-0 rounded-sm bg-htds-charcoal px-4 py-2.5 text-xs font-semibold tracking-wide text-htds-alabaster transition-colors hover:bg-htds-obsidian sm:inline-flex"
            >
              Discuss Your Project
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-htds-charcoal/20 text-htds-charcoal transition-colors hover:border-htds-charcoal md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <div
          id="mobile-nav-drawer"
          className={`overflow-hidden border-t border-htds-charcoal/12 bg-htds-alabaster transition-all duration-200 md:hidden ${
            mobileMenuOpen ? 'max-h-[420px] opacity-100' : 'max-h-0 border-t-0 opacity-0'
          }`}
        >
          <div className="flex flex-col gap-1 px-6 py-4">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 text-base font-medium text-htds-ink border-b border-htds-charcoal/8"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-4 flex flex-col gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => jumpToEnquiry()}
                className="w-full rounded-sm bg-htds-charcoal px-4 py-3 text-sm font-semibold text-htds-alabaster"
              >
                Discuss Your Project
              </button>
              <a
                href={HTDS_CONTACT.phoneHref}
                className="inline-flex w-full items-center justify-center gap-2 rounded-sm border border-htds-charcoal/25 px-4 py-3 text-sm font-medium text-htds-ink"
              >
                <Phone className="h-4 w-4 text-htds-corten-deep" aria-hidden="true" />
                Call {HTDS_CONTACT.phoneDisplay}
              </a>
            </div>
          </div>
        </div>
      </header>

      <main id="main-content">
        {/* ============================================================
            SECTION 01 — HERO: SPECIALIST CAPABILITIES
        ============================================================ */}
        <section
          id="top"
          className="relative bg-htds-obsidian text-htds-alabaster"
          aria-labelledby="hero-heading"
        >
          <div className="mx-auto max-w-7xl px-6 pt-12 pb-12 lg:px-10 lg:pt-16 lg:pb-16">
            <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left Editorial Positioning */}
              <div className="flex flex-col justify-between lg:col-span-6 lg:py-4">
                <div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-htds-sand/85">
                    <span>Chichester, West Sussex</span>
                    <span aria-hidden="true">·</span>
                    <a
                      href={HTDS_CONTACT.phoneHref}
                      className="inline-flex items-center gap-1.5 font-mono text-htds-corten transition-colors hover:text-htds-sand"
                    >
                      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                      {HTDS_CONTACT.phoneDisplay}
                    </a>
                  </div>

                  <h1
                    id="hero-heading"
                    className="mt-5 font-display text-[clamp(2.4rem,4.3vw,3.9rem)] font-semibold leading-[1.05] tracking-tight text-htds-alabaster"
                  >
                    Architectural Metalwork. Specialist Fabrication. Built with Precision.
                  </h1>

                  <p className="mt-6 max-w-xl text-base leading-[1.7] text-htds-sand/90 sm:text-lg">
                    From bespoke architectural fabrications and custom metalwork to subcontract welding and industrial repairs, HTDS delivers practical, tailored solutions for projects across West Sussex and beyond.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => jumpToEnquiry()}
                      className="inline-flex items-center gap-2 whitespace-nowrap rounded-sm bg-htds-corten px-6 py-3.5 text-sm font-semibold text-htds-obsidian transition-colors hover:bg-htds-sand"
                    >
                      Discuss Your Project
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <a
                      href="#projects"
                      className="inline-flex items-center gap-2 whitespace-nowrap rounded-sm border border-htds-sand/30 px-6 py-3.5 text-sm font-medium text-htds-alabaster transition-colors hover:border-htds-corten hover:text-htds-corten"
                    >
                      Explore Our Work
                    </a>
                  </div>
                </div>

                {/* Quiet positioning statement */}
                <p className="mt-10 border-t border-htds-sand/15 pt-6 text-xs leading-relaxed tracking-wide text-htds-sand/75">
                  Specialist Welding. Bespoke Fabrication. Practical Engineering Solutions.
                </p>
              </div>

              {/* Right Dominant Focal Visual: Genuine HTDS Bespoke Arched Entry Gates (LCP Priority, Eager Loaded) */}
              <div className="relative lg:col-span-6">
                <div className="relative h-full min-h-[360px] overflow-hidden rounded-sm border border-htds-sand/15 sm:min-h-[460px] lg:min-h-[540px]">
                  <OptimizedImage
                    slug="bespoke-entry-gates"
                    alt="Bespoke arched geometric metal driveway gates and matching brick-pier lantern cages fabricated and installed by HTDS Welding & Fabrications Ltd"
                    has1500
                    preferHighRes
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="h-full w-full"
                    imgClassName="lg:h-full"
                  />
                  {/* Measured contrast scrim for crisp caption legibility */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-htds-obsidian/90 via-htds-obsidian/45 to-transparent p-5 sm:p-6">
                    <p className="text-xs font-medium text-htds-corten">
                      Completed Installation · Architectural Gates
                    </p>
                    <p className="mt-1 text-sm text-htds-alabaster/95">
                      Arched double entry gates with geometric latticework and custom pier lantern cages.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Full-width verifiable facts ledger below the hero split */}
            <div className="mt-12 grid grid-cols-1 gap-6 border-t border-htds-sand/15 pt-8 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="font-mono text-xs text-htds-corten">Experience</p>
                <p className="mt-1.5 font-display text-xl font-medium text-htds-alabaster">
                  30+ Years in Metalwork
                </p>
                <p className="mt-1 text-xs leading-relaxed text-htds-sand/75">
                  Led by Nick, from structural steelwork to bespoke architectural commissions.
                </p>
              </div>
              <div>
                <p className="font-mono text-xs text-htds-corten">Capability</p>
                <p className="mt-1.5 font-display text-xl font-medium text-htds-alabaster">
                  Bespoke to Industrial
                </p>
                <p className="mt-1 text-xs leading-relaxed text-htds-sand/75">
                  Gates, landscape features, subcontract welding, pipework and plant repair.
                </p>
              </div>
              <div>
                <p className="font-mono text-xs text-htds-corten">Delivery</p>
                <p className="mt-1.5 font-display text-xl font-medium text-htds-alabaster">
                  Design to Installation
                </p>
                <p className="mt-1 text-xs leading-relaxed text-htds-sand/75">
                  Practical guidance from initial discussion through workshop build and fitting.
                </p>
              </div>
              <div>
                <p className="font-mono text-xs text-htds-corten">Workshop</p>
                <p className="mt-1.5 font-display text-xl font-medium text-htds-alabaster">
                  Chichester &amp; Beyond
                </p>
                <p className="mt-1 text-xs leading-relaxed text-htds-sand/75">
                  Based at Manor Nurseries, Runcton, serving West Sussex and wider projects.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 02 — INTRODUCTION: WHAT HTDS DOES
        ============================================================ */}
        <section
          aria-labelledby="intro-heading"
          className="bg-htds-alabaster py-20 lg:py-28"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
              {/* Editorial Narrative + 3 Themes */}
              <Reveal className="lg:col-span-6">
                <p className="text-xs font-semibold tracking-wider text-htds-corten-deep">
                  What HTDS Does
                </p>
                <h2
                  id="intro-heading"
                  className="mt-3 font-display text-3xl font-semibold tracking-tight text-htds-ink sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
                >
                  From Complex Fabrication to One-Off Metalwork.
                </h2>
                <p className="mt-5 text-base leading-[1.7] text-htds-ink-muted">
                  HTDS Welding &amp; Fabrications Ltd is an independent metalworking business in Chichester, West Sussex. Founded by Nick — who brings over 30 years of hands-on experience starting in structural steelwork — the workshop handles architectural commissions, garden and residential fabrications, subcontract steelwork and practical industrial repairs.
                </p>

                {/* Three clear themes separated by crisp hairlines */}
                <div className="mt-10 divide-y divide-htds-charcoal/14 border-y border-htds-charcoal/14">
                  {INTRO_THEMES.map((theme) => (
                    <div key={theme.number} className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:gap-4">
                      <span className="font-mono text-xs font-medium text-htds-corten-deep sm:col-span-2 sm:pt-1">
                        {theme.number}.
                      </span>
                      <div className="sm:col-span-10">
                        <h3 className="font-display text-xl font-medium text-htds-ink">
                          {theme.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-htds-ink-muted">
                          {theme.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </Reveal>

              {/* Asymmetric Split Photography: Real Workshop Welding + Finished Architectural Pavilion */}
              <Reveal delay={0.08} className="grid grid-cols-1 gap-6 sm:grid-cols-12 lg:col-span-6">
                <div className="sm:col-span-12">
                  <OptimizedImage
                    slug="nick-work-2"
                    alt="Nick welding structural steel I-beam sections inside the HTDS fabrication workshop in Chichester"
                    has1500
                    sizes="(max-width: 1024px) 100vw, 48vw"
                    aspectClassName="aspect-[16/10]"
                    className="rounded-sm border border-htds-charcoal/12"
                  />
                  <p className="mt-2.5 text-xs text-htds-ink-muted">
                    Workshop steel fabrication · Structural I-beam assembly at The Boiler House, Chichester
                  </p>
                </div>

                <div className="sm:col-span-7">
                  <OptimizedImage
                    slug="red-barn-10"
                    alt="Completed arched weathered steel garden pergola framing a timber deck and fire bowl"
                    has1500
                    sizes="(max-width: 640px) 100vw, 30vw"
                    aspectClassName="aspect-[4/3]"
                    className="rounded-sm border border-htds-charcoal/12"
                  />
                </div>

                <div className="flex flex-col justify-between rounded-sm border border-htds-charcoal/12 bg-htds-linen p-6 sm:col-span-5">
                  <div>
                    <p className="font-mono text-xs text-htds-corten-deep">30+ Years</p>
                    <p className="mt-2 font-display text-2xl font-semibold text-htds-ink">
                      Hands-On Craftsmanship
                    </p>
                  </div>
                  <p className="mt-4 text-xs leading-relaxed text-htds-ink-muted">
                    From structural steel frames to weathered architectural features, every job is discussed and built directly with the workshop team.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 03 — SPECIALIST SERVICES (5 DISTINCT CUSTOMER PATHWAYS)
        ============================================================ */}
        <section
          id="services"
          aria-labelledby="services-heading"
          className="border-t border-htds-charcoal/12 bg-htds-linen py-20 lg:py-28"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            {/* Section Header */}
            <div className="flex flex-col justify-between gap-6 pb-12 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-wider text-htds-corten-deep">
                  Specialist Services
                </p>
                <h2
                  id="services-heading"
                  className="mt-3 font-display text-3xl font-semibold tracking-tight text-htds-ink sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
                >
                  Five Clear Pathways to the Right Metalwork Service.
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-htds-ink-muted">
                Whether you are commissioning bespoke architectural features for a property, seeking dependable subcontract fabrication or repairing worn industrial plant, start with the pathway that fits your project.
              </p>
            </div>

            {/* PATHWAY 01 — LARGE FEATURED ARCHITECTURAL & BESPOKE FABRICATION AREA */}
            <Reveal className="overflow-hidden rounded-sm border border-htds-charcoal/14 bg-htds-alabaster">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-6 lg:p-12">
                  <div>
                    <p className="font-mono text-xs font-medium text-htds-corten-deep">
                      Pathway {pathway1.number} · Flagship Capability
                    </p>
                    <h3 className="mt-2 font-display text-3xl font-semibold tracking-tight text-htds-ink sm:text-[2.15rem]">
                      {pathway1.title}
                    </h3>
                    <p className="mt-4 text-base leading-relaxed text-htds-ink-muted">
                      {pathway1.description}
                    </p>

                    <div className="mt-7 grid grid-cols-1 gap-5 border-t border-htds-charcoal/12 pt-6 sm:grid-cols-2">
                      <div>
                        <p className="text-xs font-semibold text-htds-ink">Who It Suits</p>
                        <p className="mt-1.5 text-xs leading-relaxed text-htds-ink-muted">
                          {pathway1.suitedFor}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-htds-ink">What It Solves</p>
                        <p className="mt-1.5 text-xs leading-relaxed text-htds-ink-muted">
                          {pathway1.problemAddressed}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 border-t border-htds-charcoal/12 pt-5">
                      <p className="text-xs font-semibold text-htds-ink">Included Services</p>
                      <ul className="mt-2.5 grid grid-cols-1 gap-y-1.5 gap-x-4 text-sm text-htds-ink-muted sm:grid-cols-2">
                        {pathway1.services.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span className="mt-2 h-1 w-1 shrink-0 bg-htds-corten-deep" aria-hidden="true" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-8 pt-2">
                    <button
                      type="button"
                      onClick={() => jumpToEnquiry(pathway1.enquiryType)}
                      className="inline-flex items-center gap-2 whitespace-nowrap rounded-sm bg-htds-charcoal px-6 py-3 text-sm font-semibold text-htds-alabaster transition-colors hover:bg-htds-obsidian"
                    >
                      {pathway1.ctaLabel}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Dual Architectural Photography Mosaic */}
                <div className="grid grid-cols-1 gap-3 bg-htds-linen/60 p-3 sm:grid-cols-2 lg:col-span-6 lg:grid-cols-1 lg:grid-rows-12">
                  <div className="lg:row-span-7">
                    <OptimizedImage
                      slug={pathway1.image.slug}
                      alt={pathway1.image.alt}
                      has1500={pathway1.image.has1500}
                      sizes="(max-width: 1024px) 100vw, 45vw"
                      aspectClassName="aspect-[16/10] lg:aspect-auto lg:h-full"
                      className="h-full rounded-sm"
                    />
                  </div>
                  {pathway1.secondaryImage && (
                    <div className="lg:row-span-5">
                      <OptimizedImage
                        slug={pathway1.secondaryImage.slug}
                        alt={pathway1.secondaryImage.alt}
                        has1500={pathway1.secondaryImage.has1500}
                        sizes="(max-width: 1024px) 100vw, 45vw"
                        aspectClassName="aspect-[16/10] lg:aspect-auto lg:h-full"
                        className="h-full rounded-sm"
                      />
                    </div>
                  )}
                </div>
              </div>
            </Reveal>

            {/* CONTRASTING INDUSTRIAL SERVICES BLOCK — PATHWAYS 02 & 03 */}
            <Reveal delay={0.05} className="mt-8 overflow-hidden rounded-sm bg-htds-iron text-htds-alabaster">
              <div className="grid grid-cols-1 divide-y divide-htds-sand/15 lg:grid-cols-12 lg:divide-y-0 lg:divide-x">
                {/* Pathway 02 — Subcontract Welding & Fabrication */}
                <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono text-xs text-htds-corten">
                        Pathway {pathway2.number} · Commercial &amp; Trade Support
                      </p>
                    </div>
                    <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-htds-alabaster sm:text-3xl">
                      {pathway2.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-htds-sand/90 sm:text-base">
                      {pathway2.description}
                    </p>
                    {pathway2.extraNote && (
                      <p className="mt-3 text-sm leading-relaxed text-htds-sand/75">
                        {pathway2.extraNote}
                      </p>
                    )}

                    <div className="mt-6">
                      <OptimizedImage
                        slug={pathway2.image.slug}
                        alt={pathway2.image.alt}
                        has1500={pathway2.image.has1500}
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        aspectClassName="aspect-[16/9]"
                        className="rounded-sm border border-htds-sand/15"
                      />
                    </div>

                    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <p className="text-xs font-semibold text-htds-alabaster">Services Covered</p>
                        <ul className="mt-2 space-y-1.5 text-xs text-htds-sand/85">
                          {pathway2.services.map((s) => (
                            <li key={s} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1 w-1 shrink-0 bg-htds-corten" aria-hidden="true" />
                              <span>{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-htds-alabaster">Suited For</p>
                        <p className="mt-2 text-xs leading-relaxed text-htds-sand/80">
                          {pathway2.suitedFor}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 border-t border-htds-sand/15 pt-6">
                    <button
                      type="button"
                      onClick={() => jumpToEnquiry(pathway2.enquiryType)}
                      className="inline-flex items-center gap-2 whitespace-nowrap rounded-sm bg-htds-corten px-5 py-3 text-sm font-semibold text-htds-obsidian transition-colors hover:bg-htds-sand"
                    >
                      {pathway2.ctaLabel}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Pathway 03 — Pipe Welding & Specialist Metalwork */}
                <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-5">
                  <div>
                    <p className="font-mono text-xs text-htds-corten">
                      Pathway {pathway3.number} · Specialist Metals
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-htds-alabaster sm:text-3xl">
                      {pathway3.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-htds-sand/90 sm:text-base">
                      {pathway3.description}
                    </p>
                    {pathway3.extraNote && (
                      <p className="mt-3 text-sm leading-relaxed text-htds-sand/75">
                        {pathway3.extraNote}
                      </p>
                    )}

                    <div className="mt-6">
                      <OptimizedImage
                        slug={pathway3.image.slug}
                        alt={pathway3.image.alt}
                        has1500={pathway3.image.has1500}
                        sizes="(max-width: 1024px) 100vw, 35vw"
                        aspectClassName="aspect-[4/3]"
                        className="rounded-sm border border-htds-sand/15"
                      />
                    </div>

                    <div className="mt-6 space-y-4">
                      <div>
                        <p className="text-xs font-semibold text-htds-alabaster">Services Covered</p>
                        <ul className="mt-2 grid grid-cols-1 gap-1.5 text-xs text-htds-sand/85 sm:grid-cols-2 lg:grid-cols-1">
                          {pathway3.services.map((s) => (
                            <li key={s} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1 w-1 shrink-0 bg-htds-corten" aria-hidden="true" />
                              <span>{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-htds-alabaster">Suited For</p>
                        <p className="mt-1.5 text-xs leading-relaxed text-htds-sand/80">
                          {pathway3.suitedFor}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 border-t border-htds-sand/15 pt-6">
                    <button
                      type="button"
                      onClick={() => jumpToEnquiry(pathway3.enquiryType)}
                      className="inline-flex items-center gap-2 whitespace-nowrap rounded-sm border border-htds-sand/30 px-5 py-3 text-sm font-medium text-htds-alabaster transition-colors hover:border-htds-corten hover:text-htds-corten"
                    >
                      {pathway3.ctaLabel}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* SUPPORTING PATHWAYS 04 & 05 — ASYMMETRIC 7 / 5 SPLIT */}
            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Pathway 04 — Industrial Repair, Hardfacing & Engineering */}
              <Reveal className="flex flex-col justify-between rounded-sm border border-htds-charcoal/14 bg-htds-alabaster p-7 sm:p-9 lg:col-span-7">
                <div>
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-12">
                    <div className="sm:col-span-7">
                      <p className="font-mono text-xs font-medium text-htds-corten-deep">
                        Pathway {pathway4.number} · Maintenance &amp; Protection
                      </p>
                      <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-htds-ink sm:text-[1.85rem]">
                        {pathway4.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-htds-ink-muted">
                        {pathway4.description}
                      </p>
                      <p className="mt-3 rounded-sm border border-htds-charcoal/12 bg-htds-linen px-4 py-3 text-xs leading-relaxed text-htds-ink">
                        <span className="font-semibold">What is hardfacing?</span>{' '}
                        {pathway4.extraNote}
                      </p>
                    </div>
                    <div className="sm:col-span-5">
                      <OptimizedImage
                        slug={pathway4.image.slug}
                        alt={pathway4.image.alt}
                        has1500={pathway4.image.has1500}
                        sizes="(max-width: 640px) 100vw, 25vw"
                        aspectClassName="aspect-[3/4] sm:h-full"
                        className="h-full rounded-sm border border-htds-charcoal/10"
                      />
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-5 border-t border-htds-charcoal/12 pt-5 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold text-htds-ink">Related Services</p>
                      <ul className="mt-2 space-y-1 text-xs text-htds-ink-muted">
                        {pathway4.services.map((s) => (
                          <li key={s} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1 w-1 shrink-0 bg-htds-corten-deep" aria-hidden="true" />
                            <span>{s}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-htds-ink">Typical Customers</p>
                      <p className="mt-2 text-xs leading-relaxed text-htds-ink-muted">
                        {pathway4.suitedFor}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-7 pt-2">
                  <button
                    type="button"
                    onClick={() => jumpToEnquiry(pathway4.enquiryType)}
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-sm bg-htds-charcoal px-5 py-3 text-sm font-semibold text-htds-alabaster transition-colors hover:bg-htds-obsidian"
                  >
                    {pathway4.ctaLabel}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </Reveal>

              {/* Pathway 05 — Metal Finishing & Training */}
              <Reveal delay={0.08} className="flex flex-col justify-between rounded-sm border border-htds-charcoal/14 bg-htds-sand/35 p-7 sm:p-9 lg:col-span-5">
                <div>
                  <p className="font-mono text-xs font-medium text-htds-corten-deep">
                    Pathway {pathway5.number} · Surface Craft &amp; Skills
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-htds-ink sm:text-[1.85rem]">
                    {pathway5.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-htds-ink-muted">
                    {pathway5.description}
                  </p>

                  <div className="mt-5">
                    <OptimizedImage
                      slug={pathway5.image.slug}
                      alt={pathway5.image.alt}
                      has1500={pathway5.image.has1500}
                      sizes="(max-width: 1024px) 100vw, 35vw"
                      aspectClassName="aspect-[16/10]"
                      className="rounded-sm border border-htds-charcoal/12"
                    />
                  </div>

                  <div className="mt-5 border-t border-htds-charcoal/14 pt-4">
                    <p className="text-xs font-semibold text-htds-ink">Services Covered</p>
                    <p className="mt-1.5 text-sm text-htds-ink-muted">
                      {pathway5.services.join(' · ')}
                    </p>
                    <p className="mt-3 text-xs leading-relaxed text-htds-ink-muted">
                      {pathway5.suitedFor}
                    </p>
                  </div>
                </div>

                <div className="mt-7 pt-2">
                  <button
                    type="button"
                    onClick={() => jumpToEnquiry(pathway5.enquiryType)}
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-sm border border-htds-charcoal bg-transparent px-5 py-3 text-sm font-semibold text-htds-ink transition-colors hover:bg-htds-charcoal hover:text-htds-alabaster"
                  >
                    {pathway5.ctaLabel}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ============================================================
            INTERACTIVE 3D FABRICATION & FINISH STUDY (THREE.JS STUDIO)
        ============================================================ */}
        <FabricationStudio3D onEnquireFromStudy={(type) => jumpToEnquiry(type)} />

        {/* ============================================================
            SECTION 04 — FEATURED PROJECTS & FABRICATION PORTFOLIO
        ============================================================ */}
        <section
          id="projects"
          aria-labelledby="portfolio-heading"
          className="bg-htds-alabaster py-20 lg:py-28"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="flex flex-col justify-between gap-6 border-b border-htds-charcoal/14 pb-8 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-wider text-htds-corten-deep">
                  Fabrication Portfolio
                </p>
                <h2
                  id="portfolio-heading"
                  className="mt-3 font-display text-3xl font-semibold tracking-tight text-htds-ink sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
                >
                  Genuine Metalwork. Photographed in the Workshop &amp; Installed on Site.
                </h2>
              </div>

              {/* Interactive Category Filter Segmented Control */}
              <div
                role="tablist"
                aria-label="Filter fabrication portfolio"
                className="flex flex-wrap items-center gap-1 rounded-sm border border-htds-charcoal/14 bg-htds-linen p-1"
              >
                {PORTFOLIO_CATEGORIES.map((category) => {
                  const selected = activePortfolioFilter === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActivePortfolioFilter(category)}
                      className={`whitespace-nowrap shrink-0 rounded-sm px-3 py-2 text-xs font-medium transition-colors ${
                        selected
                          ? 'bg-htds-charcoal text-htds-alabaster'
                          : 'text-htds-ink-muted hover:text-htds-ink'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Asymmetric Editorial Portfolio Grid (Thumbnails 750w lazy; Lightbox loads 1500w on demand) */}
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-12">
              {filteredProjects.map((project, idx) => {
                // Asymmetric editorial rhythm when viewing All Work
                let spanClass = 'md:col-span-6';
                let aspectClass = 'aspect-[4/3]';
                if (activePortfolioFilter === 'All Work') {
                  if (idx === 0) {
                    spanClass = 'md:col-span-7';
                    aspectClass = 'aspect-[16/10]';
                  } else if (idx === 1) {
                    spanClass = 'md:col-span-5';
                    aspectClass = 'aspect-[4/3] md:aspect-[4/3.65]';
                  } else if (idx === 2) {
                    spanClass = 'md:col-span-5';
                    aspectClass = 'aspect-[4/3]';
                  } else if (idx === 3) {
                    spanClass = 'md:col-span-7';
                    aspectClass = 'aspect-[16/10]';
                  } else if (idx === 4 || idx === 7) {
                    spanClass = 'md:col-span-4';
                    aspectClass = 'aspect-[4/4.6]';
                  } else {
                    spanClass = 'md:col-span-4';
                    aspectClass = 'aspect-[4/3.4]';
                  }
                } else {
                  spanClass = idx === 0 && filteredProjects.length > 2 ? 'md:col-span-7' : 'md:col-span-5';
                  if (idx > 1) spanClass = 'md:col-span-6';
                  aspectClass = 'aspect-[4/3]';
                }

                const photoCount = 1 + (project.additionalImages?.length || 0);

                return (
                  <article
                    key={project.id}
                    className={`group flex flex-col justify-between overflow-hidden rounded-sm border border-htds-charcoal/12 bg-white transition-colors hover:border-htds-corten ${spanClass}`}
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxProject(project)}
                      className="block w-full text-left focus-visible:outline-none"
                      aria-label={`Inspect ${project.title} in high-resolution lightbox`}
                    >
                      <div className="relative overflow-hidden">
                        <OptimizedImage
                          slug={project.mainImage.slug}
                          alt={project.mainImage.alt}
                          has1500={false}
                          sizes="(max-width: 768px) 100vw, 50vw"
                          aspectClassName={aspectClass}
                          imgClassName="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                        />
                        <div className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-sm bg-htds-obsidian/85 px-2.5 py-1.5 text-[11px] font-medium text-htds-alabaster opacity-90 transition-opacity group-hover:opacity-100">
                          <Expand className="h-3.5 w-3.5 text-htds-corten" aria-hidden="true" />
                          <span>
                            {photoCount > 1 ? `Inspect · ${photoCount} Photos` : 'Inspect'}
                          </span>
                        </div>
                      </div>

                      <div className="p-5 sm:p-6">
                        <p className="text-xs font-medium text-htds-corten-deep">
                          {project.category}
                        </p>
                        <h3 className="mt-1.5 font-display text-xl font-semibold tracking-tight text-htds-ink group-hover:text-htds-corten-deep transition-colors sm:text-2xl">
                          {project.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-htds-ink-muted">
                          {project.summary}
                        </p>
                      </div>
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 05 — WHY WORK WITH HTDS? (VERIFIED CHARCOAL #444139 BAND)
        ============================================================ */}
        <section
          aria-labelledby="why-htds-heading"
          className="bg-htds-charcoal py-20 text-htds-alabaster lg:py-28"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
              {/* Left Sticky Anchor + Close-Up Detail Photography */}
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold tracking-wider text-htds-corten">
                  Why Work With HTDS?
                </p>
                <h2
                  id="why-htds-heading"
                  className="mt-3 font-display text-3xl font-semibold tracking-tight text-htds-alabaster sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
                >
                  Practical Experience. Direct Communication. Built Properly.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-htds-sand/90 sm:text-base">
                  Customers choose HTDS because they speak directly with an experienced fabricator who understands both structural demands and architectural finish.
                </p>

                <div className="mt-8 grid grid-cols-2 gap-4">
                  <OptimizedImage
                    slug="red-barn-14"
                    alt="Close-up weld and texture detail of weathered steel ribs on a bespoke garden structure"
                    has1500
                    sizes="(max-width: 1024px) 50vw, 20vw"
                    aspectClassName="aspect-[3/4]"
                    className="rounded-sm border border-htds-sand/20"
                  />
                  <OptimizedImage
                    slug="htds-1"
                    alt="Detail looking up the tapered weathered steel obelisk toward its welded finial sphere"
                    has1500
                    sizes="(max-width: 1024px) 50vw, 20vw"
                    aspectClassName="aspect-[3/4]"
                    className="rounded-sm border border-htds-sand/20"
                  />
                </div>
              </div>

              {/* Right 5-Point Architectural Ledger */}
              <div className="divide-y divide-htds-sand/20 border-y border-htds-sand/20 lg:col-span-7">
                {WHY_HTDS_STRENGTHS.map((item) => (
                  <Reveal key={item.number} className="grid grid-cols-1 gap-2 py-7 sm:grid-cols-12 sm:gap-6">
                    <span className="font-mono text-sm font-medium text-htds-corten sm:col-span-2 sm:pt-1">
                      {item.number}.
                    </span>
                    <div className="sm:col-span-10">
                      <h3 className="font-display text-2xl font-medium tracking-tight text-htds-alabaster">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-htds-sand/85 sm:text-base">
                        {item.description}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 06 — MEET THE TEAM
        ============================================================ */}
        <section
          id="team"
          aria-labelledby="team-heading"
          className="bg-htds-alabaster py-20 lg:py-28"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="flex flex-col justify-between gap-4 border-b border-htds-charcoal/14 pb-8 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-wider text-htds-corten-deep">
                  Meet the Team
                </p>
                <h2
                  id="team-heading"
                  className="mt-3 font-display text-3xl font-semibold tracking-tight text-htds-ink sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
                >
                  The Real People Behind Every Weld &amp; Commission.
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-htds-ink-muted">
                When you call or email HTDS, you speak with an independent, family-backed Chichester workshop team — not a call centre.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
              {TEAM_MEMBERS.map((member, index) => {
                const isOwner = index === 0;
                return (
                  <Reveal
                    key={member.name}
                    delay={index * 0.06}
                    className={`flex flex-col overflow-hidden rounded-sm border bg-white ${
                      isOwner
                        ? 'border-htds-corten/60'
                        : 'border-htds-charcoal/14'
                    }`}
                  >
                    <OptimizedImage
                      slug={member.image.slug}
                      alt={member.image.alt}
                      has1500={false}
                      sizes="(max-width: 1024px) 100vw, 33vw"
                      aspectClassName="aspect-[4/4.3]"
                      objectPosition="object-top"
                    />
                    <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                      <div>
                        <p className="text-xs font-semibold text-htds-corten-deep">
                          {member.role}
                        </p>
                        <h3 className="mt-1 font-display text-2xl font-semibold text-htds-ink sm:text-3xl">
                          {member.name}
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-htds-ink-muted">
                          {member.summary}
                        </p>
                      </div>

                      {member.highlights && member.highlights.length > 0 && (
                        <ul className="mt-5 space-y-1.5 border-t border-htds-charcoal/12 pt-4 text-xs text-htds-ink">
                          {member.highlights.map((h) => (
                            <li key={h} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1 w-1 shrink-0 bg-htds-corten-deep" aria-hidden="true" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 07 — OUR APPROACH
        ============================================================ */}
        <section
          id="approach"
          aria-labelledby="approach-heading"
          className="border-t border-htds-charcoal/12 bg-htds-linen py-20 lg:py-28"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-htds-corten-deep">
                Our Approach
              </p>
              <h2
                id="approach-heading"
                className="mt-3 font-display text-3xl font-semibold tracking-tight text-htds-ink sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
              >
                From Initial Idea to Completed Metalwork.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-htds-ink-muted sm:text-base">
                Every fabrication brief is different. We keep the process straightforward and transparent from first conversation through workshop build and handover.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {APPROACH_STEPS.map((step, idx) => (
                <Reveal
                  key={step.number}
                  delay={idx * 0.05}
                  className="flex flex-col justify-between overflow-hidden rounded-sm border border-htds-charcoal/14 bg-htds-alabaster"
                >
                  <OptimizedImage
                    slug={step.image.slug}
                    alt={step.image.alt}
                    has1500={false}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    aspectClassName="aspect-[16/10]"
                  />
                  <div className="flex flex-1 flex-col p-6">
                    <span className="font-mono text-xs font-medium text-htds-corten-deep">
                      Step {step.number}
                    </span>
                    <h3 className="mt-2 font-display text-xl font-semibold text-htds-ink">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-htds-ink-muted">
                      {step.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 08 — CUSTOMER TESTIMONIALS (VERIFIED SLATE-TEAL #496569 BAND)
        ============================================================ */}
        <section
          aria-labelledby="testimonials-heading"
          className="bg-htds-slate py-20 text-htds-alabaster lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="max-w-xl">
              <p className="text-xs font-semibold tracking-wider text-htds-sand">
                Customer Feedback
              </p>
              <h2
                id="testimonials-heading"
                className="mt-2 font-display text-3xl font-semibold tracking-tight text-htds-alabaster sm:text-4xl"
              >
                Trusted by Trade Specialists &amp; Private Clients.
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Primary attributable trade testimonial (Ed Johnson — verified on official /services page) */}
              <figure className="flex flex-col justify-between rounded-sm border border-htds-sand/25 bg-htds-obsidian/22 p-8 sm:p-10 lg:col-span-7">
                <blockquote className="font-display text-2xl font-normal leading-snug tracking-tight text-htds-alabaster sm:text-[1.75rem]">
                  “{VERIFIED_TESTIMONIALS[0].quote}”
                </blockquote>
                <figcaption className="mt-8 border-t border-htds-sand/20 pt-5">
                  <p className="text-sm font-semibold text-htds-alabaster">
                    {VERIFIED_TESTIMONIALS[0].author}
                  </p>
                  <p className="mt-0.5 text-xs text-htds-sand/85">
                    {VERIFIED_TESTIMONIALS[0].context}
                  </p>
                </figcaption>
              </figure>

              {/* Secondary verified Google Review from official homepage */}
              <figure className="flex flex-col justify-between rounded-sm border border-htds-sand/25 bg-htds-obsidian/14 p-8 sm:p-10 lg:col-span-5">
                <blockquote className="font-display text-xl font-normal leading-snug tracking-tight text-htds-alabaster sm:text-2xl">
                  “{VERIFIED_TESTIMONIALS[1].quote}”
                </blockquote>
                <figcaption className="mt-8 border-t border-htds-sand/20 pt-5">
                  <p className="text-sm font-semibold text-htds-alabaster">
                    {VERIFIED_TESTIMONIALS[1].author}
                  </p>
                  <p className="mt-0.5 text-xs text-htds-sand/85">
                    {VERIFIED_TESTIMONIALS[1].context}
                  </p>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 09 — LOCATION & SERVICE AREA
        ============================================================ */}
        <section
          id="location"
          aria-labelledby="location-heading"
          className="border-b border-htds-charcoal/12 bg-htds-alabaster py-20 lg:py-28"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
              <div className="flex flex-col justify-between lg:col-span-6">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-htds-corten-deep">
                    Workshop Location &amp; Service Area
                  </p>
                  <h2
                    id="location-heading"
                    className="mt-3 font-display text-3xl font-semibold tracking-tight text-htds-ink sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
                  >
                    Based in Chichester. Working Across West Sussex and Beyond.
                  </h2>
                  <p className="mt-5 text-base leading-relaxed text-htds-ink-muted">
                    Our fabrication workshop is located at Manor Nurseries in Runcton, just outside Chichester in West Sussex. While much of our work takes place locally across West Sussex, we are happy to discuss and undertake projects further afield.
                  </p>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-6 rounded-sm border border-htds-charcoal/14 bg-htds-linen p-6 sm:grid-cols-2 sm:p-8">
                  <div>
                    <p className="flex items-center gap-2 text-xs font-semibold text-htds-ink">
                      <MapPin className="h-4 w-4 text-htds-corten-deep" aria-hidden="true" />
                      Workshop Address
                    </p>
                    <address className="mt-3 space-y-0.5 text-sm not-italic leading-relaxed text-htds-ink-muted">
                      {HTDS_CONTACT.addressLines.map((line) => (
                        <div key={line}>{line}</div>
                      ))}
                    </address>
                  </div>

                  <div className="flex flex-col justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold text-htds-ink">Direct Contact</p>
                      <div className="mt-3 space-y-2 text-sm">
                        <a
                          href={HTDS_CONTACT.phoneHref}
                          className="flex items-center gap-2 font-mono font-medium text-htds-ink transition-colors hover:text-htds-corten-deep"
                        >
                          <Phone className="h-4 w-4 text-htds-corten-deep" aria-hidden="true" />
                          {HTDS_CONTACT.phoneDisplay}
                        </a>
                        <a
                          href={HTDS_CONTACT.emailHref}
                          className="flex items-center gap-2 break-all text-htds-ink-muted transition-colors hover:text-htds-ink"
                        >
                          <Mail className="h-4 w-4 shrink-0 text-htds-corten-deep" aria-hidden="true" />
                          {HTDS_CONTACT.email}
                        </a>
                      </div>
                    </div>

                    <a
                      href={HTDS_CONTACT.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-htds-charcoal underline underline-offset-4 transition-colors hover:text-htds-corten-deep"
                    >
                      Open Workshop Location in Google Maps
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Genuine HTDS Workshop & Manor Nurseries Glasshouse Context Photo */}
              <div className="lg:col-span-6">
                <div className="h-full overflow-hidden rounded-sm border border-htds-charcoal/14">
                  <OptimizedImage
                    slug="planters-06"
                    alt="Bespoke square weathered steel planter fabricated by HTDS photographed inside the glasshouse at Manor Nurseries, Chichester"
                    has1500
                    sizes="(max-width: 1024px) 100vw, 48vw"
                    aspectClassName="aspect-[4/3] lg:aspect-auto lg:h-full"
                    className="h-full"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 10 — PROJECT ENQUIRY & CONTACT
        ============================================================ */}
        <section
          id="enquiry"
          aria-labelledby="enquiry-heading"
          className="bg-htds-linen py-20 lg:py-28"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
              {/* Left Direct Contact Summary */}
              <div className="flex flex-col justify-between lg:col-span-5">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-htds-corten-deep">
                    Project Enquiry &amp; Contact
                  </p>
                  <h2
                    id="enquiry-heading"
                    className="mt-3 font-display text-3xl font-semibold tracking-tight text-htds-ink sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
                  >
                    Tell Us What You Need Made, Repaired or Fabricated.
                  </h2>
                  <p className="mt-5 text-base leading-relaxed text-htds-ink-muted">
                    Whether you’re planning a bespoke metalwork project, need subcontract welding support or have an industrial repair requirement, get in touch with HTDS to discuss the details.
                  </p>

                  <div className="mt-8 space-y-5 border-t border-htds-charcoal/14 pt-8">
                    <div>
                      <p className="text-xs font-medium text-htds-ink-muted">Telephone</p>
                      <a
                        href={HTDS_CONTACT.phoneHref}
                        className="mt-1 inline-flex items-center gap-2 font-display text-2xl font-semibold tracking-wide text-htds-ink transition-colors hover:text-htds-corten-deep"
                      >
                        {HTDS_CONTACT.phoneDisplay}
                      </a>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-htds-ink-muted">Email</p>
                      <a
                        href={HTDS_CONTACT.emailHref}
                        className="mt-1 inline-block break-all text-base font-medium text-htds-ink underline decoration-htds-charcoal/30 underline-offset-4 transition-colors hover:text-htds-corten-deep"
                      >
                        {HTDS_CONTACT.email}
                      </a>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-htds-ink-muted">Workshop</p>
                      <p className="mt-1 text-sm leading-relaxed text-htds-ink">
                        The Boiler House, Manor Nurseries, Lagness Road, Runcton, Chichester, West Sussex, PO20 1LJ
                      </p>
                    </div>
                  </div>
                </div>

                {/* Recent Work Channels */}
                <div className="mt-10 border-t border-htds-charcoal/14 pt-6">
                  <p className="text-xs font-semibold text-htds-ink">Follow Workshop Updates</p>
                  <div className="mt-3 flex flex-wrap items-center gap-5 text-sm font-medium text-htds-ink-muted">
                    <a
                      href={HTDS_CONTACT.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 transition-colors hover:text-htds-ink"
                    >
                      Instagram
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <a
                      href={HTDS_CONTACT.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 transition-colors hover:text-htds-ink"
                    >
                      Facebook
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Right Structured Enquiry Form */}
              <div className="lg:col-span-7">
                <EnquiryForm preselectedEnquiryType={preselectedEnquiry} />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ============================================================
          SECTION 11 — FOOTER
      ============================================================ */}
      <footer className="bg-htds-obsidian text-htds-sand">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
          <div className="grid grid-cols-1 gap-10 border-b border-htds-sand/15 pb-12 sm:grid-cols-2 lg:grid-cols-12">
            {/* Brand & Brief */}
            <div className="lg:col-span-4">
              <a href="#top" className="inline-flex items-center gap-3">
                <img
                  src="/images/htds/logo-500w.webp"
                  alt="HTDS Weld & Fab. Ltd"
                  width={56}
                  height={42}
                  className="h-10 w-auto brightness-0 invert opacity-90"
                  loading="lazy"
                />
                <span className="font-display text-lg font-semibold tracking-wide text-htds-alabaster">
                  HTDS Welding &amp; Fabrications Ltd
                </span>
              </a>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-htds-sand/75">
                Independent welding, architectural metalwork, bespoke fabrication and practical engineering solutions from our Chichester, West Sussex workshop.
              </p>
              <div className="mt-5 flex items-center gap-5 text-xs font-medium text-htds-sand/85">
                <a
                  href={HTDS_CONTACT.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-htds-corten"
                >
                  Facebook
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href={HTDS_CONTACT.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-htds-corten"
                >
                  Instagram
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Service Pathways */}
            <div className="lg:col-span-3">
              <p className="font-display text-sm font-semibold tracking-wider text-htds-alabaster">
                Services
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-htds-sand/75">
                {SERVICE_PATHWAYS.map((pathway) => (
                  <li key={pathway.id}>
                    <button
                      type="button"
                      onClick={() => jumpToEnquiry(pathway.enquiryType)}
                      className="text-left transition-colors hover:text-htds-corten"
                    >
                      {pathway.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Navigation */}
            <div className="lg:col-span-2">
              <p className="font-display text-sm font-semibold tracking-wider text-htds-alabaster">
                Explore
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-htds-sand/75">
                <li>
                  <a href="#services" className="transition-colors hover:text-htds-corten">
                    Services
                  </a>
                </li>
                <li>
                  <a href="#workshop-3d" className="transition-colors hover:text-htds-corten">
                    3D Fabrication Study
                  </a>
                </li>
                <li>
                  <a href="#projects" className="transition-colors hover:text-htds-corten">
                    Portfolio
                  </a>
                </li>
                <li>
                  <a href="#team" className="transition-colors hover:text-htds-corten">
                    Meet the Team
                  </a>
                </li>
                <li>
                  <a href="#approach" className="transition-colors hover:text-htds-corten">
                    Our Approach
                  </a>
                </li>
                <li>
                  <a href="#enquiry" className="transition-colors hover:text-htds-corten">
                    Project Enquiry
                  </a>
                </li>
              </ul>
            </div>

            {/* Contact & Chichester Location */}
            <div className="lg:col-span-3">
              <p className="font-display text-sm font-semibold tracking-wider text-htds-alabaster">
                Contact &amp; Workshop
              </p>
              <div className="mt-4 space-y-2.5 text-sm text-htds-sand/80">
                <p>
                  <a
                    href={HTDS_CONTACT.phoneHref}
                    className="font-mono text-htds-corten transition-colors hover:text-htds-alabaster"
                  >
                    {HTDS_CONTACT.phoneDisplay}
                  </a>
                </p>
                <p>
                  <a
                    href={HTDS_CONTACT.emailHref}
                    className="break-all transition-colors hover:text-htds-alabaster"
                  >
                    {HTDS_CONTACT.email}
                  </a>
                </p>
                <address className="pt-1 text-xs not-italic leading-relaxed text-htds-sand/65">
                  The Boiler House, Manor Nurseries
                  <br />
                  Lagness Road, Runcton
                  <br />
                  Chichester, West Sussex, PO20 1LJ
                </address>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 pt-8 text-xs text-htds-sand/60 sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} HTDS Welding &amp; Fabrications Ltd. All rights reserved.</p>
            <p>Chichester, West Sussex, United Kingdom</p>
          </div>
        </div>
      </footer>

      {/* High-Resolution Portfolio Lightbox */}
      <PortfolioLightbox
        project={lightboxProject}
        onClose={() => setLightboxProject(null)}
        onEnquire={(type) => jumpToEnquiry(type)}
      />
    </div>
  );
}
