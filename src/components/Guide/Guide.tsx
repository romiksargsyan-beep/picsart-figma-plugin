import React, { useState } from 'react';
import { GuideWindow } from '@components/index';
import { 
  GETTING_STARTED_GUIDE, 
  REMOVE_BACKGROUND_GUIDE, 
  UPSCALE_GUIDE, 
  GENERATE_IMAGE_GUIDE 
} from '../../ui_constants/guideData';
import {
  WIDGET_WIDTH_GUIDE,
  WIDGET_HEIGHT_GUIDE,
} from "@constants/index";
// @ts-ignore
import SetApiKeyImg from '@assets/images/Guide/SetAPiKey.png';
// @ts-ignore
import RemoveBGImg from '@assets/images/Guide/RemoveBG.png';
// @ts-ignore
import UpscaleImg from '@assets/images/Guide/Upscale.png';
// @ts-ignore
import GenerateImageImg from '@assets/images/Guide/GenerateImage.png';
import './styles.scss';

interface GuideProps {}

const Guide: React.FC<GuideProps> = () => {
  const [showGuide, setShowGuide] = useState<boolean>(false);
  const [selectedGuide, setSelectedGuide] = useState<any>(null);

  const handleGuideClick = (guideData: any) => {
    setSelectedGuide(guideData);
    setShowGuide(true);
  };

  return (
    <div className="guide-container">
      <GuideWindow
        isOpen={showGuide}
        onClose={() => setShowGuide(false)}
        guideData={selectedGuide}
        restoreWidth={WIDGET_WIDTH_GUIDE}
        restoreHeight={WIDGET_HEIGHT_GUIDE}
      />
      
      <h1 className="guide-title">Guide</h1>
      
      <div className="guide-cards-grid">
        {/* API Key Setup Card */}
        <div 
          className="guide-card guide-card-api-key"
          style={{ backgroundImage: `url('https://cdn-cms-uploads.picsart.com/cms-uploads/9db8f9ca-4118-4c5b-8b8e-e93fc22447d4.png')` }}
          onClick={() => handleGuideClick(GETTING_STARTED_GUIDE)}
        />

        {/* Remove Background Card */}
        <div 
          className="guide-card guide-card-remove-bg"
          style={{ backgroundImage: `url('https://cdn-cms-uploads.picsart.com/cms-uploads/bb681076-a9d9-47e1-82da-00458d771977.png')` }}
          onClick={() => handleGuideClick(REMOVE_BACKGROUND_GUIDE)}
        />

        {/* Upscale Card */}
        <div 
          className="guide-card guide-card-upscale"
          style={{ backgroundImage: `url('https://cdn-cms-uploads.picsart.com/cms-uploads/4ff6343d-59c4-4d1c-af6d-cb8abbc18e93.png')` }}
          onClick={() => handleGuideClick(UPSCALE_GUIDE)}
        />

        {/* Generate Images Card */}
        <div 
          className="guide-card guide-card-generate-image"
          style={{ backgroundImage: `url('https://cdn-cms-uploads.picsart.com/cms-uploads/7d606839-796a-40bc-ba9c-b97d61ad97e6.png')` }}
          onClick={() => handleGuideClick(GENERATE_IMAGE_GUIDE)}
        />
      </div>
    </div>
  );
};

export default Guide;

