import React, { createContext, useContext, useState, ReactNode } from 'react';

interface TutorialSlide {
  id: number;
  title: string;
  description: string;
  image?: string;
}

interface TutorialContextType {
  isOpen: boolean;
  slides: TutorialSlide[];
  openTutorial: (slides: TutorialSlide[]) => void;
  closeTutorial: () => void;
}

const TutorialContext = createContext<TutorialContextType | undefined>(undefined);

export const TutorialProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [slides, setSlides] = useState<TutorialSlide[]>([]);

  const openTutorial = (tutorialSlides: TutorialSlide[]) => {
    setSlides(tutorialSlides);
    setIsOpen(true);
  };

  const closeTutorial = () => {
    setIsOpen(false);
  };

  return (
    <TutorialContext.Provider value={{ isOpen, slides, openTutorial, closeTutorial }}>
      {children}
    </TutorialContext.Provider>
  );
};

export const useTutorial = () => {
  const context = useContext(TutorialContext);
  if (context === undefined) {
    throw new Error('useTutorial must be used within a TutorialProvider');
  }
  return context;
};


