import { unstable_cache } from "next/cache";
import { prisma } from "./db";

export const getLayoutMetadata = unstable_cache(
  async () => {
    const [seo, company] = await Promise.all([
      prisma.pageSeo.findUnique({ where: { pageSlug: "home" } }),
      prisma.companyInfo.findFirst(),
    ]);
    return { seo, company };
  },
  ["layout-metadata"],
  { revalidate: 3600 }
);

export const getNavbarData = unstable_cache(
  async () => {
    const [navItems, companyInfo] = await Promise.all([
      prisma.navigationItem.findMany({
        where: { isActive: true, section: "main", parentId: null },
        include: {
          children: {
            where: { isActive: true },
            include: {
              children: {
                where: { isActive: true },
                orderBy: { sortOrder: "asc" },
              },
            },
            orderBy: { sortOrder: "asc" },
          },
        },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.companyInfo.findFirst(),
    ]);

    // Inject Mock Tests link if not already present in DB
    const hasMockTests = navItems.some((n) => n.href === "/mock-tests");
    if (!hasMockTests) {
      const worldMapIdx = navItems.findIndex(
        (n) => n.href === "/map" || n.label === "World Map"
      );
      const mockTestsItem = {
        id: "mock-tests-nav",
        label: "Mock Tests",
        href: "/mock-tests",
        icon: "BookOpen",
        description: "Practice full-length mock exams",
        isMega: false,
        megaGroupTitle: null,
        featuredTitle: null,
        featuredItems: [],
        target: "_self",
        section: "main",
        sortOrder: worldMapIdx >= 0 ? navItems[worldMapIdx].sortOrder + 1 : 98,
        isActive: true,
        parentId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        children: [],
      } as (typeof navItems)[number];

      if (worldMapIdx >= 0) {
        navItems.splice(worldMapIdx + 1, 0, mockTestsItem);
      } else {
        navItems.push(mockTestsItem);
      }
    }

    // Inject Resume Builder link if not already present in DB
    const hasResumeBuilder = navItems.some(
      (n) => n.href === "/resume-builder"
    );
    if (!hasResumeBuilder) {
      // Find World Map index to insert right after it
      const worldMapIdx = navItems.findIndex(
        (n) => n.href === "/map" || n.label === "World Map"
      );
      const resumeBuilderItem = {
        id: "resume-builder-nav",
        label: "Resume Builder",
        href: "/resume-builder",
        icon: "Briefcase",
        description: "Build ATS-ready resumes",
        isMega: false,
        megaGroupTitle: null,
        featuredTitle: null,
        featuredItems: [],
        target: "_self",
        section: "main",
        sortOrder: worldMapIdx >= 0 ? navItems[worldMapIdx].sortOrder + 1 : 99,
        isActive: true,
        parentId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        children: [],
      } as (typeof navItems)[number];

      if (worldMapIdx >= 0) {
        navItems.splice(worldMapIdx + 1, 0, resumeBuilderItem);
      } else {
        navItems.push(resumeBuilderItem);
      }
    }

    return {
      navItems,
      logo: companyInfo?.logo || "/images/mayra-logo.png",
      siteName: companyInfo?.name || "Mayra International",
    };
  },
  ["navbar-data"],
  { revalidate: 3600 }
);

export const getFooterData = unstable_cache(
  async () => {
    const [
      companyInfo,
      footerSections,
      socialLinks,
      legalLinks,
      trustBadges,
      appDownloads,
    ] = await Promise.all([
      prisma.companyInfo.findFirst(),
      prisma.footerSection.findMany({
        where: { isActive: true },
        include: {
          links: { where: { isActive: true }, orderBy: { sortOrder: "asc" } },
        },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.socialLink.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
      prisma.legalLink.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
      prisma.trustBadge.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
      prisma.appDownloadLink.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    ]);

    const defaultAddress =
      "Office No 613, 6th Floor, Satra Plaza, Palm Beach Road, Phase 2, Sector 19D, Vashi, Navi Mumbai 400703, Maharashtra";
    const defaultTagline =
      "Education consultancy in Vashi, Navi Mumbai. Helping students choose the right college, exam and career since 2015.";

    const company = {
      name: "Mayra International",
      tagline: defaultTagline,
      email: "info@mayrainternational.com",
      phone: "+91 7506799678",
      phoneLabel: "",
      address: defaultAddress,
      footerLogo: "/images/mayra-logo.png",
      copyrightText: "Mayra International",
      foundedYear: 2015,
      ...companyInfo,
    };

    // Guard against stale legacy content from older CMS seeds.
    if (!company.address || /bangalore,\s*india/i.test(company.address)) {
      company.address = defaultAddress;
    }
    if (!company.email || /@mayra\.in$/i.test(company.email)) {
      company.email = "info@mayrainternational.com";
    }
    if (!company.name || /\b(?:myra|mayra)\s+india\b/i.test(company.name)) {
      company.name = "Mayra International";
    }
    if (!company.copyrightText || /\b(?:myra|mayra)\s+india\b/i.test(company.copyrightText)) {
      company.copyrightText = "Mayra International";
    }
    // Unsubstantiated superlatives ("most trusted") are replaced with the factual default.
    if (!company.tagline || /since\s+2020|most trusted/i.test(company.tagline)) {
      company.tagline = defaultTagline;
    }
    if (!company.foundedYear || company.foundedYear === 2020) {
      company.foundedYear = 2015;
    }

    // Guard against fake/placeholder phone numbers
    if (!company.phone || /1800-?123-?4567/i.test(company.phone)) {
      company.phone = "+91 7506799678";
    }

    // Filter out unverified trust badges (ISO 27001 not certified)
    const filteredBadges = trustBadges.filter(
      (b) => !/ISO\s*27001/i.test(b.label)
    );

    // Filter out dead app download links (no app published yet)
    const filteredAppDownloads = appDownloads.filter(
      (a) => a.url && a.url !== "#"
    );

    // Deduplicate footer section links by href within each section
    for (const section of footerSections) {
      const seen = new Set<string>();
      section.links = section.links.filter((link) => {
        if (seen.has(link.href)) return false;
        seen.add(link.href);
        return true;
      });
    }

    // Deduplicate legal links by label
    const seenLegal = new Set<string>();
    const dedupedLegalLinks = legalLinks.filter((link) => {
      if (seenLegal.has(link.label)) return false;
      seenLegal.add(link.label);
      return true;
    });

    // Ensure Mock Tests exists in a footer quick-links style section
    const hasFooterMockTests = footerSections.some((section) =>
      section.links.some((link) => link.href === "/mock-tests")
    );

    if (!hasFooterMockTests) {
      const preferredSection =
        footerSections.find((section) => /quick\s*links?/i.test(section.title)) ||
        footerSections.find((section) => /resources?|links?/i.test(section.title)) ||
        footerSections[0];

      if (preferredSection) {
        preferredSection.links.push({
          id: "footer-link-mock-tests",
          label: "Mock Tests",
          href: "/mock-tests",
          sectionId: preferredSection.id,
          sortOrder: preferredSection.links.length + 1,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      } else {
        footerSections.push({
          id: "footer-section-quick-links",
          title: "Quick Links",
          sortOrder: 999,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          links: [
            {
              id: "footer-link-mock-tests",
              label: "Mock Tests",
              href: "/mock-tests",
              sectionId: "footer-section-quick-links",
              sortOrder: 1,
              isActive: true,
              createdAt: new Date(),
              updatedAt: new Date(),
            },
          ],
        });
      }
    }

    return { company, footerSections, socialLinks, legalLinks: dedupedLegalLinks, trustBadges: filteredBadges, appDownloads: filteredAppDownloads };
  },
  ["footer-data"],
  { revalidate: 3600 }
);

// Detail-page sidebars. `hasSome` on an array column can't use an index in
// CockroachDB, so each query scans the whole table. Cache per stream set so
// crawler-driven ISR regenerations don't repeat that scan on every page.
// Callers pass sorted streams (for cache-key reuse) and drop the current record.
export const getSimilarColleges = unstable_cache(
  async (streams: string[]) =>
    prisma.college.findMany({
      where: { isActive: true, streams: { hasSome: streams } },
      select: { id: true, slug: true, name: true, city: true },
      take: 5,
      orderBy: { rating: "desc" },
    }),
  ["similar-colleges"],
  { revalidate: 86400 }
);

export const getRelatedExams = unstable_cache(
  async (streams: string[]) =>
    prisma.exam.findMany({
      where: { isActive: true, streams: { hasSome: streams } },
      select: { id: true, slug: true, name: true, level: true, streams: true },
      take: 6,
    }),
  ["related-exams"],
  { revalidate: 86400 }
);
