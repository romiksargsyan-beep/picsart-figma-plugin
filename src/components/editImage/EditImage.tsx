import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  editImageWithPrompt,
  checkEditImageStatus,
  downloadGeneratedImages,
  sendMessageToSandBox,
  getBalance,
} from "@api/index";
import {
  PRICING,
  EDITING_IMAGE,
  TYPE_NOTIFY,
  TYPE_GENERATED_IMAGES,
  TYPE_SET_BALANCE,
  WIDGET_WIDTH,
  WIDGET_HEIGHT_EDIT_IMAGE,
  IMAGE_COUNT_MIN,
  IMAGE_COUNT_MAX,
  // DEFAULT_IMAGE_COUNT,
  DEFAULT_GENERATE_IMAGE_MODEL,
  getGenerateImageModelMeta,
  EDIT_IMAGE_PROMPT_CHIPS,
} from "@constants/index";
import { IconUpload } from '@picsart/design-system/foundation/icons/IconUpload';
import { IconDelete } from '@picsart/design-system/foundation/icons/IconDelete';

import { Button, LoadingSpinner } from "@components/index";
import { BtnType } from "../../types/enums";
import type { FigmaImageData } from "../../../services/ImageProcessor";
import "../generateImage/styles.scss";
import "./styles.scss";
import ModelPicker from "../generateImage/ModelPicker";
import { IconRefresh } from "@picsart/design-system/foundation/icons/IconRefresh";
import { IconCoins } from "@picsart/design-system/foundation/icons/IconCoins";
import Credits from "@components/Credits/Credits";
import {
  EDIT_IMAGE_BTN_TEXT,
  EDIT_IMAGE_NO_CREDITS_BTN_TEXT,
} from "../../ui_constants/texts";

const imageGrey =
  "https://cdn-cms-uploads.picsart.com/cms-uploads/aa66b7ea-10ad-45f6-a779-1a477914d0be.png";

type PendingEditResults = {
  beforeBytes: Uint8Array;
  images: Uint8Array[];
  prompt: string;
  isFigmaSelection: boolean;
  selectedNodeId?: string;
};

interface EditImageProps {
  gottenKey: string;
  imagesData: FigmaImageData[];
  setImageBytes: (bytes: Uint8Array) => void;
  /** Clears canvas selection image from plugin state (Figma layer still selected). */
  onClearFigmaSelection: () => void;
  isCreditsInsufficient: boolean;
}

const EditImage: React.FC<EditImageProps> = ({
  gottenKey,
  imagesData,
  setImageBytes: _setImageBytes,
  onClearFigmaSelection,
  isCreditsInsufficient,
}) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [prompt, setPrompt] = useState<string>("");
  const [uploadedImage, setUploadedImage] = useState<Uint8Array | null>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [imageModel, setImageModel] = useState<string>(DEFAULT_GENERATE_IMAGE_MODEL);
  const [imageCountDraft, setImageCountDraft] = useState<string>("1");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const editImageRootRef = useRef<HTMLDivElement>(null);
  const [thumbObjectUrl, setThumbObjectUrl] = useState<string | null>(null);
  const [pendingEditResults, setPendingEditResults] = useState<PendingEditResults | null>(null);
  /** When multiple edit results + Figma selection: index of the image that replaces the layer. */
  const [selectedApplyIndex, setSelectedApplyIndex] = useState(0);
  const [resultPreviews, setResultPreviews] = useState<{ before: string; after: string[] } | null>(
    null
  );

  const hasImage = (imagesData && imagesData.length > 0) || uploadedImage !== null;

  const figPreview = imagesData[0];
  const figBytesLen = figPreview?.imageBytes?.byteLength ?? 0;
  const figNodeId = figPreview?.nodeId ?? "";

  useEffect(() => {
    if (!hasImage) {
      setThumbObjectUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      return;
    }
    const bytes = uploadedImage ?? figPreview?.imageBytes;
    if (!bytes) {
      setThumbObjectUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      return;
    }
    const blob = new Blob([Uint8Array.from(bytes)], { type: "image/png" });
    const url = URL.createObjectURL(blob);
    setThumbObjectUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [hasImage, uploadedImage, figNodeId, figBytesLen]);

  useEffect(() => {
    if (!pendingEditResults) {
      setResultPreviews(null);
      return;
    }
    const before = URL.createObjectURL(
      new Blob([Uint8Array.from(pendingEditResults.beforeBytes)], { type: "image/png" })
    );
    const after = pendingEditResults.images.map((im) =>
      URL.createObjectURL(new Blob([Uint8Array.from(im)], { type: "image/png" }))
    );
    setResultPreviews({ before, after });
    return () => {
      URL.revokeObjectURL(before);
      after.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [pendingEditResults]);

  useEffect(() => {
    if (!pendingEditResults?.images.length) {
      setSelectedApplyIndex(0);
      return;
    }
    setSelectedApplyIndex((prev) =>
      prev >= pendingEditResults.images.length ? 0 : prev
    );
  }, [pendingEditResults]);

  useEffect(() => {
    if (!hasImage) {
      setIsFullscreen(false);
    }
  }, [hasImage]);

  useEffect(() => {
    const height = WIDGET_HEIGHT_EDIT_IMAGE
    parent.postMessage(
      {
        pluginMessage: {
          success: true,
          type: "RESIZE_WINDOW",
          width: WIDGET_WIDTH,
          height,
        },
      },
      "*"
    );
  }, [isFullscreen, hasImage, pendingEditResults]);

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
    if (Number.isNaN(n)) return;
    setImageCountDraft(String(clampImageCount(n)));
  };

  const arrowStepperBaseCount = (() => {
    const n = parseInt(imageCountDraft, 10);
    return Number.isNaN(n) ? IMAGE_COUNT_MIN : clampImageCount(n);
  })();

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      sendMessageToSandBox(false, "Please select an image file", TYPE_NOTIFY);
      return;
    }
    try {
      const arrayBuffer = await file.arrayBuffer();
      setUploadedImage(new Uint8Array(arrayBuffer));
    } catch {
      sendMessageToSandBox(false, "Failed to read image file", TYPE_NOTIFY);
    } finally {
      event.target.value = "";
    }
  };

  const handleRemoveSelectedImage = () => {
    setPendingEditResults(null);
    setSelectedApplyIndex(0);
    if (uploadedImage !== null) {
      setUploadedImage(null);
    } else {
      onClearFigmaSelection();
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleApplyEditResults = () => {
    if (!pendingEditResults) return;
    const figmaEdit =
      pendingEditResults.isFigmaSelection && !!pendingEditResults.selectedNodeId;

    sendMessageToSandBox(true, "", TYPE_GENERATED_IMAGES, undefined, {
      images: pendingEditResults.images,
      prompt: pendingEditResults.prompt,
      ...(figmaEdit && {
        isEditImage: true,
        selectedNodeId: pendingEditResults.selectedNodeId,
        editImageBeforeBytes: pendingEditResults.beforeBytes,
        ...(pendingEditResults.images.length > 1
          ? { editImagePrimaryIndex: selectedApplyIndex }
          : {}),
      }),
    });
    sendMessageToSandBox(true, "Image edited and added to canvas!", TYPE_NOTIFY);
    setPendingEditResults(null);
    setSelectedApplyIndex(0);
  };

  const handleTryEditAgain = () => {
    setPendingEditResults(null);
    setSelectedApplyIndex(0);
  };

  const pollForCompletion = async (inferenceId: string, key: string) => {
    const maxAttempts = 30;
    let attempts = 0;
    let isPolling = true;

    const poll = async (): Promise<void> => {
      if (!isPolling || attempts >= maxAttempts) {
        if (attempts >= maxAttempts) {
          sendMessageToSandBox(false, "Image editing timed out", TYPE_NOTIFY);
        }
        setLoading(false);
        return;
      }
      attempts++;
      try {
        const statusResult = await checkEditImageStatus(inferenceId, key);
        if (!isPolling) return;
        if (statusResult.status === "success" && statusResult.imageUrls) {
          isPolling = false;
          const downloadResult = await downloadGeneratedImages(statusResult.imageUrls);
          if (downloadResult.success && downloadResult.images) {
            const isFigmaSelection = imagesData.length > 0 && uploadedImage === null;
            const beforeSrc = uploadedImage ?? imagesData[0]?.imageBytes;
            if (!beforeSrc) {
              sendMessageToSandBox(false, "Missing source image", TYPE_NOTIFY);
              setLoading(false);
              return;
            }
            setIsFullscreen(false);
            setPendingEditResults({
              beforeBytes: Uint8Array.from(beforeSrc),
              images: downloadResult.images.map((b) => Uint8Array.from(b)),
              prompt,
              isFigmaSelection,
              ...(isFigmaSelection && imagesData[0]?.nodeId
                ? { selectedNodeId: imagesData[0].nodeId }
                : {}),
            });
          } else {
            sendMessageToSandBox(false, downloadResult.msg as string, TYPE_NOTIFY);
          }
          setLoading(false);
        } else if (statusResult.status === "failed" || statusResult.status === "error") {
          isPolling = false;
          sendMessageToSandBox(false, statusResult.msg, TYPE_NOTIFY);
          setLoading(false);
        } else {
          if (isPolling) setTimeout(poll, 2000);
        }
      } catch {
        isPolling = false;
        sendMessageToSandBox(false, "Error checking edit status", TYPE_NOTIFY);
        setLoading(false);
      }
    };

    poll();
  };

  const handleSubmit = async () => {
    if (!gottenKey || isCreditsInsufficient || !prompt.trim() || !hasImage) return;
    setLoading(true);
    sendMessageToSandBox(true, EDITING_IMAGE, TYPE_NOTIFY, undefined, {
      suppressInAppToast: true,
    });

    const imageToEdit = uploadedImage ?? imagesData[0].imageBytes;
    const count = normalizeImageCountDraft();

    try {
      const response = await editImageWithPrompt(imageToEdit, prompt, gottenKey, {
        count,
        model: imageModel,
      });

      if (response.success && response.inferenceId) {
        pollForCompletion(response.inferenceId, gottenKey);
        const balance = await getBalance(gottenKey);
        sendMessageToSandBox(response.success, String(balance.msg), TYPE_SET_BALANCE);
      } else {
        sendMessageToSandBox(false, response.msg as string, TYPE_NOTIFY, undefined, {
          ...(typeof (response as { httpStatus?: number }).httpStatus === "number"
            ? { httpStatus: (response as { httpStatus?: number }).httpStatus }
            : {}),
        });
        setLoading(false);
      }
    } catch {
      sendMessageToSandBox(false, "Failed to start image editing", TYPE_NOTIFY);
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleResetPrompt = () => {
    setPrompt("");
    setTimeout(() => textareaRef.current?.focus(), 0);
  };

  const toggleFullscreen = () => {
    setIsFullscreen((prev) => !prev);
  };

  const editCreditCost = useMemo(() => {
    const parsed = parseInt(imageCountDraft, 10);
    const count = clampImageCount(Number.isNaN(parsed) ? IMAGE_COUNT_MIN : parsed);
    return getGenerateImageModelMeta(imageModel).credits * count;
  }, [imageCountDraft, imageModel]);

  let btnType: BtnType;
  let cb = () => {};

  if (hasImage && gottenKey && !isCreditsInsufficient && prompt.trim()) {
    btnType = BtnType.EDIT_IMAGE_ACTIVE;
    cb = handleSubmit;
  } else if (hasImage && gottenKey && isCreditsInsufficient) {
    btnType = BtnType.EDIT_IMAGE_NO_CREDITS;
    cb = () => window.open(PRICING, "_blank");
  } else {
    btnType = BtnType.EDIT_IMAGE_DISABLED;
  }

  const editButtonCredits = (
    <span className="edit-btn-credits" aria-hidden>
      <IconCoins width={10} height={10} fill="currentColor" />
      <span className="edit-btn-credits__value">{editCreditCost}</span>
    </span>
  );

  const editButtonAriaLabel =
    btnType === BtnType.EDIT_IMAGE_NO_CREDITS
      ? `${EDIT_IMAGE_NO_CREDITS_BTN_TEXT}, ${editCreditCost} credits`
      : `${EDIT_IMAGE_BTN_TEXT}, ${editCreditCost} credits`;

  return (
    <div
      ref={editImageRootRef}
      className={`edit-image-container${isFullscreen ? " expanded" : ""}${
        !hasImage && !isFullscreen ? " edit-image-container--empty" : ""
      }${pendingEditResults ? " edit-image-container--results" : ""}`}
    >
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={handleFileSelect}
      />

      {pendingEditResults ? (
        <>
          <div className="edit-results">
            {!resultPreviews ? (
              <div className="edit-results__loading">
                <LoadingSpinner />
              </div>
            ) : (
              <>
                {pendingEditResults.isFigmaSelection &&
                  pendingEditResults.images.length > 1 && (
                    <p className="edit-results__hint">
                      Choose which result replaces your selection in Figma. The original and
                      your other results are added to the Picsart frame.
                    </p>
                  )}
                <div
                  className={`edit-results__scroll${
                    pendingEditResults.images.length === 1
                      ? " edit-results__scroll--single"
                      : ""
                  }`}
                  role={
                    pendingEditResults.isFigmaSelection &&
                    pendingEditResults.images.length > 1
                      ? "radiogroup"
                      : "region"
                  }
                  aria-label={
                    pendingEditResults.isFigmaSelection &&
                    pendingEditResults.images.length > 1
                      ? "Pick result to apply on canvas"
                      : "Edit results, before and after"
                  }
                >
                  {resultPreviews.after.map((afterUrl, i) => {
                    const selectable =
                      pendingEditResults.isFigmaSelection &&
                      pendingEditResults.images.length > 1;
                    const selected = selectable && selectedApplyIndex === i;
                    return (
                      <div key={i} className="edit-results__pair">
                        <div className="edit-results__cell">
                          <div className="edit-results__thumb-wrap">
                            <img
                              src={resultPreviews.before}
                              alt=""
                              className="edit-results__thumb"
                            />
                          </div>
                          <span className="edit-results__label">Before</span>
                        </div>
                        <span className="edit-results__arrow" aria-hidden>
                          →
                        </span>
                        <div
                          className={`edit-results__cell edit-results__cell--result${
                            selectable ? " edit-results__cell--selectable" : ""
                          }${selected ? " edit-results__cell--selected" : ""}`}
                          {...(selectable
                            ? {
                                role: "radio" as const,
                                "aria-checked": selected,
                                tabIndex: 0,
                                onClick: () => setSelectedApplyIndex(i),
                                onKeyDown: (e: React.KeyboardEvent) => {
                                  if (e.key === "Enter" || e.key === " ") {
                                    e.preventDefault();
                                    setSelectedApplyIndex(i);
                                  }
                                },
                              }
                            : {})}
                        >
                          <div className="edit-results__thumb-wrap">
                            <img src={afterUrl} alt="" className="edit-results__thumb" />
                            {selected ? (
                              <span className="edit-results__selected-badge" aria-hidden>
                                ✓
                              </span>
                            ) : null}
                          </div>
                          <span className="edit-results__label">
                            {pendingEditResults.images.length === 1
                              ? "After"
                              : `Result ${i + 1}`}
                            {selected ? " · On canvas" : ""}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
          <div className="edit-results__actions">
            <button
              type="button"
              className="edit-results__btn edit-results__btn--secondary"
              onClick={handleTryEditAgain}
            >
              Try again
            </button>
            <button
              type="button"
              className="edit-results__btn edit-results__btn--primary"
              onClick={handleApplyEditResults}
              disabled={!resultPreviews}
            >
              Apply
            </button>
          </div>
          {!isFullscreen && <Credits />}
        </>
      ) : (
        <>
      {/* Image selection: empty state only, or compact row when an image is ready */}
      {!isFullscreen && hasImage ? (
        <div className="selected-image-row">
          <div className="selected-image-row__thumb-wrap">
            {thumbObjectUrl ? (
              <img src={thumbObjectUrl} alt="" className="selected-image-row__thumb" />
            ) : (
              <div className="selected-image-row__thumb selected-image-row__thumb--placeholder" aria-hidden />
            )}
          </div>
          <div className="selected-image-row__text">
            <span className="selected-image-row__title">Selected image</span>
            <span className="selected-image-row__subtitle">
              Select or upload a different image to replace
            </span>
          </div>
          <div className="selected-image-row__actions">
            <button
              type="button"
              className="selected-image-row__icon-btn selected-image-row__icon-btn--upload"
              onClick={handleUploadClick}
              title="Upload new image"
              aria-label="Upload new image"
            >
              <IconUpload width={18} height={18} fill="currentColor" />
            </button>
            <button
              type="button"
              className="selected-image-row__icon-btn selected-image-row__icon-btn--remove"
              onClick={handleRemoveSelectedImage}
              title="Remove image"
              aria-label="Remove image"
            >
             <IconDelete width={18} height={18} fill="currentColor" />
            </button>
          </div>
        </div>
      ) : !isFullscreen ? (
        <div className="upload-area upload-area--empty">
          <div className="image-placeholder">
            <img src={imageGrey} alt="" className="placeholder-image" />
          </div>
          <p className="select-text">Select an image layer</p>
          <p className="or-text">or</p>
          <button type="button" className="upload-button" onClick={handleUploadClick}>
            Upload image
          </button>
        </div>
      ) : null}

      {hasImage ? (
      <>
      {/* Prompt section */}
      <div className="prompt-section">
        <div className="prompt-header">
          <div className="prompt-label-container">
            <label className="prompt-label">Edit image with prompt</label>
          </div>
          <div className="prompt-header-buttons">
            <button
              type="button"
              className="expand-icon"
              onClick={toggleFullscreen}
              title={isFullscreen ? "Collapse" : "Expand"}
              tabIndex={12}
            >
              {isFullscreen ? (
                <svg width="14" height="14" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    style={{ fill: "#666666" }}
                    d="M6.5625 0.9375V6C6.5625 6.14918 6.50324 6.29226 6.39775 6.39775C6.29226 6.50324 6.14918 6.5625 6 6.5625C5.85082 6.5625 5.70774 6.50324 5.60225 6.39775C5.49676 6.29226 5.4375 6.14918 5.4375 6V2.8575L0.3975 7.8975C0.290863 7.99686 0.149819 8.05095 0.00409338 8.04838C-0.141632 8.04581 -0.280673 7.98678 -0.383728 7.88372C-0.486784 7.78066 -0.545815 7.64162 -0.548378 7.49589C-0.550942 7.35017 -0.496849 7.20913 -0.397488 7.1025L4.6425 2.0625H1.5C1.35082 2.0625 1.20774 2.00324 1.10225 1.89775C0.996763 1.79226 0.9375 1.64918 0.9375 1.5C0.9375 1.35082 0.996763 1.20774 1.10225 1.10225C1.20774 0.996763 1.35082 0.9375 1.5 0.9375H6C6.14918 0.9375 6.29226 0.996763 6.39775 1.10225C6.50324 1.20774 6.5625 1.35082 6.5625 1.5V0.9375ZM17.1025 10.8975L12.0625 15.9375H15C15.1492 15.9375 15.2923 15.9968 15.3977 16.1023C15.5032 16.2077 15.5625 16.3508 15.5625 16.5C15.5625 16.6492 15.5032 16.7923 15.3977 16.8977C15.2923 17.0032 15.1492 17.0625 15 17.0625H10.5C10.3508 17.0625 10.2077 17.0032 10.1023 16.8977C9.99676 16.7923 9.9375 16.6492 9.9375 16.5V12C9.9375 11.8508 9.99676 11.7077 10.1023 11.6023C10.2077 11.4968 10.3508 11.4375 10.5 11.4375C10.6492 11.4375 10.7923 11.4968 10.8977 11.6023C11.0032 11.7077 11.0625 11.8508 11.0625 12V15.1425L16.1025 10.1025C16.2091 10.0031 16.3502 9.94905 16.4959 9.95162C16.6416 9.95419 16.7807 10.0132 16.8837 10.1163C16.9868 10.2193 17.0458 10.3584 17.0484 10.5041C17.051 10.6498 16.9969 10.7909 16.8975 10.8975H17.1025Z"
                    fill="#5A00EE"
                  />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    style={{ fill: "#666666" }}
                    d="M17.0625 1.5V6C17.0625 6.14918 17.0032 6.29226 16.8977 6.39775C16.7923 6.50324 16.6492 6.5625 16.5 6.5625C16.3508 6.5625 16.2077 6.50324 16.1023 6.39775C15.9968 6.29226 15.9375 6.14918 15.9375 6V2.8575L10.8975 7.8975C10.7909 7.99686 10.6498 8.05095 10.5041 8.04838C10.3584 8.04581 10.2193 7.98678 10.1163 7.88372C10.0132 7.78066 9.95419 7.64162 9.95162 7.49589C9.94905 7.35017 10.0031 7.20913 10.1025 7.1025L15.1425 2.0625H12C11.8508 2.0625 11.7077 2.00324 11.6023 1.89775C11.4968 1.79226 11.4375 1.64918 11.4375 1.5C11.4375 1.35082 11.4968 1.20774 11.6023 1.10225C11.7077 0.996763 11.8508 0.9375 12 0.9375H16.5C16.6492 0.9375 16.7923 0.996763 16.8977 1.10225C17.0032 1.20774 17.0625 1.35082 17.0625 1.5ZM7.1025 10.1025L2.0625 15.1425V12C2.0625 11.8508 2.00324 11.7077 1.89775 11.6023C1.79226 11.4968 1.64918 11.4375 1.5 11.4375C1.35082 11.4375 1.20774 11.4968 1.10225 11.6023C0.996763 11.7077 0.9375 11.8508 0.9375 12V16.5C0.9375 16.6492 0.996763 16.7923 1.10225 16.8977C1.20774 17.0032 1.35082 17.0625 1.5 17.0625H6C6.14918 17.0625 6.29226 17.0032 6.39775 16.8977C6.50324 16.7923 6.5625 16.6492 6.5625 16.5C6.5625 16.3508 6.50324 16.2077 6.39775 16.1023C6.29226 15.9968 6.14918 15.9375 6 15.9375H2.8575L7.8975 10.8975C7.99686 10.7909 8.05095 10.6498 8.04838 10.5041C8.04581 10.3584 7.98678 10.2193 7.88372 10.1163C7.78066 10.0132 7.64162 9.95419 7.49589 9.95162C7.35017 9.94905 7.20913 10.0031 7.1025 10.1025Z"
                    fill="#666666"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>
        <div
          className={`edit-prompt-field${isFullscreen ? " edit-prompt-field--expanded" : ""}`}
        >
          <textarea
            ref={textareaRef}
            className={`min-edit-prompt-field__textarea prompt-textarea${isFullscreen ? " expanded" : ""}`}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Example: Add to this image ..."
            rows={isFullscreen ? 10 : 6}
            autoFocus={isFullscreen}
            tabIndex={13}
          />
          <div className="edit-prompt-field__footer">
            {!prompt.trim() && (
              <div className="edit-prompt-chips" role="group" aria-label="Quick edit prompts">
                {EDIT_IMAGE_PROMPT_CHIPS.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    className="edit-prompt-chip"
                    tabIndex={14}
                    onClick={() => {
                      setPrompt(chip.text);
                      setTimeout(() => {
                        textareaRef.current?.focus();
                        const len = chip.text.length;
                        textareaRef.current?.setSelectionRange(len, len);
                      }, 0);
                    }}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            )}
            {prompt.trim() ? (
              <button
                type="button"
                className="edit-prompt-reset"
                onClick={handleResetPrompt}
                title="Clear prompt"
                tabIndex={15}
              >
                <IconRefresh width={14} height={14} fill="currentColor" />
                <span>Reset text</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {!isFullscreen && (
        <div className="generate-image-options">
          <div className="option-group">
            <label className="option-label">Model</label>
            <ModelPicker
              value={imageModel}
              onChange={setImageModel}
              overlayRootRef={editImageRootRef}
            />
          </div>
          <div className="option-group">
            <label className="option-label">Number of results</label>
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
                tabIndex={16}
              />
              <div className="option-number-stepper__arrows" role="group" aria-label="Adjust count">
                <button
                  type="button"
                  className="option-number-stepper__btn"
                  aria-label="Increase count"
                  disabled={arrowStepperBaseCount >= IMAGE_COUNT_MAX}
                  onClick={() => stepImageCount(1)}
                  tabIndex={17}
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
                  tabIndex={18}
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

      {!isFullscreen && (
        <Button
          type={btnType}
          cb={cb}
          trailingContent={editButtonCredits}
          ariaLabel={editButtonAriaLabel}
        />
      )}

      {isFullscreen && (
        <div className="edit-image-expanded-footer">
          <Button
            type={btnType}
            cb={cb}
            trailingContent={editButtonCredits}
            ariaLabel={editButtonAriaLabel}
          />
          {loading && <LoadingSpinner />}
        </div>
      )}

      {!isFullscreen && loading && <LoadingSpinner />}
      </>
      ) : null}

      {!isFullscreen && !pendingEditResults && <Credits />}
        </>
      )}
    </div>
  );
};

export default EditImage;
