export type EditImagePromptChip = {
  label: string;
  /** Inserted into the prompt when the chip is clicked. */
  text: string;
};

export const EDIT_IMAGE_PROMPT_CHIPS: readonly EditImagePromptChip[] = [
  { label: "Change background", text: "Change the background to " },
  { label: "Restyle", text: "Restyle this image: " },
  { label: "Adjust lighting", text: "Adjust the lighting and exposure to " },
];
