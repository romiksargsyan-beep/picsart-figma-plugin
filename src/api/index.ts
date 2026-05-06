import { TOKEN_ERR, BALANACE, HEADERAPI, PICSARTURL, GENAIURL, UPSCALE, GENERATEIMAGE, EDITIMAGE, KEY_WRONG_ERR, REMOVEBG, TYPE_NOTIFY } from "@constants/index";
import getImageBinary from "@utils/imageprocessor";
import { customFetch } from "./customFetch";
import { emitInAppToast, toAppApiError, type AppApiError } from "@utils/appApiError";

type SandboxNotifyExtras = {
  suppressInAppToast?: boolean;
  httpStatus?: number;
};

type ApiFailureReturn = {
    success: false;
    msg: string;
    error: AppApiError;
    httpStatus?: number;
    updatedCredits?: number | null;
};

/** Prefer server `msg` (e.g. credit errors), then message/detail. */
function getApiResponseErrorMessage(
    res: { msg?: string; message?: string; detail?: string; status?: string | number },
    fallback: string
): string {
    for (const p of [res.msg, res.message, res.detail]) {
        if (typeof p === "string" && p.trim()) return p;
    }
    if (typeof res.status === "string" && res.status.trim()) return res.status;
    return fallback;
}

interface BalanceResponse {
    message?: string;
    credits?: number;
}

interface GenerateImageResponse {
    inference_id?: string;
    status: string;
    message?: string;
    detail?: string;
}

interface GenerateImageStatusResponse {
    status: string;
    data?: Array<{
        id: string;
        url: string;
        status: string;
    }>;
    message?: string;
    detail?: string;
}

interface GenerateImageOptions {
    width: number;
    height: number;
    style: string;
    model: string;
    count: number;
    negative_prompt?: string;
}

export const extractCreditsFromResponse = (response: Response): number | null => {
    const creditsHeader = response.headers.get('x-picsart-credit-available');
    if (creditsHeader) {
        const credits = parseInt(creditsHeader, 10);
        if (!isNaN(credits)) {
            return credits;
        }
    }
    return null;
};

/** Use for every `success: false` API result so callers get a stable {@link AppApiError} shape. */
function apiErr(
    msg: string,
    httpStatus?: number,
    extra?: { updatedCredits?: number | null }
): ApiFailureReturn {
    return {
        success: false,
        msg,
        error: toAppApiError(msg, httpStatus),
        ...(httpStatus !== undefined ? { httpStatus } : {}),
        ...(extra !== undefined ? extra : {}),
    };
}

export const sendMessageToSandBox = (
    success: boolean,
    msg: string | Uint8Array | any[],
    type?: string,
    scaleFactor?: number,
    additionalData?: Record<string, unknown> & SandboxNotifyExtras
) => {
    // eslint-disable-next-line no-restricted-globals
    parent.postMessage({ pluginMessage: {
      success,
      msg,
      type,
      scaleFactor,
      ...additionalData
    }}, "*" );

    if (
        type === TYPE_NOTIFY &&
        typeof msg === "string" &&
        !additionalData?.suppressInAppToast
    ) {
        const httpStatus = additionalData?.httpStatus;
        if (success) {
            emitInAppToast({ variant: "success", message: msg });
        } else {
            const error = toAppApiError(msg, httpStatus);
            emitInAppToast({
                variant: "error",
                message: error.message,
                error,
            });
        }
    }
}

export const getBalance = async (key: string) : Promise<GetBalanceReturnType> => {
    try {
        let response = await customFetch(PICSARTURL + BALANACE, { headers: { [HEADERAPI] : key }});
        const res : BalanceResponse = await response.json();


        if (res.message !== TOKEN_ERR) {
            return {
                success: true,
                msg: res.credits
            }
        } else {
            return {
                success: false,
                msg: KEY_WRONG_ERR
            }
        }
    } catch (error) {
        return {
            success: false,
            msg: (error as string)
        }
    }
};

export const generateImage = async (prompt: string, key: string, options: GenerateImageOptions) => {
    if (!prompt) {
        return apiErr("Prompt is required");
    }

    const URL = "https://genai-api.picsart.io/v1/figma/text2image/"
    try {
        const response = await fetch(URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                [HEADERAPI]: key,
                "X-Picsart-Plugin": "Figma"
            },
            body: JSON.stringify({
                prompt,
                negative_prompt: options.negative_prompt || "",
                width: options.width,
                height: options.height,
                count: options.count,
                style: options.style,
                model: options.model,
            }),
        });
        // Extract credits from response header
        const updatedCredits = extractCreditsFromResponse(response);
        const res: GenerateImageResponse = await response.json();
        if (response.status === 202) {
            return {
                success: true,
                msg: "Image generation started",
                inferenceId: res.inference_id,
                updatedCredits: updatedCredits
            };
        } else if (response.status === 401 && res.message === "token_error") {
            return apiErr(TOKEN_ERR, 401);
        } else {
            const msg = getApiResponseErrorMessage(res, "Unknown error occurred");
            return apiErr(msg, response.status);
        }
    } catch (error) {
        return apiErr("Network error occurred");
    }
};

export const checkGenerateImageStatus = async (inferenceId: string, key: string) => {
    try {
        const response = await customFetch(`${GENAIURL}${GENERATEIMAGE}/inferences/${inferenceId}`, {
            method: "GET",
            headers: { 
                [HEADERAPI]: key,
                "X-Picsart-Plugin": "Figma"
            },
        });

        const res: GenerateImageStatusResponse = await response.json();
        if (response.status === 401 && res.message === "token_error") {
            return { status: "error", msg: TOKEN_ERR };
        }
        
        if (res.status === "FINISHED" && res.data) {
            // Return all completed image URLs
            const completedImages = res.data.filter(item => item.status === "DONE");
            if (completedImages.length > 0) {
                return { 
                    status: "FINISHED", 
                    msg: "Images generated successfully", 
                    imageUrls: completedImages.map(img => img.url)
                };
            }
        }
        const imageUrls = res.data?.map(img => img.url) || [];
        return { status: res.status, msg: res.status, imageUrls: imageUrls };
    } catch (error) {
        return { status: "error", msg: "Failed to check status" };
    }
};

export const downloadGeneratedImages = async (imageUrls: string[]) => {
    try {
        const downloadPromises = imageUrls.map(async (url, index) => {
            const imageResponse = await fetch(url);
            if (!imageResponse.ok) {
                throw new Error(`Failed to download image ${index + 1}: ${imageResponse.status}`);
            }
            
            const blob = await imageResponse.blob();
            const arrayBuffer = await blob.arrayBuffer();
            return new Uint8Array(arrayBuffer);
        });

        const imageArrays = await Promise.all(downloadPromises);
        return { success: true, images: imageArrays };

    } catch (error) {
        console.error("Error downloading generated images:", error);
        return { success: false, msg: error instanceof Error ? error.message : String(error) };
    }
};

export const downloadGeneratedImage = async (imageUrl: string) => {
    try {
        const imageResponse = await fetch(imageUrl);
        if (!imageResponse.ok) {
            throw new Error(`Failed to download image: ${imageResponse.status}`);
        }
        
        const blob = await imageResponse.blob();
        const arrayBuffer = await blob.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);

        return { success: true, msg: uint8Array };

    } catch (error) {
        console.error("Error downloading generated image:", error);
        return { success: false, msg: error instanceof Error ? error.message : String(error) };
    }
};

export const editImageWithPrompt = async (imageBytes: Uint8Array, prompt: string, key: string, options?: { count?: number; model?: string; format?: string }) => {
    if (!prompt) {
        return apiErr("Prompt is required");
    }
    if (!imageBytes || imageBytes.length === 0) {
        return apiErr("Image is required");
    }

    const URL = `${GENAIURL}${EDITIMAGE}`;
    try {
        const imageBinary = await getImageBinary(imageBytes.buffer as ArrayBuffer);
        const formData = new FormData();
        formData.append("image", imageBinary);
        formData.append("prompt", prompt);
        if (options?.count) formData.append("count", String(options.count));
        if (options?.model) formData.append("model", options.model);
        if (options?.format) formData.append("format", options.format);

        const response = await fetch(URL, {
            method: "POST",
            headers: {
                [HEADERAPI]: key,
                "X-Picsart-Plugin": "Figma",
            },
            body: formData,
        });

        const updatedCredits = extractCreditsFromResponse(response);
        const res = await response.json();

        if (response.status === 202 || response.status === 200) {
            return {
                success: true,
                msg: "Image editing started",
                inferenceId: res.inference_id,
                updatedCredits,
            };
        } else if (response.status === 401 && res.message === "token_error") {
            return apiErr(TOKEN_ERR, 401);
        } else {
            const msg = getApiResponseErrorMessage(res, "Unknown error occurred");
            return apiErr(msg, response.status);
        }
    } catch (error) {
        return apiErr("Network error occurred");
    }
};

export const checkEditImageStatus = async (inferenceId: string, key: string) => {
    try {
        const response = await fetch(`${GENAIURL}painting/${inferenceId}`, {
            method: "GET",
            headers: {
                [HEADERAPI]: key,
                "X-Picsart-Plugin": "Figma",
            },
        });

        const res: GenerateImageStatusResponse = await response.json();
        if (response.status === 401 && res.message === "token_error") {
            return { status: "error", msg: TOKEN_ERR };
        }
        if (res.status === "success" && res.data) {
            const completedImages = res.data.filter(item => item.status === "DONE");
            if (completedImages.length > 0) {
                return {
                    status: "success",
                    msg: "Images edited successfully",
                    imageUrls: completedImages.map(img => img.url),
                };
            }
        }
        const imageUrls = res.data?.map(img => img.url) || [];
        return { status: res.status, msg: res.status, imageUrls };
    } catch (error) {
        return { status: "error", msg: "Failed to check edit status" };
    }
};

export const removeBackgroundApi = async (imageBytes: Uint8Array, key: string) => {
    try {
        const imageBinary = await getImageBinary(imageBytes.buffer as ArrayBuffer);
        const formData = new FormData();
        formData.append("size", "auto");
        formData.append("image", imageBinary);

        const response = await customFetch(PICSARTURL + REMOVEBG, {
            method: "POST",
            headers: { [HEADERAPI]: key },
            body: formData,
        });

        // Extract credits from response header
        const updatedCredits = extractCreditsFromResponse(response);

        const res = await response.json();
        if (res.message === TOKEN_ERR) {
            return apiErr(TOKEN_ERR, 401);
        }
        // Check if the response is successful and has data
        if (!response.ok || !res.data || !res.data.url) {
            const msg = getApiResponseErrorMessage(res, `API error: ${response.status}`);
            return apiErr(
                msg,
                response.status,
                updatedCredits !== null ? { updatedCredits } : undefined
            );
        }

        // Download the processed image with error handling
        try {
            const imageResponse = await fetch(res.data.url);
            
            if (!imageResponse.ok) {
                return apiErr(
                    `Failed to download processed image: ${imageResponse.status}`,
                    imageResponse.status,
                    { updatedCredits: updatedCredits ?? undefined }
                );
            }
            
            const blob = await imageResponse.blob();
            const arrayBuffer = await blob.arrayBuffer();
            const uint8Array = new Uint8Array(arrayBuffer);

            return { 
                success: true, 
                msg: uint8Array,
                updatedCredits: updatedCredits
            };
        } catch (downloadError) {
            console.error("Error downloading processed image:", downloadError);
            return apiErr(
                downloadError instanceof Error ? downloadError.message : "Network error during download",
                undefined,
                { updatedCredits }
            );
        }

    } catch (error) {
        console.error("Error removing background:", error);
        return apiErr(error instanceof Error ? error.message : String(error));
    }
};

export const enhanceImage = async (imageBytes: Uint8Array, key: string, scaleFactor: number) => {
    try {
        const imageBinary = await getImageBinary(imageBytes.buffer as ArrayBuffer);

        const formData = new FormData();
        formData.append("size", "auto");
        formData.append("image", imageBinary);
        formData.append('upscale_factor', scaleFactor.toString());
              const response = await customFetch(PICSARTURL + UPSCALE, {
            method: "POST",
            headers: { [HEADERAPI]: key },
            body: formData,
        });
        // Extract credits from response header
        const updatedCredits = extractCreditsFromResponse(response);

        const res = await response.json();

        if (res.message === TOKEN_ERR) {
            return apiErr(TOKEN_ERR, 401);
        }

        // Check if the response is successful and has data
        if (!response.ok || !res.data || !res.data.url) {
            const msg = getApiResponseErrorMessage(res, `API error: ${response.status}`);
            return apiErr(
                msg,
                response.status,
                updatedCredits !== null ? { updatedCredits } : undefined
            );
        }

        // Download the processed image with error handling
        try {
            const imageResponse = await fetch(res.data.url);
            
            if (!imageResponse.ok) {
                return apiErr(
                    `Failed to download processed image: ${imageResponse.status}`,
                    imageResponse.status,
                    { updatedCredits: updatedCredits ?? undefined }
                );
            }
            
            const blob = await imageResponse.blob();
            const arrayBuffer = await blob.arrayBuffer();
            const uint8Array = new Uint8Array(arrayBuffer);

            return { 
                success: true, 
                msg: uint8Array,
                updatedCredits: updatedCredits
            };
        } catch (downloadError) {
            console.error("Error downloading processed image:", downloadError);
            return apiErr(
                downloadError instanceof Error ? downloadError.message : "Network error during download",
                undefined,
                { updatedCredits }
            );
        }

    } catch (error) {
        console.error("Error enhancing image:", error);
        return apiErr(error instanceof Error ? error.message : String(error));
    }
};

export { toAppApiError } from "@utils/appApiError";

export default {
    getBalance,
    sendMessageToSandBox,
    removeBackgroundApi,
    enhanceImage,
    generateImage,
    checkGenerateImageStatus,
    downloadGeneratedImages,
    downloadGeneratedImage,
    editImageWithPrompt,
    checkEditImageStatus,
}
