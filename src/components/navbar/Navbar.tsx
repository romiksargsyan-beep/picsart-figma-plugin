import React, { useState } from "react";
import useOutsideClick from "@hooks/useOutsideClick";
import { REMOVE_BG_TAB, UPSCALE_TAB, TEXT_TO_IMAGE_TAB, EDIT_IMAGE_TAB } from "@ui_constants/texts";
import { TabType } from "./../../types/enums";
import { HELP_CENTER, PRICING, SUPPORT } from "@constants/url";
import "./styles.scss";
import { sendMessageToSandBox } from "@api/index";
import { 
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
  TYPE_NAVBAR_MENU_OPEN,
  TYPE_NAVBAR_MENU_CLOSE,
} from "@constants/index";
import { IconRows } from '@picsart/design-system/foundation/icons/IconRows';

interface Props {
  gottenKey: string;
  tab: TabType;
  balance?: number;
}
import { IconCoins } from '@picsart/design-system/foundation/icons/IconCoins';
import { IconHomeOutline } from '@picsart/design-system/foundation/icons/IconHomeOutline';   
import { IconUnlockOutline } from '@picsart/design-system/foundation/icons/IconUnlockOutline';
import { IconBookOpen } from '@picsart/design-system/foundation/icons/IconBookOpen';
import { IconFeedback } from '@picsart/design-system/foundation/icons/IconFeedback';
import { IconSupport } from '@picsart/design-system/foundation/icons/IconSupport';
import { IconAccounts } from '@picsart/design-system/foundation/icons/IconAccounts';
const Navbar: React.FC<Props> = ({ gottenKey, tab, balance = 0 }) => {
  const [showMenu, setShowMenu] = useState<boolean>(false);
  const [initialHeight, setInitialHeight] = useState<number | null>(null);

  const handleMenuClose = () => {
    setShowMenu(false);

    // Send message to restore height
    if (initialHeight !== null) {
      const currentWidth = window.innerWidth;
      sendMessageToSandBox(true, "", TYPE_NAVBAR_MENU_CLOSE, undefined, { 
        initialHeight,
        currentWidth 
      });
      setInitialHeight(null);
    }
  };
  
  const ref = useOutsideClick<HTMLDivElement>(handleMenuClose);

  const getTabConstant = (tabType: TabType): string => {
    switch (tabType) {
      case TabType.REMOVE_BACKGROUND:
        return TAB_REMOVE_BACKGROUND;
      case TabType.UPSCALE:
        return TAB_UPSCALE;
      case TabType.TEXT_TO_IMAGE:
        return TAB_GENERATE_IMAGE;
      case TabType.EDIT_IMAGE:
        return TAB_EDIT_IMAGE;
      case TabType.ACCOUNT:
        return TAB_ACCOUNT;
      case TabType.SUPPORT:
        return TAB_SUPPORT;
      case TabType.SET_API_KEY:
        return TAB_SET_API_KEY;
      case TabType.WELCOME:
        return TAB_WELCOME;
      case TabType.GUIDE:
        return TAB_GUIDE;
      default:
        return TAB_REMOVE_BACKGROUND;
    }
  };

  const handleSelect = (option: TabType): void => {
    if (option === tab) return; // Don't switch if already on the same tab
    
    // Send switch tab message to close and reopen UI with proper height
    const tabConstant = getTabConstant(option);
    sendMessageToSandBox(true, "Switching tab", TYPE_SWITCH_TAB, undefined, { tab: tabConstant });
  };

  const handleMenuClick = () => {
    setShowMenu(prev => {
      const willOpen = !prev;
      if (willOpen) {
        // Opening menu - get current height and width, send open message
        const currentHeight = window.innerHeight;
        const currentWidth = window.innerWidth;
        setInitialHeight(currentHeight);
        sendMessageToSandBox(true, "", TYPE_NAVBAR_MENU_OPEN, undefined, { 
          currentHeight, 
          currentWidth 
        });
      } else {
        // Closing menu - send close message
        if (initialHeight !== null) {
          const currentWidth = window.innerWidth;
          sendMessageToSandBox(true, "", TYPE_NAVBAR_MENU_CLOSE, undefined, { 
            initialHeight,
            currentWidth 
          });
          setInitialHeight(null);
        }
      }
      
      return willOpen;
    });
  };

  const handleMenuItemClick = (option: TabType) => {
    handleSelect(option);
  };

  // const handleRefreshBalance = async () => {
  //   if (!gottenKey || isRefreshing) return;
    
  //   setIsRefreshing(true);
  //   try {
  //     const response = await getBalance(gottenKey);
  //     if (response.success && typeof response.msg === 'number') {
  //       // Update session storage via backend
  //       sendMessageToSandBox(true, String(response.msg), TYPE_SET_BALANCE);
  //       // Update UI state via context
  //       setBalance(() => response.msg as number);
  //       // Trigger balance update message to sync everything
  //       sendMessageToSandBox(true, "", TYPE_GET_BALANCE);
  //     }
  //   } catch (error) {
  //     console.error('Error refreshing balance:', error);
  //   } finally {
  //     setIsRefreshing(false);
  //   }
  // };

  return (
    <div className="navbar-container">
      <div className="options-container">
        <div className="options-container-left">
          <span
          className={`option ${
            tab === TabType.REMOVE_BACKGROUND ? "selected" : ""
          }`}
          onClick={() => handleSelect(TabType.REMOVE_BACKGROUND)}
          tabIndex={1}
          role="button"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleSelect(TabType.REMOVE_BACKGROUND);
            }
          }}
        >
          {REMOVE_BG_TAB}
          </span>
        </div>
        <div className="options-container-left">
          <span
            className={`option ${
              tab === TabType.UPSCALE ? "selected" : ""
            }`}
            onClick={() => handleSelect(TabType.UPSCALE)}
            tabIndex={2}
            role="button"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleSelect(TabType.UPSCALE);
              }
            }}
          >
            {UPSCALE_TAB}
          </span>
        </div>
        <div className="options-container-left">
        <span
          className={`option ${
            tab === TabType.TEXT_TO_IMAGE ? "selected" : ""
          }`}
          onClick={() => handleSelect(TabType.TEXT_TO_IMAGE)}
          tabIndex={3}
          role="button"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleSelect(TabType.TEXT_TO_IMAGE);
            }
          }}
        >
          {TEXT_TO_IMAGE_TAB}
        </span>
        </div>
        <div className="options-container-left">
          <span
            className={`option ${tab === TabType.EDIT_IMAGE ? "selected" : ""}`}
            onClick={() => handleSelect(TabType.EDIT_IMAGE)}
            tabIndex={4}
            role="button"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleSelect(TabType.EDIT_IMAGE);
              }
            }}
          >
            {EDIT_IMAGE_TAB}
          </span>
        </div>
      </div>

      <div className="navbar-right"> 
        {/*<button
          className="refresh-balance-btn"
          onClick={handleRefreshBalance}
          disabled={isRefreshing}
          title="Refresh balance"
          tabIndex={4}
        >
          <IconRefresh 
            width={14} 
            height={14} 
            fill="currentColor"
            className={isRefreshing ? 'spinning' : ''}
          />
        </button>*/}
        <div  
          ref={ref}
          className="hamburger-menu" 
          onClick={handleMenuClick}
          tabIndex={5}
          role="button"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleMenuClick();
            }
          }}
        >
        <div className="hamburger-menu-icon">
          <IconRows width={12} height={12} />
        </div>
        {gottenKey && showMenu && (
          <div className="hamburger-menu-hidden-content">
            
            <div className="credits-section">
              <div className="credits-header">
                <span className="credits-label">Credits</span>
                <span className="credits-usage">
                  <i className="fa-solid fa-coins"></i>
                  {/* {balance < 200 ? balance/200 + ' used' : balance } */}
                  <IconCoins fill="#FFFFFF" width={10} height={10} /> {balance + '/200' + ' used'}
                </span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${(balance / 200) * 100}%` }}></div>
              </div>
              <button className="upgrade-plan-btn" onClick={() => window.open(PRICING, "_blank")}>
                Upgrade plan
              </button>
              <button
                className={`buy-credits-btn${balance < 50 ? " buy-credits-btn--low-balance" : ""}`}
                onClick={() => window.open(PRICING, "_blank")}
              >
                Buy credits
              </button>
            </div>

            <span 
              className="menu-item"
              onClick={() => handleMenuItemClick(TabType.WELCOME)}
              tabIndex={6}
              role="button"
            >
           <IconHomeOutline fill="#FFFFFF" />
           <span>Home</span>
            </span>
            <span 
              className="menu-item"
              onClick={() => handleMenuItemClick(TabType.SET_API_KEY)}
              tabIndex={7}
              role="button"
            >
              <IconUnlockOutline fill="#FFFFFF" />
              <span>Set API key</span>
            </span>
            <span 
              className="menu-item"
              onClick={() => handleMenuItemClick(TabType.GUIDE)}
              tabIndex={8}
              role="button"
            >
              <IconBookOpen fill="#FFFFFF" />
              <span>Guide</span>
            </span>
            <span 
              className="menu-item"
              onClick={() => window.open(HELP_CENTER, "_blank")}
              tabIndex={9}
              role="button"
            >
              <IconFeedback fill="#FFFFFF" />
              <span>Feedback</span>
            </span>
            <span 
              className="menu-item"
              onClick={() => window.open(SUPPORT, "_blank")}
              tabIndex={10}
              role="button"
            >
              <IconSupport fill="#FFFFFF" />
              <span>Support</span>
            </span>
            <span 
              className="menu-item account-item"
              onClick={() => handleMenuItemClick(TabType.ACCOUNT)}
              tabIndex={11}
              role="button"
            >
              <IconAccounts fill="#FFFFFF" />
              <span>Account</span>
            </span>
          </div>
        )}
        </div>
      </div>
    </div>
  );
};

export default Navbar;
