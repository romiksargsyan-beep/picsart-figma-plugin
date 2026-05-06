import commands from "@constants/commands";
import {
  API_KEY_NAME,
  WIDGET_WIDTH,
  TYPE_TAB,
  TAB_REMOVE_BACKGROUND,
  TAB_EDIT_IMAGE,
  TAB_GENERATE_IMAGE,
  TYPE_SET_KEY,
  TYPE_SET_BALANCE,
  WIDGET_HEIGHT_INTRO_PAGE,
} from "@constants/index";
import routeCommand from "@routes/CommandRouter";
import { sendImageSelectionStatus } from "@services/ImageProcessor";
import { UPSCALE_TAB } from "@ui_constants/texts";
import CustomSessionStorage from "../services/CustomSessionStorage";

const IntroController = async () => {
  if (figma.command === commands.COMMAND_SUPPORT) {
    routeCommand();
    return;
  }
  const getInitialTab = () => {
    switch (figma.command) {
      case commands.COMMAND_REMOVEBACKGROUND:
        return TAB_REMOVE_BACKGROUND;
      case commands.COMMAND_GENERATE_IMAGE:
        return TAB_GENERATE_IMAGE;
      case commands.COMMAND_APPLY_IMAGE:
        return TAB_EDIT_IMAGE;
      default:
        return UPSCALE_TAB;
    }
  };

  const postMsg = {
    type: TYPE_TAB,
    payload: getInitialTab(),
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
