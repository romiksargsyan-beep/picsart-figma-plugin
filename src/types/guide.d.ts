export interface GuideLink {
  text: string;
  url: string;
}

export type GuideType = "getting-started" | "remove-background" | "upscale" | "generate-image";

export interface GuideSlide {
  title: string;
  subtitle?: string;
  items: {
    number?: string | number; // Optional for items without numbers
    title: string;
    description?: string;
    strong?: string;
  }[];
  links?: GuideLink[];
  images?: string | string[]; // Single image path or array of image paths
  imagesDark?: string | string[]; // Dark mode images
  imageAlt: string;
  infoBox?: {
    title: string;
    description?: string;
    items?: {
      icon?: string;
      boldText: string;
      normalText: string;
    }[];
    links?: GuideLink[];
  };
}

export interface GuideContent {
  category: string;
  guideType: GuideType; // Determines which image component to use
  slides: GuideSlide[];
}

