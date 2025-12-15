import React from "react";
import "./gettingStartedImages.scss";

interface GettingStartedImagesProps {
  images: string | string[];
  imageAlt: string;
  slideIndex: number;
}

const GettingStartedImages: React.FC<GettingStartedImagesProps> = ({ images, imageAlt }) => {
  const imageSrc = Array.isArray(images) ? images[0] : images;

  return (
    <div className="getting-started-images">
      <img src={imageSrc} alt={imageAlt} />
    </div>
  );
};

export default GettingStartedImages;

