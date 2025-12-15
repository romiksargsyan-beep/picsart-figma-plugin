# Tutorial Guide Component

This component creates an interactive tutorial/guide modal that appears when users click the guide link in Remove Background.

## Features

- **Left Sidebar**: Shows progress, slide navigation, and step indicators
- **Right Preview**: Displays images for each tutorial step
- **Navigation**: Back/Next buttons and clickable step indicators
- **Responsive**: Works on different screen sizes

## How to Add Images

### Option 1: Add Images to Assets Folder

1. Place your tutorial images in `/src/assets/images/` folder
2. Import them in the RemoveBackground component:

```tsx
import tutorialImage1 from "../../assets/images/tutorial-step-1.png";
import tutorialImage2 from "../../assets/images/tutorial-step-2.png";
```

3. Update the `tutorialSlides` array:

```tsx
const tutorialSlides = [
  {
    id: 1,
    title: "Create an account",
    description: "To use the plugin, go to Picsart.io and create a free account.",
    image: tutorialImage1,
  },
  {
    id: 2,
    title: "Get your API key",
    description: "After creating your account, navigate to API settings and generate your API key.",
    image: tutorialImage2,
  },
];
```

### Option 2: Use External URLs

You can also use external image URLs directly:

```tsx
const tutorialSlides = [
  {
    id: 1,
    title: "Create an account",
    description: "To use the plugin, go to Picsart.io and create a free account.",
    image: "https://example.com/tutorial-step-1.png",
  },
];
```

## Adding More Slides

To add more tutorial steps, simply add more objects to the `tutorialSlides` array:

```tsx
const tutorialSlides = [
  {
    id: 1,
    title: "Step 1 Title",
    description: "Step 1 description...",
    image: "/path/to/image1.png",
  },
  {
    id: 2,
    title: "Step 2 Title",
    description: "Step 2 description...",
    image: "/path/to/image2.png",
  },
  {
    id: 3,
    title: "Step 3 Title",
    description: "Step 3 description...",
    image: "/path/to/image3.png",
  },
];
```

## Customization

### Styling
Edit `/src/components/TutorialGuide/styles.scss` to customize:
- Colors
- Spacing
- Animation timing
- Modal size

### Content
Edit the tutorial slides in `/src/components/removeBackground/RemoveBackground.tsx` to update:
- Titles
- Descriptions
- Images
- Number of steps


