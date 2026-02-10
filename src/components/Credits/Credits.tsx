import React from 'react';
import './style.scss';
import { PRICING } from '@constants/url';
import { useBalance } from '../../context/BalanceContext';
import { IconCoins } from '@picsart/design-system/foundation/icons/IconCoins';

const Credits = () => {
  const { balance } = useBalance();

  return (
    <div className="credits-balance-footer">
    <div className="balance-info">
      <span className="balance-label">Credits balance</span>
      <div className="balance-amount">
        <i className="fa-solid fa-coins"></i>
        <span className="balance-number"><IconCoins fill="#FFFFFF" width={10} height={10} /> {balance}</span>
      </div>
    </div>
    <a href={PRICING} target="_blank" rel="noreferrer" className="buy-credits-btn">
      Buy credits
    </a>
    
  </div>
  )
}

export default Credits  