import React, { useEffect, useState } from "react";
import { 
  WIDGET_WIDTH,
  WIDGET_WIDTH_GUIDE, 
  WIDGET_HEIGHT_GUIDE, 
  WIDGET_HEIGHT_UPSCALE_WITHOUT_KEY
} from "@constants/index";
import { GuideContent } from "../../types/guide";
import GettingStartedImages from "./GettingStartedImages";
import RemoveBackgroundImages from "./RemoveBackgroundImages";
import UpscaleImages from "./UpscaleImages";
import GenerateImageImages from "./GenerateImageImages";
import "./styles.scss";
import { IconArrowUpRight } from '@picsart/design-system/foundation/icons/IconArrowUpRight';
import { IconArrowLeft } from '@picsart/design-system/foundation/icons/IconArrowLeft';
interface GuideWindowProps {
  isOpen: boolean;
  onClose: () => void;
  guideData: GuideContent;
  restoreWidth?: number;
  restoreHeight?: number;
}


const GuideWindow: React.FC<GuideWindowProps> = ({ 
  isOpen, 
  onClose, 
  guideData,
  restoreWidth = WIDGET_WIDTH,
  restoreHeight = WIDGET_HEIGHT_UPSCALE_WITHOUT_KEY
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isDarkMode, setIsDarkMode] = useState(
    window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
  );

  useEffect(() => {
    if (isOpen) {
      setCurrentSlide(0);
      // Resize to large window
      parent.postMessage(
        { pluginMessage: { success: true, type: "RESIZE_WINDOW", width: WIDGET_WIDTH_GUIDE, height: WIDGET_HEIGHT_GUIDE } },
        "*"
      );
    }
  }, [isOpen]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      setIsDarkMode(e.matches);
    };
    
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Get appropriate images based on dark mode
  const getSlideImages = (slide: typeof currentSlideData): string | string[] => {
    if (isDarkMode && slide.imagesDark) {
      return slide.imagesDark;
    }
    return slide.images || '';
  };

  const handleClose = () => {
    // Restore original size when closing
    parent.postMessage(
      { pluginMessage: { success: true, type: "RESIZE_WINDOW", width: restoreWidth, height: restoreHeight } },
      "*"
    );
    setCurrentSlide(0);
    onClose();
  };

  const handleNext = () => {
    if (currentSlide < guideData.slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const handlePrevious = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  if (!isOpen) return null;

  const currentSlideData = guideData.slides[currentSlide];
  const totalSlides = guideData.slides.length;

  return (
    <div className="guide-window">
      <div className="guide-window-content">
        <div className="guide-layout">
          {/* Left Side - Static Content */}
          <div className="guide-left">
            <div className="guide-content-scrollable">
              {/* Progress Indicator */}
              <div className="guide-top-part">
              <div className="guide-progress-indicator">
                {guideData.slides.map((_, index) => (
                  <div 
                    key={index} 
                    className={`progress-segment ${index <= currentSlide ? 'active' : ''}`}
                  />
                ))}
              </div>
              
              <div className="guide-category">{guideData.category}</div>
              {currentSlideData.subtitle && (
                <div className="guide-subtitle">{currentSlideData.subtitle}</div>
              )}
              
              <div className="guide-items">
                {currentSlideData.items.map((item, index) => (
                  <div key={index} className={`guide-item ${!item.number ? 'no-number' : ''}`}>
                    {item.number && (
                      <div className="item-number">{item.number}</div>
                    )}
                    <div className="item-content">
                      <div className="item-title">
                        {item.title && (
                          <span className="item-title-text" dangerouslySetInnerHTML={{ __html: item.title }}></span>
                        )}
                        {item.strong && (
                          <span className="item-strong">{item.strong} </span>
                        )}
                      </div>
                      {item.description && (
                        <div className="item-description" dangerouslySetInnerHTML={{ __html: item.description }}></div>
                      )}
                    </div>
                  </div>
                ))}
              </div>


              {currentSlideData.infoBox && (
                <div className="guide-info-box">
                  <div className="info-box-title">{currentSlideData.infoBox.title}</div>
                  {currentSlideData.infoBox.description && (
                    <div className="info-box-description">{currentSlideData.infoBox.description}</div>
                  )}
                  {currentSlideData.infoBox.items && (
                    <div className="info-box-items">
                      {currentSlideData.infoBox.items.map((item, index) => (
                        <div key={index} className="info-box-item">
                          {item.icon && <span className="item-icon">{item.icon}</span>}
                          <span className="item-text">
                            <strong>{item.boldText}</strong> {item.normalText}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  {currentSlideData.infoBox.links && currentSlideData.infoBox.links.length > 0 && (
                    <div className="info-box-links">
                      { currentSlideData.infoBox.links.length > 0 && currentSlideData.infoBox.links.map((link, index) => (
                          <a 
                          key={index}
                          href={link.url}
                          target="_blank"
                          rel="noreferrer"
                          className="guide-link-item"
                          >
                          🔗
                          <span className="guide-link-text">{link.text}     
                              <IconArrowUpRight width={16} height={16} fill="#000000" /> 
                          </span>
                          </a>                    
                        ))}
                    </div>
                  )}
                </div>
              )}

              {currentSlideData.links && currentSlideData.links.length > 0 && (
                <div className="guide-links">
                  {currentSlideData.links.map((link, index) => (
                       <a 
                      key={index}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="guide-link-item"
                    >
                      🔗
                      <span className="guide-link-text">{link.text}     
                          <IconArrowUpRight width={16} height={16} fill="#000000" /> 
                      </span>
                    </a>
                  ))}
                </div>
              )}


              </div>
            </div>
            <div className="guide-footer">
              <div className="guide-navigation">
                {
                  currentSlide === totalSlides - 1 ? (
                   <>
                    <button 
                    type="button"
                    className="nav-button prev" 
                    onClick={handlePrevious}
                    disabled={currentSlide === 0}
                    >
                      <IconArrowLeft width={16} height={24} fill={isDarkMode ? "#BD99F8" : "#000000"} />
                    </button>
                    <button 
                      type="button"
                      className="nav-button close" 
                      onClick={handleClose}
                    >
                      Close
                    </button>
                   </>
                  ) : (
                    <button   
                      type="button"
                      className="nav-button next" 
                      onClick={handleNext}
                      disabled={currentSlide === totalSlides - 1}
                    >
                      Next
                    </button>
                  )
                }
              
              </div>
            </div>
          </div>

          {/* Right Side - Image */}
          <div 
            className={`guide-right ${isDarkMode ? 'dark-mode-bg' : ''}`}
          >
            {currentSlideData.images ? (
              <>
                {guideData.guideType === "getting-started" && (
                  <GettingStartedImages 
                    images={getSlideImages(currentSlideData)} 
                    imageAlt={currentSlideData.imageAlt}
                    slideIndex={currentSlide}
                  />
                )}
                {guideData.guideType === "remove-background" && (
                  <RemoveBackgroundImages 
                    images={getSlideImages(currentSlideData)} 
                    slideIndex={currentSlide}
                  />
                )}
                {guideData.guideType === "upscale" && (
                  <UpscaleImages 
                    images={getSlideImages(currentSlideData)} 
                    imageAlt={currentSlideData.imageAlt}
                    slideIndex={currentSlide}
                  />
                )}
                {guideData.guideType === "generate-image" && (
                  <GenerateImageImages 
                    images={getSlideImages(currentSlideData)} 
                    imageAlt={currentSlideData.imageAlt}
                    slideIndex={currentSlide}
                  />
                )}
              </>
            ) : (
              // Placeholder if no image
              <div className="guide-image-placeholder">
                <div className="image-content" data-slide={currentSlide + 1}>
                  Slide {currentSlide + 1} Image es
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GuideWindow;

