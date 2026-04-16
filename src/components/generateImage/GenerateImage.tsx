import React, { useState, useEffect, useRef } from "react";
import { generateImage, checkGenerateImageStatus, downloadGeneratedImages, sendMessageToSandBox, getBalance } from "@api/index";
import {
  PRICING,
  GENERATING_IMAGE,
  TYPE_NOTIFY,
  TYPE_GENERATED_IMAGES,
  STYLE_OPTIONS,
  ASPECT_RATIO_OPTIONS,
  ASPECT_RATIO_DIMENSIONS,
  PRESET_TAGS,
  DEFAULT_STYLE,
  DEFAULT_ASPECT_RATIO,
  DEFAULT_NEGATIVE_PROMPT,
  DEFAULT_IMAGE_COUNT,
  IMAGE_COUNT_MIN,
  IMAGE_COUNT_MAX,
  GENERATE_IMAGE_MODEL_OPTIONS,
  DEFAULT_GENERATE_IMAGE_MODEL,
  getNextPromptExample,
  TYPE_SET_BALANCE,
  WIDGET_WIDTH,
  WIDGET_HEIGHT_GENERATE_IMAGE,
  WIDGET_HEIGHT_GENERATE_IMAGE_WITH_ADVANCED_SETTINGS,
  getModelDisplayName,
} from "@constants/index";
import { Button, LoadingSpinner, GuideWindow } from "@components/index";
import { GENERATE_IMAGE_GUIDE } from "../../ui_constants/guideData";
import { BtnType } from "../../types/enums";
import GuideLink from "@components/guideLink";
import "./styles.scss";
import { IconRefresh } from '@picsart/design-system/foundation/icons/IconRefresh';
import Credits from "@components/Credits/Credits";

interface GenerateImageProps {
  gottenKey: string;
  isCreditsInsufficient: boolean;
}

const GenerateImage: React.FC<GenerateImageProps> = ({
  gottenKey,
  isCreditsInsufficient,
}) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [prompt, setPrompt] = useState<string>("");
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showAdvancedSettings, setShowAdvancedSettings] = useState<boolean>(false);
  const [showAdvancedOptions, setShowAdvancedOptions] = useState<boolean>(false);
  const [aspectRatio, setAspectRatio] = useState<string>(DEFAULT_ASPECT_RATIO);
  const [style, setStyle] = useState<string>(DEFAULT_STYLE);
  const [imageModel, setImageModel] = useState<string>(DEFAULT_GENERATE_IMAGE_MODEL);
  const [imageCountDraft, setImageCountDraft] = useState<string>(() =>
    String(DEFAULT_IMAGE_COUNT),
  );
  const [currentPromptIndex, setCurrentPromptIndex] = useState<number>(-1);
  const [showGuide, setShowGuide] = useState<boolean>(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const clampImageCount = (n: number) =>
    Math.min(IMAGE_COUNT_MAX, Math.max(IMAGE_COUNT_MIN, Math.round(n)));

  const normalizeImageCountDraft = (): number => {
    const n = parseInt(imageCountDraft, 10);
    const c = clampImageCount(Number.isNaN(n) ? IMAGE_COUNT_MIN : n);
    setImageCountDraft(String(c));
    return c;
  };

  const stepImageCount = (delta: number) => {
    const n = parseInt(imageCountDraft, 10);
    const base = Number.isNaN(n) ? IMAGE_COUNT_MIN : clampImageCount(n);
    setImageCountDraft(String(clampImageCount(base + delta)));
  };

  const handleImageCountInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (raw === "") {
      setImageCountDraft("");
      return;
    }
    const n = parseInt(raw, 10);
    if (Number.isNaN(n)) {
      return;
    }
    setImageCountDraft(String(clampImageCount(n)));
  };

  const arrowStepperBaseCount = (() => {
    const n = parseInt(imageCountDraft, 10);
    return Number.isNaN(n) ? IMAGE_COUNT_MIN : clampImageCount(n);
  })();

  // Set window height once when component mounts
  useEffect(() => {
    parent.postMessage(
      { 
        pluginMessage: { 
          success: true, 
          type: "RESIZE_WINDOW", 
          width: WIDGET_WIDTH, 
          height: WIDGET_HEIGHT_GENERATE_IMAGE 
        } 
      },
      "*"
    );
  }, []);

  // Handle delayed appearance of advanced options
  useEffect(() => {
    if (showAdvancedSettings) {
      const timeout = setTimeout(() => {
        setShowAdvancedOptions(true);
      }, 10);
      return () => clearTimeout(timeout);
    } else {
      setShowAdvancedOptions(false);
    }
  }, [showAdvancedSettings]);

  // Resize UI when advanced settings toggle
  useEffect(() => {
    const newHeight = showAdvancedSettings ? WIDGET_HEIGHT_GENERATE_IMAGE_WITH_ADVANCED_SETTINGS : WIDGET_HEIGHT_GENERATE_IMAGE;
    
    parent.postMessage(
      { 
        pluginMessage: { 
          success: true, 
          type: "RESIZE_WINDOW", 
          width: WIDGET_WIDTH, 
          height: newHeight
        } 
      },
      "*"
    );
  }, [showAdvancedSettings]);

  const pollForCompletion = async (inferenceId: string, key: string, originalPrompt: string) => {
    const maxAttempts = 30; 
    let attempts = 0;
    let isPolling = true;

    const poll = async (): Promise<void> => {
      if (!isPolling || attempts >= maxAttempts) {
        if (attempts >= maxAttempts) {
          sendMessageToSandBox(false, "Image generation timed out", TYPE_NOTIFY);
        }
        setLoading(false);
        return;
      }

      attempts++;
      
      try {
        const statusResult = await checkGenerateImageStatus(inferenceId, key);
        if (!isPolling) return; 
        if (statusResult.status === "success" && statusResult.imageUrls) {
          isPolling = false;
          const downloadResult = await downloadGeneratedImages(statusResult.imageUrls);
          if (downloadResult.success && downloadResult.images) {
            sendMessageToSandBox(true, "", TYPE_GENERATED_IMAGES, undefined, {
              images: downloadResult.images,
              prompt: originalPrompt
            });
            sendMessageToSandBox(true, "🎨 Images generated and added to canvas!", TYPE_NOTIFY);
          } else {
            sendMessageToSandBox(false, downloadResult.msg as string, TYPE_NOTIFY);
          }
          setLoading(false);
        } else if (statusResult.status === "failed" || statusResult.status === "error") {
          isPolling = false;
          sendMessageToSandBox(false, statusResult.msg, TYPE_NOTIFY);
          setLoading(false);
        } else {
          if (isPolling) {
            setTimeout(poll, 2000);
          }
        }
      } catch (error) {
        isPolling = false;
        sendMessageToSandBox(false, "Error checking image generation status", TYPE_NOTIFY);
        setLoading(false);
      }
    };

    poll();
  };

  const handleSubmit = async () => {
    if (!gottenKey || isCreditsInsufficient || !prompt.trim()) return;
    setLoading(true);
    sendMessageToSandBox(true, GENERATING_IMAGE, TYPE_NOTIFY);

    try {
      const dimensions = ASPECT_RATIO_DIMENSIONS[aspectRatio as keyof typeof ASPECT_RATIO_DIMENSIONS];
      
      let finalPrompt = prompt;
      if (showAdvancedSettings && style && style !== DEFAULT_STYLE) {
        if (!finalPrompt.toLowerCase().includes(style.toLowerCase())) {
          finalPrompt = `${prompt}, ${style} style`;
        }
      }
      

      const count = normalizeImageCountDraft();

      const response = await generateImage(finalPrompt, gottenKey, { 
        width: dimensions.width,
        height: dimensions.height,
        style,
        model: imageModel,
        negative_prompt: DEFAULT_NEGATIVE_PROMPT,
        count,
      });
      if (response.success && response.inferenceId) {
        pollForCompletion(response.inferenceId, gottenKey, finalPrompt);
        const balance = await getBalance(gottenKey);
        sendMessageToSandBox(response.success, String(balance.msg), TYPE_SET_BALANCE);
      } else {

        sendMessageToSandBox(false, response.msg, TYPE_NOTIFY);
        setLoading(false);
      }
    } catch (error) {
      sendMessageToSandBox(false, "Failed to start image generation", TYPE_NOTIFY);
      setLoading(false);
    }
  };

  const handlePresetClick = (preset: string) => {
    if (prompt.trim()) {
      setPrompt(prev => prev + ", " + preset);
    } else {
      setPrompt(preset);
    }
  };

  const toggleFullscreen = () => {
    // Don't actually expand - just toggle to show/hide other elements
    setIsFullscreen(!isFullscreen);
  };

  const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setPrompt(e.target.value);
  };

  const handleMagicClick = () => {
    const { prompt: nextPrompt, nextIndex } = getNextPromptExample(currentPromptIndex);
    setPrompt(nextPrompt);
    setCurrentPromptIndex(nextIndex);
    
    // Focus the textarea after setting the prompt
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(nextPrompt.length, nextPrompt.length);
      }
    }, 0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      // Only insert placeholder text if textarea is empty
      if (!prompt.trim()) {
        e.preventDefault();
        
        // Insert the placeholder text as value when Tab is pressed on empty textarea
        const placeholderText = "Example: Kangaroo carrying a corgi in cartoon style";
        setPrompt(placeholderText);
        
        // Set cursor position at the end of the inserted text
        setTimeout(() => {
          if (textareaRef.current) {
            textareaRef.current.selectionStart = textareaRef.current.selectionEnd = placeholderText.length;
          }
        }, 0);
      }
      // If textarea has content, allow normal tab behavior (don't preventDefault)
      // This will move focus to the next element
    } else if (e.key === 'Enter' && !e.shiftKey) {
      // Submit form when Enter is pressed (but not Shift+Enter for new lines)
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleResetText = () => {
    setPrompt("");
    setCurrentPromptIndex(-1);
    // Focus the textarea after reset
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
      }
    }, 0);
  };

  let btnType = null;
  let cb = () => {};
  if (gottenKey && !isCreditsInsufficient && prompt.trim()) {
    btnType = BtnType.GENERATE_IMAGE_ACTIVE;
    cb = handleSubmit;
  } else if (gottenKey && isCreditsInsufficient) {
    btnType = BtnType.GENERATE_IMAGE_NO_CREDITS;
    cb = () => {
      window.open(PRICING, "_blank");
    };
  } else {
    btnType = BtnType.GENERATE_IMAGE_DISABLED;
  }

  return (
    <div className={`generate-image-container ${isFullscreen ? 'expanded' : ''}`}>
      <GuideWindow 
        isOpen={showGuide}
        onClose={() => setShowGuide(false)}
        guideData={GENERATE_IMAGE_GUIDE}
        restoreWidth={WIDGET_WIDTH}
        restoreHeight={WIDGET_HEIGHT_GENERATE_IMAGE}
      />


      <div className="prompt-section">
        <div className="prompt-header">
          <div className="prompt-label-container">
            <label className="prompt-label">Describe your image</label>
            
          </div>
            <div className="prompt-header-buttons">
              {prompt.trim() && (
                <button
                  className="refresh-balance-btn"
                  title="Reset text to initial state"
                  tabIndex={4}
                  onClick={handleResetText}
                >
                  <IconRefresh 
                    width={17} 
                    height={18} 
                    fill="currentColor"
                  />
                  <span>Reset text</span>
                </button>
              )}
              <button 
                className="expand-icon" 
                onClick={toggleFullscreen} 
                title={isFullscreen ? "Collapse" : "Expand"}
                tabIndex={9}
              >
                {isFullscreen ? (
                  <svg width="14" height="14" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path style={{fill: "#666666"}} d="M6.5625 0.9375V6C6.5625 6.14918 6.50324 6.29226 6.39775 6.39775C6.29226 6.50324 6.14918 6.5625 6 6.5625C5.85082 6.5625 5.70774 6.50324 5.60225 6.39775C5.49676 6.29226 5.4375 6.14918 5.4375 6V2.8575L0.3975 7.8975C0.290863 7.99686 0.149819 8.05095 0.00409338 8.04838C-0.141632 8.04581 -0.280673 7.98678 -0.383728 7.88372C-0.486784 7.78066 -0.545815 7.64162 -0.548378 7.49589C-0.550942 7.35017 -0.496849 7.20913 -0.397488 7.1025L4.6425 2.0625H1.5C1.35082 2.0625 1.20774 2.00324 1.10225 1.89775C0.996763 1.79226 0.9375 1.64918 0.9375 1.5C0.9375 1.35082 0.996763 1.20774 1.10225 1.10225C1.20774 0.996763 1.35082 0.9375 1.5 0.9375H6C6.14918 0.9375 6.29226 0.996763 6.39775 1.10225C6.50324 1.20774 6.5625 1.35082 6.5625 1.5V0.9375ZM17.1025 10.8975L12.0625 15.9375H15C15.1492 15.9375 15.2923 15.9968 15.3977 16.1023C15.5032 16.2077 15.5625 16.3508 15.5625 16.5C15.5625 16.6492 15.5032 16.7923 15.3977 16.8977C15.2923 17.0032 15.1492 17.0625 15 17.0625H10.5C10.3508 17.0625 10.2077 17.0032 10.1023 16.8977C9.99676 16.7923 9.9375 16.6492 9.9375 16.5V12C9.9375 11.8508 9.99676 11.7077 10.1023 11.6023C10.2077 11.4968 10.3508 11.4375 10.5 11.4375C10.6492 11.4375 10.7923 11.4968 10.8977 11.6023C11.0032 11.7077 11.0625 11.8508 11.0625 12V15.1425L16.1025 10.1025C16.2091 10.0031 16.3502 9.94905 16.4959 9.95162C16.6416 9.95419 16.7807 10.0132 16.8837 10.1163C16.9868 10.2193 17.0458 10.3584 17.0484 10.5041C17.051 10.6498 16.9969 10.7909 16.8975 10.8975H17.1025Z" fill="#5A00EE"/>
                  </svg>
                ) : (
                  <svg width="14" height="14" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path style={{fill: "#666666"}} d="M17.0625 1.5V6C17.0625 6.14918 17.0032 6.29226 16.8977 6.39775C16.7923 6.50324 16.6492 6.5625 16.5 6.5625C16.3508 6.5625 16.2077 6.50324 16.1023 6.39775C15.9968 6.29226 15.9375 6.14918 15.9375 6V2.8575L10.8975 7.8975C10.7909 7.99686 10.6498 8.05095 10.5041 8.04838C10.3584 8.04581 10.2193 7.98678 10.1163 7.88372C10.0132 7.78066 9.95419 7.64162 9.95162 7.49589C9.94905 7.35017 10.0031 7.20913 10.1025 7.1025L15.1425 2.0625H12C11.8508 2.0625 11.7077 2.00324 11.6023 1.89775C11.4968 1.79226 11.4375 1.64918 11.4375 1.5C11.4375 1.35082 11.4968 1.20774 11.6023 1.10225C11.7077 0.996763 11.8508 0.9375 12 0.9375H16.5C16.6492 0.9375 16.7923 0.996763 16.8977 1.10225C17.0032 1.20774 17.0625 1.35082 17.0625 1.5ZM7.1025 10.1025L2.0625 15.1425V12C2.0625 11.8508 2.00324 11.7077 1.89775 11.6023C1.79226 11.4968 1.64918 11.4375 1.5 11.4375C1.35082 11.4375 1.20774 11.4968 1.10225 11.6023C0.996763 11.7077 0.9375 11.8508 0.9375 12V16.5C0.9375 16.6492 0.996763 16.7923 1.10225 16.8977C1.20774 17.0032 1.35082 17.0625 1.5 17.0625H6C6.14918 17.0625 6.29226 17.0032 6.39775 16.8977C6.50324 16.7923 6.5625 16.6492 6.5625 16.5C6.5625 16.3508 6.50324 16.2077 6.39775 16.1023C6.29226 15.9968 6.14918 15.9375 6 15.9375H2.8575L7.8975 10.8975C7.99686 10.7909 8.05095 10.6498 8.04838 10.5041C8.04581 10.3584 7.98678 10.2193 7.88372 10.1163C7.78066 10.0132 7.64162 9.95419 7.49589 9.95162C7.35017 9.94905 7.20913 10.0031 7.1025 10.1025Z" fill="#666666"/>
                  </svg>
                )}
              </button>
            </div>
        </div>
        
        <div className="textarea-container">
          <div className="textarea-wrapper">
            <textarea
              className={`prompt-textarea ${isFullscreen ? 'expanded' : ''}`}
              value={prompt}
              onChange={handlePromptChange}
              onKeyDown={handleKeyDown}
              placeholder="Example: Kangaroo carrying a corgi in cartoon style"
              rows={isFullscreen ? 10 : 4}
              autoFocus={isFullscreen}
              ref={textareaRef}
              tabIndex={10}
            />
            {!prompt && (
              <span className="tab-hint-inline">tab</span>
            )}
          </div>
          <div className="textarea-icons">
            <button 
              className="edit-icon" 
              title="Enhance prompt"
              tabIndex={11}
              onClick={handleMagicClick}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path style={{fill: "#BD99F8"}} fillRule="evenodd" clipRule="evenodd" d="M1.953 0.91L1.638 2.17L0.378 2.485C-0.126 2.611 -0.126 3.329 0.378 3.455L1.638 3.77L1.953 5.03C2.08 5.534 2.797 5.534 2.923 5.03L3.238 3.77L4.498 3.455C5.003 3.329 5.003 2.611 4.498 2.485L3.238 2.17L2.924 0.91C2.797 0.405 2.079 0.405 1.953 0.91ZM9.793 1C9.98053 0.812529 10.2348 0.707214 10.5 0.707214C10.7652 0.707214 11.0195 0.812529 11.207 1L13 2.793C13.1875 2.98053 13.2928 3.23484 13.2928 3.5C13.2928 3.76516 13.1875 4.01947 13 4.207L11.354 5.853L4.5 12.707C4.31251 12.8946 4.0582 12.9999 3.793 13H2C1.73478 13 1.48043 12.8946 1.29289 12.7071C1.10536 12.5196 1 12.2652 1 12V10.207C1.00006 9.9418 1.10545 9.68749 1.293 9.5L8.146 2.646L9.793 1ZM9.207 3L11 4.793L12.293 3.5L10.5 1.707L9.207 3ZM10.293 5.5L8.5 3.707L2 10.207V12H3.793L10.293 5.5ZM10.839 10.87L11.119 9.75C11.202 9.417 11.675 9.417 11.759 9.75L12.039 10.87L13.158 11.15C13.491 11.233 13.491 11.707 13.158 11.79L12.038 12.07L11.758 13.19C11.675 13.522 11.202 13.522 11.118 13.19L10.838 12.07L9.719 11.79C9.386 11.707 9.386 11.233 9.719 11.15L10.839 10.87Z" fill="#5A00EE"/>
              </svg>
            </button>
          </div>
        </div>
      </div>

      {!isFullscreen && (
        <>
          <div className="preset-tags">
            {PRESET_TAGS.map((preset, index) => (
              <button
                key={index}
                className="preset-tag"
                onClick={() => handlePresetClick(preset)}
                tabIndex={12 + index}
              >
                {preset}
              </button>
            ))}
          </div>

          <div className="advanced-settings">
            
            <label 
              className="settings-toggle"
              tabIndex={15}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setShowAdvancedSettings(!showAdvancedSettings);
                }
              }}
            >
              <input
                type="checkbox"
                checked={showAdvancedSettings}
                onChange={(e) => setShowAdvancedSettings(e.target.checked)}
                tabIndex={-1}
              />
              <span className="toggle-switch"></span>
              <span className="toggle-label">Advanced settings</span>
            </label>

            {showAdvancedOptions && (

              <div className={`advanced-options ${showAdvancedOptions ? 'visible' : ''}`}>
                <div className="option-group">
                  <label className="option-label">Model</label>
                  <select
                    className="option-select"
                    value={imageModel}
                    onChange={(e) => setImageModel(e.target.value)}
                    tabIndex={16}
                  >
                    {GENERATE_IMAGE_MODEL_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {getModelDisplayName(option)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="option-group">
                  <label className="option-label">Aspect ratio</label>
                  <select
                    className="option-select"
                    value={aspectRatio}
                    onChange={(e) => setAspectRatio(e.target.value)}
                    tabIndex={17}
                  >
                    {ASPECT_RATIO_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="option-group">
                  <label className="option-label">Style</label>
                  <select
                    className="option-select"
                    value={style}
                    onChange={(e) => setStyle(e.target.value)}
                    tabIndex={18}
                  >
                    {STYLE_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="option-group">
                  <label className="option-label">Count</label>
                  <div className="option-number-stepper">
                    <input
                      type="number"
                      className="option-select option-input-number option-number-stepper__input"
                      value={imageCountDraft}
                      min={IMAGE_COUNT_MIN}
                      max={IMAGE_COUNT_MAX}
                      step={1}
                      inputMode="numeric"
                      onChange={handleImageCountInputChange}
                      onBlur={() => normalizeImageCountDraft()}
                      tabIndex={19}
                    />
                    <div className="option-number-stepper__arrows" role="group" aria-label="Adjust count">
                      <button
                        type="button"
                        className="option-number-stepper__btn"
                        aria-label="Increase count"
                        disabled={arrowStepperBaseCount >= IMAGE_COUNT_MAX}
                        onClick={() => stepImageCount(1)}
                        tabIndex={20}
                      >
                        <svg width="12" height="6" viewBox="0 0 12 6" aria-hidden="true">
                          <path fill="currentColor" d="M6 0L12 6H0L6 0z" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        className="option-number-stepper__btn"
                        aria-label="Decrease count"
                        disabled={arrowStepperBaseCount <= IMAGE_COUNT_MIN}
                        onClick={() => stepImageCount(-1)}
                        tabIndex={21}
                      >
                        <svg width="12" height="6" viewBox="0 0 12 6" aria-hidden="true">
                          <path fill="currentColor" d="M6 6L0 0h12L6 6z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          <Button type={btnType} cb={cb} tabIndex={22} />
          <GuideLink text="View generate image guide" onClick={() => setShowGuide(true)} />
          <Credits />
          {loading && <LoadingSpinner />}
        </>
      )}

      {isFullscreen && (
        <div style={{ paddingTop: '12px' }}>
          <Button type={btnType} cb={cb} tabIndex={22} />
          {loading && <LoadingSpinner />}
        </div>
      )}
    </div>
  );
};

export default GenerateImage;
