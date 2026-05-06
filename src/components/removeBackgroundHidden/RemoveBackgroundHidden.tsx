import React, { useEffect } from "react";
import { removeBackgroundApi, sendMessageToSandBox } from "@api/index";
import {
  TYPE_CLOSE_PLUGIN,
  TYPE_IMAGEBYTES,
  TYPE_NOTIFY,
} from "@constants/index";
import type { FigmaImageData, ProcessedImageData } from "../../../services/ImageProcessor";

interface RemoveBackgroundProps {
  gottenKey: string;
  imagesData: FigmaImageData[];
}

const RemoveBackgroundHidden: React.FC<RemoveBackgroundProps> = ({
  gottenKey,
  imagesData,
}) => {
  useEffect(() => {
    const processImages = async () => {
      if (!imagesData || !gottenKey || !imagesData.length) return;
      
      const totalImages = imagesData.length;
      const processedImages: ProcessedImageData[] = [];
      let notifiedApiFailure = false;

      // Process each image
      for (let i = 0; i < imagesData.length; i++) {
        const imageData = imagesData[i];
        const progressMsg = `Removing background from image ${i + 1} / ${totalImages}...`;
        sendMessageToSandBox(true, progressMsg, TYPE_NOTIFY, undefined, {
          suppressInAppToast: true,
        });
        
        try {
          const response = await removeBackgroundApi(imageData.imageBytes, gottenKey);
          
          if (response.success) {
            processedImages.push({
              nodeId: imageData.nodeId,
              imageBytes: response.msg as Uint8Array,
            });
          } else {
            console.error(`[RemoveBackgroundHidden] Image ${i + 1} failed:`, response.msg);
            if (!notifiedApiFailure) {
              const errText =
                typeof response.msg === "string" && response.msg.trim()
                  ? response.msg
                  : "Failed to remove background from images";
              sendMessageToSandBox(false, errText, TYPE_NOTIFY, undefined, {
                ...(typeof (response as { httpStatus?: number }).httpStatus ===
                "number"
                  ? { httpStatus: (response as { httpStatus?: number }).httpStatus }
                  : {}),
              });
              notifiedApiFailure = true;
            }
          }
        } catch (error) {
          console.error(`[RemoveBackgroundHidden] Error processing image ${i + 1}:`, error);
        }
      }

      // Send all processed images back to Figma
      if (processedImages.length > 0) {
        sendMessageToSandBox(true, processedImages, TYPE_IMAGEBYTES);
        
        // Show success message
        const successMsg = processedImages.length === totalImages
          ? `Successfully removed background from ${processedImages.length} image${processedImages.length > 1 ? 's' : ''}`
          : `Removed background from ${processedImages.length} of ${totalImages} images (${totalImages - processedImages.length} failed)`;
        sendMessageToSandBox(true, successMsg, TYPE_NOTIFY);
      } else if (!notifiedApiFailure) {
        sendMessageToSandBox(false, "Failed to remove background from images", TYPE_NOTIFY);
      }

      // Close plugin after processing
      sendMessageToSandBox(true, "", TYPE_CLOSE_PLUGIN);
    };

    processImages();
  }, [imagesData, gottenKey]);

  return <></>;
};

export default RemoveBackgroundHidden;
