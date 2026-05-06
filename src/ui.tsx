/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { BalanceProvider, useBalance } from "./context/BalanceContext";
import { ActiveProvider, useActive } from "./context/ActiveContext";
import {
  Navbar,
  Account,
  ChangeAPIkey,
  RemoveBackground,
  RemoveBackgroundHidden,
  Support,
  Upscale,
  GenerateImage,
  EditImage,
  Welcome,
  Guide,
  IntroPage,
} from "@components/index";
import InAppToast from "@components/InAppToast/InAppToast";
import type { InAppToastState } from "@components/InAppToast/InAppToast";
import { IN_APP_TOAST_EVENT, type InAppToastDetail } from "@utils/appApiError";
import { TabType } from "./types/enums";
import {
  TYPE_ACCOUNT,
  TYPE_ACTION,
  TYPE_GET_BALANCE,
  TYPE_IMAGEBYTES,
  TYPE_KEY,
  TYPE_TAB,
  TYPE_VALIDATE_KEY,
} from "@constants/types";
import "@styles/global.scss";
import { getBalance, sendMessageToSandBox } from "./api";
import type { FigmaImageData } from "../services/ImageProcessor";

const App = () => {
  const { setIsActive } = useActive()
  const [tab, setTab] = useState<TabType>(TabType.WELCOME);
  const {balance, setBalance } = useBalance();
  const [page, setPage] = useState<JSX.Element | null>(null);
  const [apiKey, setApiKey] = useState<string>("");
  const [action, setAction] = useState();
  const [imagesData, setImagesData] = useState<FigmaImageData[]>([]);
  const [imageBytes, setImageBytes] = useState<Uint8Array>(new Uint8Array());
  const [isCreditsInsufficient, setIsCreditsInsufficient] = useState<boolean>(false);
  const [inAppToast, setInAppToast] = useState<InAppToastState>(null);
  /// !!!IMPORTANT
  if (navigator.onLine === false) {
    // eslint-disable-next-line no-restricted-globals
    parent.postMessage({ pluginMessage: "NO_INTERNET_ERR" }, "*");
    return <></>;
  }

  const handleTabChange = (selectedTab: TabType) => {
    if (selectedTab === TabType.ACCOUNT) {
      sendMessageToSandBox(
        true,
        "change height for account page",
        TYPE_ACCOUNT
      );
    }
    setTab(selectedTab);
  };

  const setPageLogic = () => {
    switch (tab) {
      case TabType.WELCOME:
        setPage(
          <Welcome
            balance={balance}
            onToolSelect={(tool: string) => {
              if (tool === 'remove-bg') {
                handleTabChange(TabType.REMOVE_BACKGROUND);
              } else if (tool === 'upscale') {
                handleTabChange(TabType.UPSCALE);
              } else if (tool === 'generate-image') {
                handleTabChange(TabType.TEXT_TO_IMAGE);
              } else if (tool === 'edit-image') {
                handleTabChange(TabType.EDIT_IMAGE);
              }
            }}
          />
        );
        break;
      case TabType.TAB_REMOVE_BACKGROUND_INSTANTLY:
        setPage(
          <RemoveBackgroundHidden gottenKey={apiKey} imagesData={imagesData} />
        );
        break;
      case TabType.REMOVE_BACKGROUND:
        setPage(
          <RemoveBackground
            setImageBytes={setImageBytes}
            gottenKey={apiKey}
            imagesData={imagesData}
            isCreditsInsufficient={isCreditsInsufficient}
          />
        );
        break;
      case TabType.UPSCALE:
        setPage(
          <Upscale
            setImageBytes={setImageBytes}
            gottenKey={apiKey}
            imagesData={imagesData}
            isCreditsInsufficient={isCreditsInsufficient}
          />
        );
        break;
      case TabType.TEXT_TO_IMAGE:
        setPage(<GenerateImage
            gottenKey={apiKey}
            isCreditsInsufficient={isCreditsInsufficient}
          />);
        break;
      case TabType.EDIT_IMAGE:
        setPage(
          <EditImage
            gottenKey={apiKey}
            imagesData={imagesData}
            setImageBytes={setImageBytes}
            onClearFigmaSelection={() => {
              setImagesData([]);
              setImageBytes(new Uint8Array());
            }}
            isCreditsInsufficient={isCreditsInsufficient}
          />
        );
        break;
      case TabType.ACCOUNT:
        setPage(<Account setIsCreditsInsufficient={setIsCreditsInsufficient} gottenKey={apiKey} changeTab={handleTabChange} />);
        break;
      case TabType.SUPPORT:
        setPage(<Support />);
        break;
      case TabType.SET_API_KEY:
        setPage(
          <ChangeAPIkey
            changeKey={setApiKey}
          />
        );
        break;
      case TabType.GUIDE:
        setPage(<Guide />);
        break;
      default:
        setPage(
          <Welcome
            // userName="User"
            balance={balance}
            onToolSelect={(tool: string) => {
              if (tool === 'remove-bg') {
                handleTabChange(TabType.REMOVE_BACKGROUND);
              } else if (tool === 'upscale') {
                handleTabChange(TabType.UPSCALE);
              } else if (tool === 'generate-image') {
                handleTabChange(TabType.TEXT_TO_IMAGE);
              } else if (tool === 'edit-image') {
                handleTabChange(TabType.EDIT_IMAGE);
              }
            }}
          />
        );
    }
  };

  useEffect(() => {
    const messageHandler = async ({
      data: { pluginMessage },
    }: MessageEvent) => {
      if (!pluginMessage) return;
      const { type, payload } = pluginMessage;
      if (type === TYPE_KEY) {
        setApiKey(payload);
        setIsActive(() => true);
        if (payload) {
          sendMessageToSandBox(true, "", TYPE_GET_BALANCE);
          // If we just got an API key and we're not on a specific tab, go to Welcome
          if (tab === TabType.WELCOME || !tab) {
            setTab(TabType.WELCOME);
          }
        }
      } 
      else if (type === TYPE_VALIDATE_KEY) {
        const res = await getBalance(payload);
        if (res.success && res.msg !== 0) {
          setIsActive(() => true);
          sendMessageToSandBox(true, "", TYPE_VALIDATE_KEY);
        } else {
          sendMessageToSandBox(false, "", TYPE_VALIDATE_KEY);
        }
      } 
      else if (type === TYPE_IMAGEBYTES) {
        setIsActive(() => true);
        if (Array.isArray(payload)) {
          setImagesData(payload);
          if (payload.length > 0) {
            setImageBytes(payload[0].imageBytes);
          }
        } else {
          setImageBytes(payload);
          setImagesData([]);
        }
      } else if (type === TYPE_ACTION) {
        setIsActive(() => true);
        setAction(payload);
      } else if (type === TYPE_TAB) {
        setIsActive(() => true);
        setTab(payload);
      } else if (type === TYPE_GET_BALANCE) {
        setIsActive(() => true);
        setBalance(payload);
        payload <= 0 ? setIsCreditsInsufficient(true) : setIsCreditsInsufficient(false);

      }
    };

    window.addEventListener("message", messageHandler);

    return () => {
      
      window.removeEventListener("message", messageHandler);
    };
  }, []);

  useEffect(() => {
    const onInAppToast = (ev: Event) => {
      const e = ev as CustomEvent<InAppToastDetail>;
      const d = e.detail;
      if (!d?.message) return;
      setInAppToast({
        id: Date.now(),
        variant: d.variant,
        message: d.message,
        error: d.error,
      });
      if (d.error?.isCreditError && apiKey) {
        setIsCreditsInsufficient(true);
        getBalance(apiKey).then((res) => {
          if (res.success && typeof res.msg === "number") {
            setBalance(res.msg);
          }
        });
      }
    };
    window.addEventListener(IN_APP_TOAST_EVENT, onInAppToast);
    return () => window.removeEventListener(IN_APP_TOAST_EVENT, onInAppToast);
  }, [apiKey, setBalance]);

  useEffect(() => {
    setPageLogic();
  }, [tab, action, apiKey, imagesData, imageBytes, isCreditsInsufficient, balance]);
  return (
    <div className="main-content">
      <InAppToast toast={inAppToast} onDismiss={() => setInAppToast(null)} />
      <div className="scrollable-content">
           { apiKey && tab !== TabType.GUIDE && <Navbar gottenKey={apiKey} tab={tab} balance={balance} />}
           {apiKey && page}
           {!apiKey && <IntroPage />}      
      </div>
    </div>
  );
};

const rootElement = document.getElementById("root");
if (rootElement) {
  const root = createRoot(rootElement);
  root.render(
    <ActiveProvider>
      <BalanceProvider>
        <App />
      </BalanceProvider>
    </ActiveProvider>
  );
}
