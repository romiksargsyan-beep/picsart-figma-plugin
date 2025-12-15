import {
  BACKGROUND_SUCC_REMOVED,
  NO_NODE_SELECTED_ERR,
  SELCTED_NODE_NOFILSS_OR_RESIZE_SUPPORT_ERR,
  TYPE_IMAGEBYTES,
  UPSCALE_SUCC_COMPLETED,
} from "../constants/index";


export type FigmaImageData = {
  nodeId: string;
  imageBytes: Uint8Array;
  width: number;
  height: number;
  nodeName: string;
};

const processMultipleImages = async (
  figma: PluginAPI
): Promise<FigmaImageData[]> => {
  const selectedNodes = figma.currentPage.selection;
  const imagesData: FigmaImageData[] = [];
  const supportedTypes = ["RECTANGLE", "ELLIPSE", "POLYGON", "STAR", "VECTOR", "TEXT"];
  for (const selectedNode of selectedNodes) {
    // Check if node type is supported
    if (supportedTypes.indexOf(selectedNode.type) > -1) {
      if ("fills" in selectedNode) {
        const fills = selectedNode.fills as ReadonlyArray<Paint>;
        
        // Find IMAGE fill in the node
        const imageFill = fills.find(
          (fill): fill is ImagePaint => fill.type === "IMAGE"
        );

        if (imageFill && imageFill.imageHash) {
          try {
            // Extract image from Figma
            const image = figma.getImageByHash(imageFill.imageHash);
            const imageBytes = await image?.getBytesAsync();
            
            if (imageBytes && "width" in selectedNode && "height" in selectedNode) {
              imagesData.push({
                nodeId: selectedNode.id,
                imageBytes: imageBytes,
                width: selectedNode.width,
                height: selectedNode.height,
                nodeName: selectedNode.name || "Unnamed",
              });
            }
          } catch (error) {
            console.error(`[processMultipleImages] ✗ Failed to extract image from node ${selectedNode.id}:`, error);
          }
        }
      }
    }
  }

  return imagesData;
};

export const getImageSelectionStatus = async (): Promise<FigmaImageData[]> => {
  return await processMultipleImages(figma);
};

/**
 * Send image selection status to UI
 * Now supports multiple images
 */
export const sendImageSelectionStatus = async () => {
  const imagesData = await processMultipleImages(figma);
  
  figma.ui.postMessage({
    type: TYPE_IMAGEBYTES,
    payload: imagesData, 
    count: imagesData.length, // Include count for UI
    isMultiple: imagesData.length > 1, // Flag for multi-image handling
  });
  
};

// ========================================
// Type for Processed Images
// ========================================

export type ProcessedImageData = {
  nodeId: string;
  imageBytes: Uint8Array;
  scaleFactor?: number;
};

// ========================================
// Set Multiple Processed Images Back to Figma
// ========================================

/**
 * Set multiple processed images back to their respective Figma nodes
 * Works for single or multiple images
 */
const setMultipleFetchedImages = async (
  processedImages: ProcessedImageData[]
): Promise<string> => {
  if (processedImages.length === 0) {
    figma.notify(NO_NODE_SELECTED_ERR);
    return "No images to process";
  }

  let successCount = 0;
  let failCount = 0;
  const isUpscale = processedImages.some(img => img.scaleFactor && img.scaleFactor > 1);


  for (const processed of processedImages) {
    try {
      const node = await figma.getNodeByIdAsync(processed.nodeId);
      
      if (!node) {
        console.error(`[setMultipleFetchedImages] Node ${processed.nodeId} not found`);
        failCount++;
        continue;
      }

      if ("fills" in node && "resize" in node) {
        // Apply scale factor if provided (for upscale)
        if (processed.scaleFactor && processed.scaleFactor > 1) {
          node.resize(
            node.width * processed.scaleFactor,
            node.height * processed.scaleFactor
          );
        }

        // Create and apply new image
        const newImage = figma.createImage(processed.imageBytes);
        const imageFill: ImagePaint = {
          type: "IMAGE",
          imageHash: newImage.hash,
          scaleMode: "FILL",
        };

        (node as GeometryMixin).fills = [imageFill];
        successCount++;
      } else {
        console.error(`[setMultipleFetchedImages] Node ${processed.nodeId} doesn't support fills or resize`);
        failCount++;
      }
    } catch (error) {
      console.error(`[setMultipleFetchedImages] Error processing node ${processed.nodeId}:`, error);
      failCount++;
    }
  }

  // Generate success message
  let message = "";
  if (successCount === 0) {
    message = SELCTED_NODE_NOFILSS_OR_RESIZE_SUPPORT_ERR;
    figma.notify(message);
    return message;
  }

  if (isUpscale) {
    message = successCount === 1 
      ? UPSCALE_SUCC_COMPLETED 
      : `Successfully upscaled ${successCount} image${successCount > 1 ? 's' : ''}`;
  } else {
    message = successCount === 1 
      ? BACKGROUND_SUCC_REMOVED 
      : `Successfully removed background from ${successCount} image${successCount > 1 ? 's' : ''}`;
  }
  
  if (failCount > 0) {
    message += `. ${failCount} image${failCount > 1 ? 's' : ''} failed.`;
  }

  figma.notify(message);
  return message;
};

// ========================================
// Export function for setting images
// ========================================

export const setProcessedImages = async (
  processedImages: ProcessedImageData[]
): Promise<string> => {
  return await setMultipleFetchedImages(processedImages);
};

export const addGeneratedImages = async (images: Uint8Array[], prompt: string): Promise<string> => {
  try {
    let picsartContainer = figma.currentPage.findOne(node =>
      node.type === "FRAME" && node.name === "Picsart"
    ) as FrameNode;

    if (!picsartContainer) {
      picsartContainer = figma.createFrame();
      picsartContainer.name = "Picsart";
      
      picsartContainer.fills = [{ type: "SOLID", color: { r: 0.15, g: 0.15, b: 0.15 } }];
      picsartContainer.layoutMode = "VERTICAL";
      picsartContainer.primaryAxisSizingMode = "FIXED";
      picsartContainer.counterAxisSizingMode = "FIXED";
      picsartContainer.paddingTop = 24;
      picsartContainer.paddingBottom = 24;
      picsartContainer.paddingLeft = 24;
      picsartContainer.paddingRight = 24;
      picsartContainer.itemSpacing = 16;
      picsartContainer.cornerRadius = 8;
      
      picsartContainer.resize(2200, 1200);
      
      let leftmostX = 0;
      let leftmostY = 0;
      
      const allNodes = figma.currentPage.children;
      if (allNodes.length > 0) {
        let leftmostX_value = allNodes[0].x;
        
        for (const node of allNodes) {
          if (node.x < leftmostX_value) {
            leftmostX_value = node.x;
          }
        }
        
        const leftmostNodes = allNodes.filter(node => node.x === leftmostX_value);
        
        let bottomLeftmostNode = leftmostNodes[0];
        leftmostX = bottomLeftmostNode.x;
        leftmostY = bottomLeftmostNode.y;
        
        for (const node of leftmostNodes) {
          if (node.y > leftmostY) {
            leftmostX = node.x;
            leftmostY = node.y;
            bottomLeftmostNode = node;
          }
        }
        
        picsartContainer.x = leftmostX;
        picsartContainer.y = leftmostY + bottomLeftmostNode.height + 50;
      }
      
      figma.currentPage.appendChild(picsartContainer);
    }

    let existingGeneration: FrameNode | null = null;
    let maxImageNumber = 0;
    
    for (let i = 0; i < picsartContainer.children.length; i++) {
      const child = picsartContainer.children[i];
      if (child.type === "FRAME" && child.name.startsWith("Generation:")) {
        const generationFrame = child as FrameNode;
        
        const textNodes = generationFrame.findAll(node => node.type === "TEXT") as TextNode[];
        for (const textNode of textNodes) {
          if (typeof textNode.characters === 'string' && textNode.characters.includes(prompt)) {
            existingGeneration = generationFrame;
            
            const imagesFrame = generationFrame.findOne(node => 
              node.type === "FRAME" && node.name === "Generated Images"
            ) as FrameNode;
            
            if (imagesFrame) {
              const existingImages = imagesFrame.findAll(node => 
                node.type === "RECTANGLE" && node.name.startsWith("Image ")
              );
              maxImageNumber = existingImages.length;
            }
            break;
          }
        }
        if (existingGeneration) break;
      }
    }

    let imagesFrame: FrameNode;
    
    if (existingGeneration) {
      imagesFrame = existingGeneration.findOne(node => 
        node.type === "FRAME" && node.name === "Generated Images"
      ) as FrameNode;
    } else {
      const generationGroup = figma.createFrame();
      generationGroup.name = `Generation: ${prompt.substring(0, 30)}${prompt.length > 30 ? '...' : ''}`;
      generationGroup.layoutMode = "VERTICAL";
      generationGroup.primaryAxisSizingMode = "AUTO";
      generationGroup.counterAxisSizingMode = "FIXED";
      generationGroup.paddingTop = 16;
      generationGroup.paddingBottom = 16;
      generationGroup.paddingLeft = 16;
      generationGroup.paddingRight = 16;
      generationGroup.itemSpacing = 12;
      generationGroup.fills = [{ type: "SOLID", color: { r: 0.15, g: 0.15, b: 0.15 } }];
      generationGroup.cornerRadius = 8;
      generationGroup.resize(2048, 200);

      const promptText = figma.createText();
      await figma.loadFontAsync({ family: "Inter", style: "Regular" });
      await figma.loadFontAsync({ family: "Inter", style: "Medium" });
      promptText.fontName = { family: "Inter", style: "Medium" };
      promptText.characters = prompt;
      promptText.fontSize = 14;
      promptText.fills = [{ type: "SOLID", color: { r: 0.9, g: 0.9, b: 0.9 } }];
      promptText.resize(2000, promptText.height);
      
      imagesFrame = figma.createFrame();
      imagesFrame.name = "Generated Images";
      imagesFrame.layoutMode = "HORIZONTAL";
      imagesFrame.primaryAxisSizingMode = "AUTO";
      imagesFrame.counterAxisSizingMode = "AUTO";
      imagesFrame.itemSpacing = 12;
      imagesFrame.fills = [];

      generationGroup.appendChild(promptText);
      generationGroup.appendChild(imagesFrame);
      picsartContainer.appendChild(generationGroup);
    }

    for (let i = 0; i < images.length; i++) {
      const imageData = images[i];
      const imageNumber = maxImageNumber + i + 1;
      
      try {
        const imageNode = figma.createRectangle();
        imageNode.name = `Image ${imageNumber}`;
        
        const imageHash = figma.createImage(imageData);
        
        imageNode.fills = [{
          type: "IMAGE",
          imageHash: imageHash.hash,
          scaleMode: "FILL"
        }];
        
        imageNode.resize(1024, 1024);
        
        imagesFrame.appendChild(imageNode);
        
      } catch (error) {
        console.error(`Error adding image ${imageNumber}:`, error);
      }
    }

    const totalImagesInFrame = imagesFrame.children.length;
    const imagesFrameWidth = (totalImagesInFrame * 1024) + ((totalImagesInFrame - 1) * imagesFrame.itemSpacing);
    const imagesFrameHeight = 1024;
    
    imagesFrame.resize(imagesFrameWidth, imagesFrameHeight);
    
    const generationGroup = imagesFrame.parent as FrameNode;
    if (generationGroup && generationGroup.name.startsWith("Generation:")) {
      const promptTextHeight = generationGroup.children[0].height;
      const generationWidth = Math.max(imagesFrameWidth, 2000) + generationGroup.paddingLeft + generationGroup.paddingRight;
      const generationHeight = promptTextHeight + imagesFrameHeight + generationGroup.itemSpacing + generationGroup.paddingTop + generationGroup.paddingBottom;
      
      generationGroup.resize(generationWidth, generationHeight);
    }

    let totalHeight = picsartContainer.paddingTop + picsartContainer.paddingBottom;
    let maxWidth = 2200;

    for (let i = 0; i < picsartContainer.children.length; i++) {
      const child = picsartContainer.children[i];
      totalHeight += child.height;
      const childRequiredWidth = child.width + picsartContainer.paddingLeft + picsartContainer.paddingRight;
      if (childRequiredWidth > maxWidth) {
        maxWidth = childRequiredWidth;
      }
      
      if (i > 0) totalHeight += picsartContainer.itemSpacing;
    }

    picsartContainer.resize(maxWidth, totalHeight);

    figma.viewport.scrollAndZoomIntoView([picsartContainer]);

    return `Successfully added ${images.length} generated image${images.length > 1 ? 's' : ''} to Figma canvas`;

  } catch (error) {
    console.error("Error in addGeneratedImages:", error);
    return `Failed to add generated images: ${error}`;
  }
};

export const addUploadedProcessedImage = async (imageBytes: Uint8Array, toolName: string): Promise<string> => {
  try {
    // Create the image directly on canvas (no container)
    const newImage = figma.createImage(imageBytes);
    const rect = figma.createRectangle();
    rect.name = `${toolName} Result`;
    
    const imageSize = await newImage.getSizeAsync();
    rect.resize(imageSize.width, imageSize.height);
    
    rect.fills = [
      {
        type: "IMAGE",
        imageHash: newImage.hash,
        scaleMode: "FILL",
      },
    ];

    // Position the image (centered in viewport or near existing content)
    const viewport = figma.viewport.center;
    rect.x = viewport.x - (rect.width / 2);
    rect.y = viewport.y - (rect.height / 2);

    // Add to current page
    figma.currentPage.appendChild(rect);

    // Select and focus on the new image
    figma.currentPage.selection = [rect];
    figma.viewport.scrollAndZoomIntoView([rect]);

    return `Successfully added ${toolName} result to canvas`;

  } catch (error) {
    console.error("Error in addUploadedProcessedImage:", error);
    return `Failed to add image: ${error}`;
  }
};

const actions = { 
  processMultipleImages, 
  setMultipleFetchedImages, 
  addGeneratedImages,
  addUploadedProcessedImage
};

export default actions;