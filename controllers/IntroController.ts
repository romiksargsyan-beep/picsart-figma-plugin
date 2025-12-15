import commands from "@constants/commands";
import {
  API_KEY_NAME,
  WIDGET_WIDTH,
  WIDGET_HEIGHT_INTRO_PAGE,
  TYPE_TAB,
  TAB_INTRO_PAGE,
  TYPE_SET_KEY,
  TYPE_SET_BALANCE,
} from "@constants/index";
import routeCommand from "@routes/CommandRouter";
import { sendImageSelectionStatus } from "@services/ImageProcessor";
import CustomSessionStorage from "../services/CustomSessionStorage";

const IntroController = async () => {
  if (figma.command === commands.COMMAND_SUPPORT) {
    routeCommand();
    return;
  }
  const postMsg = {
    type: TYPE_TAB,
    payload: TAB_INTRO_PAGE,
  };
  
  figma.showUI(__html__, {
    visible: true,
    themeColors: true,
    width: WIDGET_WIDTH,
    height: WIDGET_HEIGHT_INTRO_PAGE,
  });
  setTimeout(() => {
    figma.ui.postMessage(postMsg);
    sendImageSelectionStatus();
    figma.ui.onmessage = (response) => {
      if (response.success) {
        if (response.type === TYPE_SET_KEY) {
          figma.clientStorage.setAsync(API_KEY_NAME, response.msg).then(() => {
            routeCommand(true);
          });
        } else if (response.type === TYPE_SET_BALANCE) {
          const sessionStorage: CustomSessionStorage = CustomSessionStorage.getInstance();
          sessionStorage.setBalance(response.msg as number);
        }
      }
    };
  }, 300);
};

export default IntroController;
