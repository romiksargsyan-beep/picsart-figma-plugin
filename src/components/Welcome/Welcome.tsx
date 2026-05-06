import React, { useState, useEffect } from "react";
import "./styles.scss";
import { WIDGET_WIDTH, WIDGET_HEIGHT_WELCOME } from "@constants/index";
import { IconCrossCircleFilled } from '@picsart/design-system/foundation/icons/IconCrossCircleFilled';
import { IconCoins } from '@picsart/design-system/foundation/icons/IconCoins';import Credits from "@components/Credits/Credits";
                <span>5</span>

const removeBgImage = "https://cdn-cms-uploads.picsart.com/cms-uploads/7cc1caed-e5cb-4999-8c91-a1d4e1bb6fd4.jpg";
const upscaleImage = "https://cdn-cms-uploads.picsart.com/cms-uploads/431665fe-e9ae-4370-9539-695a3716c3df.jpg";
const generateImageBg = "https://cdn-cms-uploads.picsart.com/cms-uploads/04af92ed-c438-4696-b52a-f3d356cedc53.jpg";
const editImageBg = "https://cdn.picsart.io/f4e49003-9a9f-4ece-882a-0f03129ffaf6.png";

const upscaleImageDark = "https://cdn-cms-uploads.picsart.com/cms-uploads/f45f4c60-28f6-4e7f-b0eb-1a5e5dbc2b0c.png";
const removeBgImageDark = "https://cdn-cms-uploads.picsart.com/cms-uploads/8fd13a92-0392-43df-a31b-6aca6b988865.png";
const generateImageBgDark = "https://cdn-cms-uploads.picsart.com/cms-uploads/a8e96950-74d8-4d3c-8b4b-c399f151b4ec.png";
const editImageBgDark = "https://cdn.picsart.io/f4e49003-9a9f-4ece-882a-0f03129ffaf6.png";

interface WelcomeProps {
  // userName: string;
  balance: number;
  onToolSelect: (tool: string) => void;
}

const Welcome: React.FC<WelcomeProps> = ({ balance, onToolSelect }) => {
  const [showBanner, setShowBanner] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(
    window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
  );

  // Set window height when Welcome page mounts
  useEffect(() => {
    parent.postMessage(
      { 
        pluginMessage: { 
          success: true, 
          type: "RESIZE_WINDOW", 
          width: WIDGET_WIDTH, 
          height: WIDGET_HEIGHT_WELCOME 
        } 
      }, 
      "*"
    );
  }, []);

  // Listen for dark mode changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      setIsDarkMode(e.matches);
    };
    
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Get the appropriate image based on dark mode
  const getToolImage = (tool: string): string => {
    if (isDarkMode) {
      switch (tool) {
        case 'remove-bg':
          return removeBgImageDark;
        case 'upscale':
          return upscaleImageDark;
        case 'generate-image':
          return generateImageBgDark;
        case 'edit-image':
          return editImageBgDark;
        default:
          return removeBgImageDark;
      }
    } else {
      switch (tool) {
        case 'remove-bg':
          return removeBgImage;
        case 'upscale':
          return upscaleImage;
        case 'generate-image':
          return generateImageBg;
        case 'edit-image':
          return editImageBg;
        default:
          return removeBgImage;
      }
    }
  };

  return (
    <div className="welcome-container">
      <div className="welcome-content">
        {showBanner && (
          <div className="credits-banner">
            <div className="banner-content">
              <div className="confetti-animation">
                <div className="confetti-animation-content">
                🎉
                </div>
              </div>
              <div className="banner-text">
                <h3 className="user-name">Hello</h3>
                <p className="credits-message">
                  You've got <strong>{balance} free credits</strong> to try Picsart tools
                </p>
              </div>
            </div>
            <button className="close-banner" onClick={() => setShowBanner(false)}>
            <IconCrossCircleFilled fill="#666666" />
            </button>
          </div>
        )}

        <div className="tools-section">
          <h4 className="tools-title">Tools to try</h4>
          <div className="tools-grid">
            <div className="tool-card" onClick={() => onToolSelect('remove-bg')}>
              <div className="tool-image" style={{ background: "white", backgroundSize: "cover", backgroundPosition: "center", backgroundImage: `url(${getToolImage('remove-bg')})` }}>
              </div>
              <div className="tool-content">
                <span className="tool-name">Remove BG</span>
              </div>
              <div className="credit-badge">
                <IconCoins fill="#FFFFFF"/>
                <span>5</span>
              </div>
            </div>

            <div className="tool-card" onClick={() => onToolSelect('upscale')}>
              <div className="tool-image" style={{ backgroundImage: `url(${getToolImage('upscale')})` }}>
              </div>
              <div className="tool-content">
                <span className="tool-name">Upscale</span>
              </div>
              <div className="credit-badge">
                <IconCoins fill="#FFFFFF"/>
                <span>5</span>
              </div>
            </div>

            <div className="tool-card" onClick={() => onToolSelect('generate-image')}>
              <div className="tool-image" style={{ backgroundImage: `url(${getToolImage('generate-image')})` }}>
              </div>
              <div className="tool-content">
                <span className="tool-name">Generate Image</span>
              </div>
              <div className="credit-badge">
                <IconCoins fill="#FFFFFF"/>
                <span>4</span>
              </div>
            </div>

            <div className="tool-card" onClick={() => onToolSelect('edit-image')}>
              <div className="tool-image" style={{ backgroundImage: `url(${getToolImage('edit-image')})` }}>
              </div>
              <div className="tool-content">
                <span className="tool-name">Edit Image</span>
              </div>
              <div className="credit-badge">
                <IconCoins fill="#FFFFFF"/>
                <span>2</span>
              </div>
            </div>
          </div>
        </div>
        <Credits />
      </div>


    </div>
  );
};

export default Welcome;


