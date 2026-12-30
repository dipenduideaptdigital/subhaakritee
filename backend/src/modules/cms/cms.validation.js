import { z } from "zod";
import xss from "xss";

const singleHeroSlideSchema = z.object({
  titleLine1: z.string().max(100).optional(),
  titleLine2: z.string().max(100).optional(),
  subtitle: z.string().max(500).optional(),
  buttonText: z.string().max(50).optional(),
  badgeText: z.string().max(50).optional(),
  glassCardNumber: z.string().max(20).optional(),
  glassCardText1: z.string().max(100).optional(),
  glassCardText2: z.string().max(100).optional(),
  backgroundImage: z.string().optional(),
  frontImage: z.string().optional(),
}).optional();

export const heroSchema = z.object({
  content: z.object({
    isVisible: z.boolean().optional(),
    slide1: singleHeroSlideSchema,
    slide2: singleHeroSlideSchema,
    slide3: singleHeroSlideSchema,
  }),
});

// Services Section
export const servicesSchema = z.object({
  content: z.object({
    isVisible: z.boolean().optional(),
    badgeText: z.string().max(50).optional(),
    title: z.string().max(150).optional(),
    description: z.string().max(500).optional(),
    services: z.array(
      z.object({
        title: z.string().max(100).optional(),
        description: z.string().max(300).optional(),
      })
    ).max(4).optional(),
  }),
});

// About Section
export const aboutSchema = z.object({
  content: z.object({
    isVisible: z.boolean().optional(),
    badgeText: z.string().max(50).optional(),
    title: z.string().max(150).optional(),
    description: z.string().max(1000).optional(),
    buttonText: z.string().max(50).optional(),
    image: z.string().optional(),
    highlights: z.array(z.string().max(100)).max(6).optional(),
  }),
});

// Our Services Section
export const ourServicesSchema = z.object({
  content: z.object({
    isVisible: z.boolean().optional(),
    badgeText: z.string().max(50).optional(),
    title: z.string().max(150).optional(),
    description: z.string().max(1000).optional(),
    services: z.array(
      z.object({
        id: z.union([z.string(), z.number()]).optional(),
        title: z.string().max(100).optional(),
        link: z.string().max(255).optional(),
      })
    ).optional(),
    stats: z.array(
      z.object({
        value: z.string().max(20).optional(),
        title: z.string().max(100).optional(),
        description: z.string().max(300).optional(),
      })
    ).optional(),
    image: z.string().optional(),
    bottomImage: z.string().optional(),
  }),
});

// How We Work Section
export const howWeWorkSchema = z.object({
  content: z.object({
    isVisible: z.boolean().optional(),
    badgeText: z.string().max(50).optional(),
    title: z.string().max(150).optional(),
    description: z.string().max(1000).optional(),
    steps: z.array(
      z.object({
        id: z.union([z.string(), z.number()]).optional(),
        title: z.string().max(100).optional(),
        description: z.string().max(500).optional(),
        image: z.string().optional(),
      })
    ).optional(),
    bottomText: z.string().max(200).optional(),
    bottomLinkText: z.string().max(50).optional(),
    bottomLinkUrl: z.string().max(500).optional(),
  }),
});

// Our Projects Section
export const ourProjectsSchema = z.object({
  content: z.object({
    isVisible: z.boolean().optional(),
    badgeText: z.string().max(50).optional(),
    title: z.string().max(150).optional(),
    description: z.string().max(1000).optional(),
    projectCount: z.number().int().min(1).max(12).optional(),
    projectSort: z.enum(["latest", "oldest", "titleAsc", "titleDesc"]).optional(),
    projects: z.array(
      z.object({
        id: z.union([z.string(), z.number()]).optional(),
        category: z.string().max(50).optional(),
        title: z.string().max(100).optional(),
        description: z.string().max(500).optional(),
        image: z.string().optional(),
      })
    ).optional(),
    bottomImage: z.string().optional(),
  }),
});

// Panoramas Section
export const panoramasSchema = z.object({
  content: z.object({
    isVisible: z.boolean().optional(),
    badgeText: z.string().max(50).optional(),
    title: z.string().max(150).optional(),
    image: z.string().optional(),
  }),
});

export const ourClientsSchema = z.object({
  content: z.object({
    isVisible: z.boolean().optional(),
    title: z.string().trim().max(150).optional(),
    clients: z.array(z.object({
      name: z.string().trim().max(100).optional(),
      logo: z.string().trim().max(2048).optional(),
    })).optional(),
  }),
});

// Team Section
export const teamSchema = z.object({
  content: z.object({
    isVisible: z.boolean().optional(),
    badgeText: z.string().max(50).optional(),
    title: z.string().max(150).optional(),
    description: z.string().max(1000).optional(),
    members: z.array(
      z.object({
        id: z.union([z.string(), z.number()]).optional(),
        name: z.string().max(100).optional(),
        role: z.string().max(100).optional(),
        image: z.string().optional(),
      })
    ).optional(),
  }),
});

// Testimonials Section
export const testimonialsSchema = z.object({
  content: z.object({
    isVisible: z.boolean().optional(),
    badgeText: z.string().max(50).optional(),
    title: z.string().max(150).optional(),
    description: z.string().max(1000).optional(),
    image: z.string().optional(),
    ratingValue: z.string().max(10).optional(),
    reviewCount: z.string().max(50).optional(),
    conceptText: z.string().max(500).optional(),
    mainQuote: z.string().max(1000).optional(),
    authorImage: z.string().optional(),
    authorName: z.string().max(100).optional(),
    authorRole: z.string().max(100).optional(),
    bottomText: z.string().max(200).optional(),
    logos: z.array(z.string()).optional(),
    
    items: z.array(
      z.object({
        ratingValue: z.string().max(10).optional(),
        reviewCount: z.string().max(50).optional(),
        conceptText: z.string().max(500).optional(),
        mainQuote: z.string().max(1000).optional(),
        authorName: z.string().max(100).optional(),
        authorRole: z.string().max(100).optional(),
        image: z.string().optional(),
        authorImage: z.string().optional()
      })
    ).optional(),
  }),
});

const happySpacesVideoUrl = z.string().trim().max(2048).pipe(z.union([
  z.literal(""),
  z.url({ protocol: /^https?$/, hostname: /^(?:(?:www|m)\.)?youtube\.com$|^youtu\.be$/ }),
], { error: "Enter a YouTube video URL." })).transform((value, context) => {
  if (!value) return "";

  const url = new URL(value);
  const [, route, pathId] = url.pathname.split("/");
  let videoId;
  if (url.hostname === "youtu.be") {
    videoId = route;
  } else if (route === "watch") {
    videoId = url.searchParams.get("v");
  } else if (["embed", "shorts", "live"].includes(route)) {
    videoId = pathId;
  }

  if (!/^[\w-]+$/.test(videoId ?? "")) {
    context.addIssue({ code: "custom", message: "Enter a link to a specific YouTube video." });
    return z.NEVER;
  }

  return `https://www.youtube.com/embed/${videoId}`;
});

export const homepageHappySpacesSchema = z.object({
  content: z.object({
    isVisible: z.boolean().optional(),
    badgeText: z.string().max(100).optional(),
    titleLine1: z.string().max(150).optional(),
    titleLine2: z.string().max(150).optional(),
    items: z.array(z.object({
      title: z.string().max(150).optional(),
      description: z.string().max(3000).transform(value => xss(value)).optional(),
      image: z.string().optional(),
      videoUrl: happySpacesVideoUrl.optional(),
    })).optional(),
  }),
});

// Video Banner Section
export const videoBannerSchema = z.object({
  content: z.object({
    isVisible: z.boolean().optional(),
    videoId: z.string().max(255).optional(),
    image: z.string().optional(),
    title: z.string().max(150).optional(),
    description: z.string().max(1000).optional(),
  }),
});

// Blog Section
export const blogSectionSchema = z.object({
  content: z.object({
    isVisible: z.boolean().optional(),
    badgeText: z.string().max(50).optional(),
    title: z.string().max(150).optional(),
    posts: z.array(
      z.object({
        id: z.union([z.string(), z.number()]).optional(),
        author: z.string().max(100).optional(),
        title: z.string().max(200).optional(),
        excerpt: z.string().max(500).optional(),
        image: z.string().optional(),
      })
    ).optional(),
  }),
});

// Gallery Section
export const gallerySchema = z.object({
  content: z.object({
    isVisible: z.boolean().optional(),
    bgText: z.string().max(50).optional(),
    images: z.array(z.string()).max(10).optional(),
  }),
});

// CTA Section
export const ctaSchema = z.object({
  content: z.object({
    isVisible: z.boolean().optional(),
    badgeText: z.string().max(50).optional(),
    title: z.string().max(150).optional(),
    buttonText: z.string().max(50).optional(),
  }),
});

// General Settings Section (Crucial for LandingContainer route)
export const generalSettingsSchema = z.object({
  content: z.object({
    landingPage: z.enum(["default", "reference"]).default("default")
  }).strict()
});

// CMS Settings Section
export const cmsSettingsSchema = z.object({
  content: z.object({
    cmsName: z.string().max(100).optional(),
    cmsTagline: z.string().max(200).optional(),
    useLogo: z.boolean().default(false).optional(),
    logoImage: z.string().optional().nullable(),
  })
});

// WhatsApp Settings Section
export const whatsappSettingsSchema = z.object({
  content: z.object({
    phoneNumber: z.string().max(50).optional(),
    defaultMessage: z.string().max(300).optional(),
    isActive: z.boolean().default(true),
  })
});


const headerLabel = z.string().trim().min(1, "Enter a label.").max(50);

const mainHeaderMenuIds = ["home", "about", "services", "projects", "blog", "contact"];
const mainHeaderMenu = z.array(z.object({
  id: z.enum(mainHeaderMenuIds),
  label: headerLabel,
})).length(mainHeaderMenuIds.length).refine(
  items => new Set(items.map(item => item.id)).size === mainHeaderMenuIds.length,
  { error: "Include each menu item exactly once." }
);

export const headerSettingsSchema = z.object({
  content: z.object({
    logoImage: z.string().trim().max(2048).pipe(z.union([
      z.literal(""),
      z.string().regex(/^\/(?!\/)[^\s\\]+$/),
      z.url({ protocol: /^https?$/ }).refine(url => /^https?:\/\//i.test(url)),
    ])).optional(),
    logoAlt: z.string().trim().min(1, "Enter logo alt text.").max(100).optional(),
    phoneLabel: headerLabel.optional(),
    phoneNumber: z.string().trim().max(32)
      .refine(value => !value || (/^\+?[\d ().-]+$/.test(value) && /^\d{3,15}$/.test(value.replace(/\D/g, ""))), {
        error: "Enter a valid phone number.",
      }).optional(),
    mobileMenuLabel: headerLabel.optional(),
    mainCtaLabel: headerLabel.optional(),
    mainMenu: mainHeaderMenu.optional(),
  }),
});

// Footer Section
const footerLegalUrl = z.string().trim().max(2048).pipe(
  z.union([
    z.literal(""),
    z.string().regex(/^\/(?!\/)[^\s\\]*$/),
    z.url({ protocol: /^https?$/ }).refine(url => /^https?:\/\//i.test(url)),
  ], { error: "Enter a published page path such as /privacy-policy or a full HTTP(S) URL." })
);

export const footerSchema = z.object({
  content: z.object({
    description: z.string().max(1000).optional(),
    locationHeading: z.string().trim().max(100).optional(),
    address: z.string().max(500).optional(),
    phone: z.string().max(100).optional(),
    phone2: z.string().max(100).optional(),
    email: z.string().max(100).optional(),
    email2: z.string().max(100).optional(),
    instagram: z.string().max(255).optional(),
    twitter: z.string().max(255).optional(),
    facebook: z.string().max(255).optional(),
    linkedin: z.string().max(255).optional(),
    copyrightText: z.string().max(255).optional(),
    developerCreditUrl: z.string().trim().max(255)
      .pipe(z.union([z.literal(""), z.url({ protocol: /^https?$/ })]))
      .optional(),
    privacyPolicyName: z.string().trim().max(100).optional(),
    privacyPolicyUrl: footerLegalUrl.optional(),
    termsAndConditionsName: z.string().trim().max(100).optional(),
    termsAndConditionsUrl: footerLegalUrl.optional(),
    legalLinks: z.array(
      z.object({
        label: z.string().trim().max(100),
        url: footerLegalUrl.refine(
          value => !/[\\\u0000-\u0020\u007f]/.test(value),
          { message: "Enter a safe internal path or HTTP(S) URL." }
        ),
      })
    ).max(20).optional(),
    reverseLinkColumns: z.boolean().optional(),
    linksTitle1: z.string().max(100).optional(),
    linksTitle2: z.string().max(100).optional(),
    links1: z.array(
      z.object({
        label: z.string().max(100).optional(),
        url: z.string().max(255).optional(),
      })
    ).optional(),
    links2: z.array(
      z.object({
        label: z.string().max(100).optional(),
        url: z.string().max(255).optional(),
      })
    ).optional(),
  }).optional(),
});

export const globalGeneralSettingsSchema = z.object({
  content: z.object({
    websiteName: z.string().max(100).optional(),
    supportEmail: z.string().email().optional().or(z.literal('')),
    faviconImage: z.string().optional().nullable(),
    adminLoginLogo: z.string().optional().nullable(),
    errorPageImage: z.string().optional().nullable(),
    errorPageTitle: z.string().max(150).optional(),
    errorPageDescription: z.string().max(500).optional(),
    errorPageButtonText: z.string().max(50).optional(),
    showBackToTop: z.union([z.boolean(), z.string()]).optional(),
  })
});
