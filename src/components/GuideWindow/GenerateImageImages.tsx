import React from "react";
import "./generateImageImages.scss";

interface GenerateImageImagesProps {
  images: string | string[];
  imageAlt: string;
  slideIndex: number;
}

const GenerateImageImages: React.FC<GenerateImageImagesProps> = ({ images, imageAlt }) => {
  const imageSrc = Array.isArray(images) ? images[0] : images;

  return (
    <div className="generate-image-images">
      <img src={imageSrc} alt={imageAlt} />
    </div>
  );
};

export default GenerateImageImages;

