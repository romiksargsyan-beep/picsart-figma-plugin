import { GuideContent } from "../types/guide";

export const GETTING_STARTED_GUIDE: GuideContent = {
  category: "Getting Started",
  guideType: "getting-started",
  slides: [
    {
      title: "Getting Started",
      subtitle: "Create an account 🪄",
      items: [
        {
          title: "To use the plugin, go to <strong>Picsart.io</strong> and create a free account.",
        }
      ],
      links: [
        {
          text: "Visit Picsart.io",
          url: "https://picsart.io"
        }
      ],
      images: "https://cdn-cms-uploads.picsart.com/cms-uploads/7779d4be-0d34-4a6c-9c04-e9c7e5e06f9c.png",
      imagesDark: "https://cdn-cms-uploads.picsart.com/cms-uploads/58446aff-c96b-4bd0-863f-3bc42a519214.png",
      imageAlt: "Picsart.io homepage showing the AI powered editor"
    },
    {
      title: "Getting Started",
      subtitle: "API key set up 🪄",
      items: [
        {
          number: 1,
          title: "Find your API key",
          description: "When <u>signed in</u>, open My Apps from the left menu."
        },
        {
          number: 2,
          title: "Copy API Key"
        },
        {
          number: 3,
          title: "Insert API Key",
          description: "Paste your API key into the plugin field."
        },
        
      ],
      links: [],
      images: "https://cdn-cms-uploads.picsart.com/cms-uploads/58e53dd9-79b6-4175-9972-38210e775837.png",
      imageAlt: "API key management interface",
      infoBox: {
        title: "What's an API key?",
        description: "A unique code that connects the plugin to Picsart and applies your credits.",
        links: [
          {
            text: "Learn about API key",
            url: "https://docs.picsart.io/docs/getting-started"
          }
        ]
      }
    }
  ]
};
//+
export const REMOVE_BACKGROUND_GUIDE: GuideContent = {
  category: "Remove Background",
  guideType: "remove-background",
  slides: [
    {
      title: "Remove Background",
      subtitle: "Smart background removal in a click",
      items: [
        {
          number: 1,
          title: "Open the Picsart plugin and select Remove Background",
          description: ""
        },
        {
          number: 2,
          title: "Select an image",
          description: "Works only with images (png or jpg), not frames or groups"
        },
        {
          number: 3,
          title: "Click Remove Background",
          description: ""
        }
      ],
      links: [
        {
          text: "Supported image types for Remove Background API",
          url: "https://docs.picsart.io/reference/supported-image-types-for-remove-background"
        },
        {
          text: "Visit Picsart.io",
          url: "https://picsart.io"
        }
      ],
      images: [
        'https://cdn-cms-uploads.picsart.com/cms-uploads/5a61452a-218e-440c-95bc-199be31331a1.png',
      ],
      imageAlt: "Remove background interface"
    },
    {
      title: "Remove Background",
      subtitle: "It's ready 🚀",
      items: [
        {
          number: "1",
          title: "Get the result in a moment",
          description: ""
        },
        {
          number: "2",
          title: "Credits balance is updated",
          description: ""
        }
      ],
      links: [
        {
          text: "About remove background",
          url: "https://docs.picsart.io/docs/remove-background"
        },
        {
          text: "Visit Picsart.io",
          url: "https://picsart.io"
        }
      ],
      images: 'https://cdn-cms-uploads.picsart.com/cms-uploads/4bebb1e0-61d4-4926-95b9-c8aef6f6edd7.png',
      imageAlt: "Result after removing background"
    }
  ]
};

export const UPSCALE_GUIDE: GuideContent = {
  category: "Enhance / Upscale",
  guideType: "upscale",
  slides: [
    {
      title: "Enhance / Upscale",
      subtitle: "Improve image quality in your Figma file",
      items: [
        {
          number: 1,
          title: "Open plugin in Figma and select Enhance / Upscale",
          description: ""
        },
        {
          number: 2,
          title: "Click on an image in your Figma file",
          description: ""
        },
        {
          number: 3,
          title: "Choose an enhance factor",
          description: ""
        },
        {
          number: 4,
          title: "Click Upscale to instantly enhance your image",
          description: ""
        }
      ],
      links: [
        {
          text: "About Upscaling",
          url: "https://docs.picsart.io/docs/upscale"
        },
        {
          text: "Visit Picsart.io",
          url: "https://picsart.io"
        }
      ],
      images: [
        'https://cdn-cms-uploads.picsart.com/cms-uploads/d4cca866-0d72-4503-b89d-4fc705a0ebf6.png',

      ],
      imageAlt: "Upscale interface with navigation and controls"
    },
    {
      title: "Enhance / Upscale",
      subtitle: "It's ready 🚀",
      items: [
        {
          title: "Unlike many tools, Picsart lets you upscale images up to 8x while preserving quality"
        },
        {
          title: "Set the enhance factor, giving you crisp, ",
          strong: "clear images on your terms"
        }
      ],
      links: [
        {
          text: "Credits & Limits",
          url: "https://picsart.io/accounts/limits"
        },
        {
          text: "Visit Picsart.io",
          url: "https://picsart.io"
        }
      ],
      images: 'https://cdn-cms-uploads.picsart.com/cms-uploads/1afb8cde-6e9b-40c4-9a57-25f2ec0b1f5f.png',
      imageAlt: "Before and after upscale comparison"
    }
  ]
};

export const GENERATE_IMAGE_GUIDE: GuideContent = {
  category: "Generate Image",
  guideType: "generate-image",
  slides: [
    {
      title: "Generate Image",
      subtitle: "Create with a touch of AI magic ✨",
      items: [
        {
          number: 1,
          title: "Open the Picsart plugin and select Generate Image",
          description: ""
        },
        {
          number: 2,
          title: "Enter your prompt",
          description: ""
        },
        {
          number: 3,
          title: "Click “Create image” to generate results",
          description: ""
        }
      ],
      links: [
        {
          text: "About Generate Image API",
          url: "https://docs.picsart.io/docs/generate-image"
        },
        {
          text: "Visit Picsart.io",
          url: "https://picsart.io"
        }
      ],
      images: [
        'https://cdn-cms-uploads.picsart.com/cms-uploads/9c665464-e522-42cd-998c-d4ec7359c0a9.png',
      ],
      imageAlt: "Generate Image interface",
      infoBox: {
        title: "What’s an API key?",
        items: [
          {
            icon: "✏️",
            boldText: "Be specific",
            normalText: "– name the object, colour, material, setting"
          },
          {
            icon: "🎨",
            boldText: "Add style",
            normalText: "– e.g., studio light, flat lay, minimalist"
          },
          {
            icon: "💡",
            boldText: "Mention lighting",
            normalText: "– soft shadows, side light"
          },
          {
            icon: "🚫",
            boldText: "Say what not to include",
            normalText: "– no props, clean background"
          }
        ]
      }
    },
    {
      title: "Generate Image",
      subtitle: "It's ready 🚀",
      items: [
        {
          title: "Click button \"Create image\" to generate more images"
        },
      ],
      links: [
        {
          text: "Credits & Limits",
          url: "https://picsart.io/accounts/limits"
        },
        {
          text: "Visit Picsart.io",
          url: "https://picsart.io"
        }
      ],
      images: 'https://cdn-cms-uploads.picsart.com/cms-uploads/a006a09c-b4a1-4ae7-8aa8-fcc0a51811b0.png',
      imageAlt: "Generated images result"
    }
  ]
};

