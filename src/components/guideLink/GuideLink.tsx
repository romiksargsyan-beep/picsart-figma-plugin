import { IconBookOpen } from '@picsart/design-system/foundation/icons/IconBookOpen';

import React from 'react'
import "./styles.scss";

interface GuideLinkProps {
  text: string;
  onClick: () => void;
}

const GuideLink: React.FC<GuideLinkProps> = ({ text, onClick }) => {
  return (
    <div className='guide-link-container' onClick={onClick}>
       <span className='guide-link-text'>{text}</span>
      <div className='guide-link-icon'>
        <IconBookOpen fill="#666666" />
      </div>
    </div>
  )
}

export default GuideLink