import React from "react";
import "./upscaleImages.scss";

interface UpscaleImagesProps {
  images: string | string[];
  imageAlt: string;
  slideIndex: number;
}

const UpscaleImages: React.FC<UpscaleImagesProps> = ({ images, imageAlt }) => {
  const imageSrc = Array.isArray(images) ? images[0] : images;

  return (
    <div className="upscale-images">
      <img src={imageSrc} alt={imageAlt} />
    </div>
  );
};

export default UpscaleImages;

