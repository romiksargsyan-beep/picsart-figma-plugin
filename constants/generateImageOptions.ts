export const STYLE_OPTIONS = [
  "Portrait",
  "Nature Photography", 
  "Black and White",
  "Digital painting",
  "Octane render",
  "Concept art",
  "Steampunk",
  "Cyberpunk",
  "Neon colors",
  "Holographic",
  "Hyperrealism",
  "Etching",
  "Ink illustration",
  "Graphite Pencil",
  "Doodle",
  "Oil Painting",
  "Pop Art",
  "Watercolor",
  "Aquarelle",
  "Futurism",
  "Sci-Fi",
  "Psychedelic",
  "Fantasy",
  "Anime",
  "Anime Character",
  "Anime 2",
  "Manga",
  "Low poly",
  "Isometric"
] as const;

export const ASPECT_RATIO_OPTIONS = [
  "Square",
  "Portrait", 
  "Landscape",
  "Wide Screen",
  "Story",
  "Banner"
] as const;

export const ASPECT_RATIO_DIMENSIONS = {
  "Square": { width: 1024, height: 1024 },      // 1:1
  "Portrait": { width: 768, height: 1024 },     // 3:4
  "Landscape": { width: 1024, height: 768 },    // 4:3
  "Wide Screen": { width: 1280, height: 720 },  // 16:9
  "Story": { width: 720, height: 1280 },        // 9:16
  "Banner": { width: 1536, height: 512 }        // 3:1
} as const;

export const PRESET_TAGS = [
  "Ads", 
  "Landscape",
  "Popular cat"
] as const;

export const DEFAULT_STYLE = "Pop Art" as const;
export const DEFAULT_ASPECT_RATIO = "Square" as const;
export const DEFAULT_NEGATIVE_PROMPT = "" as const;
export const IMAGE_COUNT_MIN = 1;
export const IMAGE_COUNT_MAX = 10;

export const DEFAULT_IMAGE_COUNT = 2 as const;

export const GENERATE_IMAGE_MODEL_OPTIONS = [
  "urn:air:sdxl:model:fluxai:flux_kontext_max@1",
  "urn:air:sdxl:model:fluxai:flux_kontext_pro@1",
  "urn:air:fluxai:model:fluxai:flux-2-flex@1",
  "urn:air:fluxai:model:fluxai:flux-2-pro@1",
  "urn:air:fluxai:model:fluxai:flux-2-max@1",
  "urn:air:google:model:google:gemini-2.5-flash-image@1",
  "urn:air:google:model:google:gemini-3-pro-image-preview@1",
  "urn:air:google:model:google:gemini-3.1-flash-image-preview@1",
  "urn:air:google:model:google:gemini-3.1-pro-preview@1",
  "urn:air:hunyuan:model:hunyuan:hunyuan-image@3",
  "urn:air:ideogram:model:ideogram:ideogram@1",
  "urn:air:ideogram:model:ideogram:ideogram@2",
  "urn:air:ideogram:model:ideogram:ideogram-turbo@1",
  "urn:air:ideogram:model:ideogram:ideogram-turbo@2",
  "urn:air:ideogram:model:ideogram:ideogram-2a@1",
  "urn:air:ideogram:model:ideogram:ideogram-2a-turbo@1",
  "urn:air:ideogram:model:ideogram:ideogram@3",
  "urn:air:google:model:google:imagen-4.0-generate-001@1",
  "urn:air:google:model:google:imagen-4.0-ultra-generate-001@1",
  "urn:air:google:model:google:imagen-4.0-fast-generate-001@1",
  "urn:air:openai:model:openai:dall-e-3@1",
  "urn:air:openai:model:openai:gpt-image-1@1",
  "urn:air:openai:model:openai:gpt-image-1.5@1",
  "urn:air:qwen:model:qwen:qwen-image-2.5@1",
  "urn:air:reve:model:reve:reve@1",
  "urn:air:runway:model:runway:gen4-image-ref@1",
  "urn:air:seedream:model:seedream:seedream@4.0",
  "urn:air:seedream:model:seedream:seedream@4.5",
  "urn:air:seedream:model:seedream:seedream@5.0-lite",
] as const;

export const MODEL_DISPLAY_NAMES: Record<string, string> = {
  "urn:air:sdxl:model:fluxai:flux_kontext_max@1": "Flux Kontext Max",
  "urn:air:sdxl:model:fluxai:flux_kontext_pro@1": "Flux Kontext Pro",
  "urn:air:fluxai:model:fluxai:flux-2-flex@1": "Flux 2 Flex",
  "urn:air:fluxai:model:fluxai:flux-2-pro@1": "Flux 2 Pro",
  "urn:air:fluxai:model:fluxai:flux-2-max@1": "Flux 2 Max",
  "urn:air:google:model:google:gemini-2.5-flash-image@1": "Gemini 2.5 Flash (Nano Banana)",
  "urn:air:google:model:google:gemini-3-pro-image-preview@1": "Gemini 3 Pro (Nano Banana Pro)",
  "urn:air:google:model:google:gemini-3.1-flash-image-preview@1": "Gemini 3.1 Flash (Nano Banana 2)",
  "urn:air:google:model:google:gemini-3.1-pro-preview@1": "Gemini 3.1 Pro",
  "urn:air:hunyuan:model:hunyuan:hunyuan-image@3": "Hunyuan Image v3",
  "urn:air:ideogram:model:ideogram:ideogram@1": "Ideogram v1",
  "urn:air:ideogram:model:ideogram:ideogram@2": "Ideogram v2",
  "urn:air:ideogram:model:ideogram:ideogram-turbo@1": "Ideogram Turbo v1",
  "urn:air:ideogram:model:ideogram:ideogram-turbo@2": "Ideogram Turbo v2",
  "urn:air:ideogram:model:ideogram:ideogram-2a@1": "Ideogram 2a",
  "urn:air:ideogram:model:ideogram:ideogram-2a-turbo@1": "Ideogram 2a Turbo",
  "urn:air:ideogram:model:ideogram:ideogram@3": "Ideogram v3",
  "urn:air:google:model:google:imagen-4.0-generate-001@1": "Imagen 4.0",
  "urn:air:google:model:google:imagen-4.0-ultra-generate-001@1": "Imagen 4.0 Ultra",
  "urn:air:google:model:google:imagen-4.0-fast-generate-001@1": "Imagen 4.0 Fast",
  "urn:air:openai:model:openai:dall-e-3@1": "DALL-E 3",
  "urn:air:openai:model:openai:gpt-image-1@1": "GPT Image 1.0",
  "urn:air:openai:model:openai:gpt-image-1.5@1": "GPT Image 1.5",
  "urn:air:qwen:model:qwen:qwen-image-2.5@1": "Qwen Image 2.5",
  "urn:air:reve:model:reve:reve@1": "Reve",
  "urn:air:runway:model:runway:gen4-image-ref@1": "Runway Gen-4",
  "urn:air:seedream:model:seedream:seedream@4.0": "SeeDream 4.0",
  "urn:air:seedream:model:seedream:seedream@4.5": "SeeDream 4.5",
  "urn:air:seedream:model:seedream:seedream@5.0-lite": "SeeDream 5.0 Lite",
};

export const getModelDisplayName = (urn: string): string => {
  return MODEL_DISPLAY_NAMES[urn] || urn;
};

export const DEFAULT_GENERATE_IMAGE_MODEL = GENERATE_IMAGE_MODEL_OPTIONS[0]; 