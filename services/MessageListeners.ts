import ImageProcessor from "@services/ImageProcessor";
import { sendImageSelectionStatus } from "@services/ImageProcessor";
import AccountController from "../controllers/AccountController";
import SupportController from "../controllers/SupportController";
import CustomSessionStorage from "./CustomSessionStorage";
import {
  TYPE_IMAGEBYTES,
  TYPE_NOTIFY,
  API_KEY_NAME,
  KEY_SET,
  TYPE_SET_KEY,
  TYPE_CLOSE_PLUGIN,
  TYPE_GENERATED_IMAGES,
  TYPE_SWITCH_TAB,
  TAB_REMOVE_BACKGROUND,
  TAB_UPSCALE,
  TAB_ACCOUNT,
  TAB_SUPPORT,
  TAB_GENERATE_IMAGE,
  TAB_EDIT_IMAGE,
  TAB_SET_API_KEY,
  TAB_WELCOME,
  TAB_GUIDE,
  TYPE_KEY,
  TYPE_TAB,
  WIDGET_WIDTH,
  WIDGET_HEIGHT_WITH_KEY,
  WIDGET_HEIGHT_WITHOUT_KEY,
  WIDGET_HEIGHT_UPSCALE_WITH_KEY,
  WIDGET_HEIGHT_UPSCALE_WITHOUT_KEY,
  WIDGET_HEIGHT_GENERATE_IMAGE,
  WIDGET_HEIGHT_EDIT_IMAGE_WITH_ADVANCED_SETTINGS,
  WIDGET_HEIGHT_WELCOME,
  WIDGET_WIDTH_GUIDE,
  WIDGET_HEIGHT_GUIDE,
  TYPE_SET_BALANCE,
  TYPE_GET_BALANCE,
  TYPE_UPLOADED_IMAGE,
  // TYPE_NAVBAR_MENU_OPEN,
} from "@constants/index";
import { getBalance } from "@api/index";

// Mapping from TAB constants to UI TabType enum values
const getTabUIValue = (tabConstant: string): string => {
  switch (tabConstant) {
    case TAB_REMOVE_BACKGROUND:
      return "Remove BG";
    case TAB_UPSCALE:
      return "Upscale";
    case TAB_SET_API_KEY:
      return "Set API Key";
    case TAB_GENERATE_IMAGE:
      return "Generate image";
    case TAB_ACCOUNT:
      return "Account Balance";
    case TAB_SUPPORT:
      return "Support";
    case TAB_WELCOME:
      return "Welcome";
    case TAB_EDIT_IMAGE:
      return "Edit Image";
    case TAB_GUIDE:
      return "Guide";
    default:
      return "Remove BG";
  }
};

export const setMessageListeners = (figma : PluginAPI) => {
  figma.ui.onmessage = async (response) => {
    // UI → main thread: toasts must work for both success and error (`success: false`).
    if (response.type === TYPE_NOTIFY) {
      // Success / error copy is shown as in-plugin toasts (snackbars) from the UI iframe.
      return;
    }

    if (response.success) {
      if (response.type === TYPE_CLOSE_PLUGIN) figma.closePlugin();
      if (response.type === "RESIZE_WINDOW") {
        figma.ui.resize(response.width, response.height);
      }
      if (response.type === TYPE_IMAGEBYTES) {
        // Handle both array (multiple images) and single image
        if (Array.isArray(response.msg)) {
          // Multiple images with nodeId mapping
          await ImageProcessor.setMultipleFetchedImages(response.msg);
          // Message notification is handled inside setMultipleFetchedImages
        } else {
          // Legacy: single image - convert to array format
          const selectedNodes = figma.currentPage.selection;
          if (selectedNodes.length > 0) {
            const processedImages = [{
              nodeId: selectedNodes[0].id,
              imageBytes: response.msg,
              scaleFactor: response.scaleFactor
            }];
            await ImageProcessor.setMultipleFetchedImages(processedImages);
          } else {
            figma.notify("No node selected");
          }
        }
      }

      if (response.type === TYPE_GENERATED_IMAGES) {
        if (response.isEditImage && response.selectedNodeId) {
          const res = await ImageProcessor.replaceAndAddGeneratedImages(
            response.selectedNodeId,
            response.images,
            response.prompt,
            {
              primaryIndex: response.editImagePrimaryIndex,
              originalBytes: response.editImageBeforeBytes,
            }
          );
          figma.notify(res);
        } else {
          const res = await ImageProcessor.addGeneratedImages(
            response.images,
            response.prompt
          );
          figma.notify(res);
        }
      }

      if (response.type === TYPE_UPLOADED_IMAGE) {
        const res = await ImageProcessor.addUploadedProcessedImage(
          response.imageBytes,
          response.toolName
        );
        figma.notify(res);
      }

      if (response.type === TYPE_SWITCH_TAB) {
        // Small delay to ensure any pending operations complete before switching
        setTimeout(async () => {
          try {
            const apiKey = await figma.clientStorage.getAsync(API_KEY_NAME);
            
            // Always show UI first (don't recreate it)
            figma.ui.show();
            
            const sessionStorage: CustomSessionStorage = CustomSessionStorage.getInstance();
            
            // Update balance if we have an API key and no current session
            if (apiKey && !sessionStorage.getCurrentSession()) {
              getBalance(apiKey).then((balance) => {
                sessionStorage.setBalance(balance.msg as number);
                sessionStorage.setCurrentSession();
                figma.ui.postMessage({
                  type: TYPE_GET_BALANCE,
                  payload: sessionStorage.getBalance(),
                });
              });
            }
            
            // Send API key to UI first
            figma.ui.postMessage({
              type: TYPE_KEY,
              payload: apiKey || "",
            });
            
            switch (response.tab) {
              case TAB_REMOVE_BACKGROUND:
                figma.ui.resize(WIDGET_WIDTH, apiKey ? WIDGET_HEIGHT_WITH_KEY : WIDGET_HEIGHT_WITHOUT_KEY);
                sendImageSelectionStatus();
                figma.ui.postMessage({
                  type: TYPE_TAB,
                  payload: getTabUIValue(TAB_REMOVE_BACKGROUND),
                });
                break;
                
              case TAB_UPSCALE:
                figma.ui.resize(WIDGET_WIDTH, apiKey ? WIDGET_HEIGHT_UPSCALE_WITH_KEY : WIDGET_HEIGHT_UPSCALE_WITHOUT_KEY);
                sendImageSelectionStatus();
                figma.ui.postMessage({
                  type: TYPE_TAB,
                  payload: getTabUIValue(TAB_UPSCALE),
                });
                break;
                
              case TAB_GENERATE_IMAGE:
                figma.ui.resize(WIDGET_WIDTH, WIDGET_HEIGHT_GENERATE_IMAGE);
                sendImageSelectionStatus();
                figma.ui.postMessage({
                  type: TYPE_TAB,
                  payload: getTabUIValue(TAB_GENERATE_IMAGE),
                });
                if (apiKey) {
                  figma.ui.postMessage({
                    type: TYPE_GET_BALANCE,
                    payload: sessionStorage.getBalance(),
                  });
                }
                break;

              case TAB_EDIT_IMAGE:
                figma.ui.resize(WIDGET_WIDTH, WIDGET_HEIGHT_EDIT_IMAGE_WITH_ADVANCED_SETTINGS);
                sendImageSelectionStatus();
                figma.ui.postMessage({
                  type: TYPE_TAB,
                  payload: getTabUIValue(TAB_EDIT_IMAGE),
                });
                if (apiKey) {
                  figma.ui.postMessage({
                    type: TYPE_GET_BALANCE,
                    payload: sessionStorage.getBalance(),
                  });
                }
                break;

              case TAB_SET_API_KEY:
                figma.ui.resize(WIDGET_WIDTH, apiKey ? WIDGET_HEIGHT_WITH_KEY : WIDGET_HEIGHT_WITHOUT_KEY);
                figma.ui.postMessage({
                  type: TYPE_TAB,
                  payload: getTabUIValue(TAB_SET_API_KEY),
                });
                break;
                
              case TAB_ACCOUNT:
                AccountController();
                break;
                
              case TAB_SUPPORT:
                SupportController();
                break;
                
              case TAB_WELCOME:
                figma.ui.resize(WIDGET_WIDTH, WIDGET_HEIGHT_WELCOME);
                figma.ui.postMessage({
                  type: TYPE_TAB,
                  payload: getTabUIValue(TAB_WELCOME),
                });
                break;
                
              case TAB_GUIDE:
                figma.ui.resize(WIDGET_WIDTH_GUIDE, WIDGET_HEIGHT_GUIDE);
                figma.ui.postMessage({
                  type: TYPE_TAB,
                  payload: getTabUIValue(TAB_GUIDE),
                });
                break;
                
              default:
                // Fallback to remove background
                figma.ui.resize(WIDGET_WIDTH, apiKey ? WIDGET_HEIGHT_WITH_KEY : WIDGET_HEIGHT_WITHOUT_KEY);
                sendImageSelectionStatus();
                figma.ui.postMessage({
                  type: TYPE_TAB,
                  payload: getTabUIValue(TAB_WELCOME),
                });
            }
          } catch (error) {
            console.error('Error during tab switch:', error);
            figma.notify('Failed to switch tab');
          }
        }, 100);
        
        return; // Exit early to avoid other processing
      }

      if (response.type === "OPEN_GUIDE") {
        // Get actual Figma viewport dimensions
        const viewport = figma.viewport.bounds;
        
        // Set constraints for guide window
        const minWidth = 800;
        const minHeight = 600;
        const maxWidth = 1200;
        const maxHeight = 700;
        
        // Calculate 70% of viewport width and 60% of viewport height
        // This gives us approximately 1200×700 for larger viewports
        let targetWidth = viewport.width * 0.7;
        let targetHeight = viewport.height * 0.6;
        
        // Apply min/max constraints
        targetWidth = Math.max(minWidth, Math.min(maxWidth, targetWidth));
        targetHeight = Math.max(minHeight, Math.min(maxHeight, targetHeight));
        
        // Round to whole pixels
        targetWidth = Math.round(targetWidth);
        targetHeight = Math.round(targetHeight);
        
        // Resize the plugin window
        figma.ui.resize(targetWidth, targetHeight);
      }
      
      if (response.type === "CLOSE_GUIDE") {
        // Restore to standard plugin size
        figma.ui.resize(320, 300);
      }

      if (response.type === TYPE_SET_KEY) {
        figma.clientStorage.setAsync(API_KEY_NAME, response.msg).then(() => {
          figma.notify(KEY_SET);
        });
      }
      if (response.type === TYPE_SET_BALANCE) {
        const sessionStorage: CustomSessionStorage = CustomSessionStorage.getInstance();
        sessionStorage.setBalance(response.msg);
        figma.ui.postMessage({
          type: TYPE_GET_BALANCE,
          payload: sessionStorage.getBalance(),
        });
      }

      if (response.type === TYPE_GET_BALANCE) {
        const sessionStorage: CustomSessionStorage = CustomSessionStorage.getInstance();
        figma.ui.postMessage({
          type: TYPE_GET_BALANCE,
          payload: sessionStorage.getBalance(),
        });
      }

      // if (response.type === TYPE_NAVBAR_MENU_OPEN) {
      //   // Get the initial height from the UI and expand to 450 if needed
      //   const currentHeight = response.currentHeight || 300;
      //   const currentWidth = response.currentWidth || 320;
        
      //   // If current height is less than 440px, expand to 440px
      //   if (currentHeight < 450) {
      //     figma.ui.resize(currentWidth, 450);
      //   }
      // }
    }
  };
};
