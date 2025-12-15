import React, { useState } from "react";
import "./styles.scss";

interface TutorialSlide {
  id: number;
  title: string;
  description: string;
  image?: string;
}

interface TutorialGuideProps {
  isOpen: boolean;
  onClose: () => void;
  slides: TutorialSlide[];
}

const TutorialGuide: React.FC<TutorialGuideProps> = ({ isOpen, onClose, slides }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  if (!isOpen) return null;

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const handleBack = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const handleSlideClick = (index: number) => {
    setCurrentSlide(index);
  };

  const currentSlideData = slides[currentSlide];

  return (
    <div className="tutorial-overlay" onClick={onClose}>
      <div className="tutorial-modal" onClick={(e) => e.stopPropagation()}>
        <button className="close-button" onClick={onClose}>
          <i className="fa-solid fa-xmark"></i>
        </button>

        <div className="tutorial-content">
          {/* Left Side - Slide Navigation */}
          <div className="tutorial-sidebar">
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${((currentSlide + 1) / slides.length) * 100}%` }}
              />
            </div>

            <div className="tutorial-header">
              <span className="tutorial-category">Getting Started</span>
              <h2 className="tutorial-title">{currentSlideData.title}</h2>
            </div>

            <div className="tutorial-description">
              <p>{currentSlideData.description}</p>
            </div>

            {/* Slide indicators */}
            <div className="slide-indicators">
              {slides.map((slide, index) => (
                <div
                  key={slide.id}
                  className={`slide-indicator ${index === currentSlide ? 'active' : ''} ${index < currentSlide ? 'completed' : ''}`}
                  onClick={() => handleSlideClick(index)}
                >
                  <div className="indicator-dot">
                    {index < currentSlide ? (
                      <i className="fa-solid fa-check"></i>
                    ) : (
                      <span>{index + 1}</span>
                    )}
                  </div>
                  <span className="indicator-label">{slide.title}</span>
                </div>
              ))}
            </div>

            {/* Navigation Buttons */}
            <div className="tutorial-navigation">
              <button 
                className="nav-button back-button" 
                onClick={handleBack}
                disabled={currentSlide === 0}
              >
                <i className="fa-solid fa-arrow-left"></i>
              </button>
              <button 
                className="nav-button next-button" 
                onClick={handleNext}
                disabled={currentSlide === slides.length - 1}
              >
                Next
              </button>
            </div>
          </div>

          {/* Right Side - Image Preview */}
          <div className="tutorial-preview">
            {currentSlideData.image ? (
              <div className="preview-image-container">
                <img 
                  src={currentSlideData.image} 
                  alt={currentSlideData.title}
                  className="preview-image"
                />
              </div>
            ) : (
              <div className="preview-placeholder">
                <span>Image preview</span>
              </div>
            )}
            <div className="picsart-logo">
              <div className="logo-icon">P</div>
              <span className="logo-text">Picsart</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TutorialGuide;


