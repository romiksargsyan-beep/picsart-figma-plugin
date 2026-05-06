import React, { useState, useRef, useEffect } from "react";
import { removeBackgroundApi, sendMessageToSandBox } from "@api/index";
import {
  TYPE_NOTIFY,
  TYPE_IMAGEBYTES,
  TYPE_SET_BALANCE,
  PRICING,
  WIDGET_WIDTH,
  WIDGET_HEIGHT_REMOVE_BACKGROUND,
  TYPE_UPLOADED_IMAGE,
} from "@constants/index";
import { LoadingSpinner, GuideWindow } from "@components/index";
import { REMOVE_BACKGROUND_GUIDE } from "../../ui_constants/guideData";
import "./styles.scss";
import type { FigmaImageData, ProcessedImageData } from "../../../services/ImageProcessor";
import GuideLink from "@components/guideLink";
import Credits from "@components/Credits/Credits";
const imageGrey = "https://cdn-cms-uploads.picsart.com/cms-uploads/aa66b7ea-10ad-45f6-a779-1a477914d0be.png";
const imageBlue = "https://cdn-cms-uploads.picsart.com/cms-uploads/d125dac5-9b52-4d94-b255-09f6966cae66.png";

interface RemoveBackgroundProps {
  gottenKey: string;
  imagesData: FigmaImageData[];
  setImageBytes: (bytes: Uint8Array) => void;
  isCreditsInsufficient: boolean;
}

const RemoveBackground: React.FC<RemoveBackgroundProps> = ({
  gottenKey,
  imagesData,
  setImageBytes: _setImageBytes,
  isCreditsInsufficient,
}) => {  
  const [loading, setLoading] = useState<boolean>(false);
  const [progress, setProgress] = useState<string>("");
  const [uploadedImage, setUploadedImage] = useState<Uint8Array | null>(null);
  const [showGuide, setShowGuide] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasImages = (imagesData && imagesData.length > 0) || uploadedImage !== null;

  // Set window height once when component mounts
  useEffect(() => {
    const height = WIDGET_HEIGHT_REMOVE_BACKGROUND;
    
    parent.postMessage(
      { pluginMessage: { success: true, type: "RESIZE_WINDOW", width: WIDGET_WIDTH, height } },
      "*"
    );
  }, []); // Empty array = only runs once on mount

  const handleUploadClick = () => {
    // Trigger file input
    fileInputRef.current?.click();
  };


  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Check if file is an image
    if (!file.type.startsWith('image/')) {
      sendMessageToSandBox(false, "Please select an image file", TYPE_NOTIFY);
      return;
    }

    try {
      // Convert file to Uint8Array
      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      setUploadedImage(uint8Array);

      // Create preview URL

      sendMessageToSandBox(true, "Image uploaded successfully", TYPE_NOTIFY);
    } catch (error) {
      console.error("Error reading file:", error);
      sendMessageToSandBox(false, "Failed to read image file", TYPE_NOTIFY);
    }
  };

  const handleRemoveBackground = async () => {
    if (!gottenKey || isCreditsInsufficient) {
      if (isCreditsInsufficient) {
        window.open(PRICING, "_blank");
      }
      return;
    }

    setLoading(true);

    try {
      // Determine which images to process
      const imagesToProcess: FigmaImageData[] = uploadedImage
        ? [{ imageBytes: uploadedImage, nodeId: 'uploaded', nodeName: 'Uploaded Image', width: 0, height: 0 }]
        : imagesData;

      if (!imagesToProcess || imagesToProcess.length === 0) {
        sendMessageToSandBox(false, "No image selected", TYPE_NOTIFY);
        setLoading(false);
        return;
      }

      const totalImages = imagesToProcess.length;

      const processedImages: ProcessedImageData[] = [];
      let lastUpdatedCredits: number | undefined;
      let notifiedApiFailure = false;

      // Process each image
      for (let i = 0; i < imagesToProcess.length; i++) {
        const imageData = imagesToProcess[i];
        const progressMsg = `Removing background ${i + 1} / ${totalImages}...`;
        setProgress(progressMsg);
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

            // Track credits
            if (response.updatedCredits !== undefined && response.updatedCredits !== null) {
              lastUpdatedCredits = response.updatedCredits;
            }
          } else {
            console.error(`[RemoveBG] ✗ Image ${i + 1} failed:`, response.msg);
            
            // Track credits even on failure (API already charged)
            if (response.updatedCredits !== undefined && response.updatedCredits !== null) {
              lastUpdatedCredits = response.updatedCredits;
            }
            
            if (!notifiedApiFailure) {
              const errText =
                typeof response.msg === "string" && response.msg.trim()
                  ? response.msg
                  : "Failed to remove background";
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
          console.error(`[RemoveBG] Error processing image ${i + 1}:`, error);
        }
      }

      // Send all processed images back to Figma
      if (processedImages.length > 0) {
        
        // Check if this was an uploaded image (not from Figma selection)
        if (uploadedImage && processedImages[0].nodeId === 'uploaded') {
          // Send uploaded image to be added to Picsart container
          sendMessageToSandBox(true, "", TYPE_UPLOADED_IMAGE, undefined, {
            imageBytes: processedImages[0].imageBytes,
            toolName: "Remove Background"
          });
        } else {
          // Regular Figma selection - replace in place
          sendMessageToSandBox(true, processedImages, TYPE_IMAGEBYTES);
        }

        // Update credits
        if (lastUpdatedCredits !== undefined) {
          sendMessageToSandBox(true, String(lastUpdatedCredits), TYPE_SET_BALANCE);
        }

        // Show success message
        const successMsg = processedImages.length === totalImages
          ? `Successfully removed background from ${processedImages.length} image${processedImages.length > 1 ? 's' : ''}`
          : `Processed ${processedImages.length} of ${totalImages} images (${totalImages - processedImages.length} failed)`;
        sendMessageToSandBox(true, successMsg, TYPE_NOTIFY);

        // Clear uploaded image after processing
        if (uploadedImage) {
          setUploadedImage(null);
        }
      } else if (!notifiedApiFailure) {
        sendMessageToSandBox(false, "Failed to remove background", TYPE_NOTIFY);
      }
    } catch (error) {
      console.error("[RemoveBG] Error:", error);
      sendMessageToSandBox(false, "An error occurred", TYPE_NOTIFY);
    } finally {
      setLoading(false);
      setProgress("");
    }
  };

  // Get button styling based on state
  const getButtonClass = () => {
    if (!hasImages) return "upload-button";
    if (isCreditsInsufficient) {
      return `upload-button no-credits`;
    }
    return "upload-button remove-bg-active";
  };

  const getButtonText = () => {
    if (!hasImages) return "Upload image";
    if (isCreditsInsufficient) return "Buy credits";
    return "Remove Background";
  };

  // Use stable restore height based on API key
  const restoreHeight = WIDGET_HEIGHT_REMOVE_BACKGROUND;

  return (
    <div className="remove-background-container">
      <GuideWindow 
        isOpen={showGuide}
        onClose={() => setShowGuide(false)}
        guideData={REMOVE_BACKGROUND_GUIDE}
        restoreWidth={WIDGET_WIDTH}
        restoreHeight={restoreHeight}
      />

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleFileSelect}
      />
      <div className="remove-background-content">
        {hasImages ? (
          <>
          <div className="upload-area upload-area-active">
            <div className="image-placeholder">
            <img src={imageBlue} alt="Selected" width={78.33} height={78.33} className="placeholder-image" />
            </div>
            <div className="select-text-container">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="#BD99F8" xmlns="http://www.w3.org/2000/svg">
                  <path d="M7.0001 13.6666C7.89143 13.6719 8.7741 13.4906 9.59143 13.1359C10.3848 12.8046 11.1061 12.3226 11.7148 11.7153C12.3221 11.1066 
                  12.8048 10.3859 13.1354 9.59259C13.4908 8.77525 13.6714 7.89192 13.6661 7.00059C13.6708 6.10925 13.4901 5.22659 13.1354 4.40925C12.8041
                  3.61592 12.3214 2.89459 11.7148 2.28592C11.1061 1.67859 10.3848 1.19592 9.5921 0.865254C8.7741 0.509921 7.89143 0.329254 7.0001 0.334587C6.10877 0.329921 5.2261
                    0.510587 4.40877 0.865254C3.61543 1.19659 2.8941 1.67925 2.28543 2.28592C1.6781 2.89459 1.1961 3.61592 0.864766 4.40859C0.509432 5.22659 0.328766 6.10925 0.334099 
                    7.00059C0.329432 7.89192 0.510099 8.77459 0.864766 9.59192C1.1961 10.3853 1.67877 11.1066 2.28543 11.7153C2.8941 12.3226 3.61543 12.8053 4.4081 13.1359C5.2261 
                    13.4913 6.10877 13.6719 7.0001 13.6666ZM10.0128 5.31325C10.1174 5.40725 10.1694 5.52725 10.1694 5.67325C10.1701 5.73859 10.1561 5.80325 10.1294 5.86192C10.1028
                    5.92059 10.0628 5.97392 10.0128 6.01592L6.32943 9.70059L3.98743 7.35859C3.9381 7.31259 3.89877 7.25725 3.8721 7.19525C3.84543 7.13325 3.83143 7.06659 3.83077 
                    6.99925C3.83077 6.86392 3.88277 6.74392 3.98743 6.63925C4.08077 6.54592 4.19543 6.49925 4.33077 6.49925C4.39743 6.49659 4.46343 6.50792 4.52477 6.53192C4.5861 
                    6.55592 4.64277 6.59259 4.6901 6.63925L6.32877 8.29459L9.31143 5.31392C9.40477 5.22059 9.51943 5.17325 9.65477 5.17325C9.72077 5.17059 9.78743 5.18192 9.84877
                      5.20592C9.9101 5.22992 9.96677 5.26659 10.0141 5.31325L10.0128 5.31259V5.31325Z" fill="#BD99F8"/>
              </svg>
              <span>Image is selected</span>
            </div>
            <button 
                className={getButtonClass()}
                onClick={handleRemoveBackground}
                disabled={loading}
              >
                {getButtonText()} 
              </button> 
          </div>
          </>
        ) : (
        <div className="upload-area upload-area-not-active">
          <div className="image-placeholder">
            <img src={imageGrey} alt="Not selected" width={78.33} height={78.33} className="placeholder-image" />
          </div>
          <p className="select-text">Select an image layer</p>
          <p className="or-text">or</p>
          <button className="upload-button" onClick={handleUploadClick}>
            Upload image
          </button>
        </div>
        )}

        {loading && (
          <div className="loading-container">
            <LoadingSpinner />
            {progress && (
              <div className="progress-text">{progress}</div>
            )}
          </div>
        )}
      </div>

      <GuideLink text="View remove background guide" onClick={() => setShowGuide(true)} />
      <Credits />
    </div>
  );
};

export default RemoveBackground;
