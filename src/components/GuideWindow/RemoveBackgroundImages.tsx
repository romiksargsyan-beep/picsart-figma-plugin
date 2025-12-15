import React from "react";
import "./removeBackgroundImages.scss";

interface RemoveBackgroundImagesProps {
  images: string | string[];
  slideIndex: number;
  imageAlt?: string;
}

const RemoveBackgroundImages: React.FC<RemoveBackgroundImagesProps> = ({ images, imageAlt }) => {
  const imageSrc = Array.isArray(images) ? images[0] : images;
  
  return (
    <div className="remove-background-images">
      <img src={imageSrc} alt={imageAlt} />
    </div>
  );
};


export default RemoveBackgroundImages;

