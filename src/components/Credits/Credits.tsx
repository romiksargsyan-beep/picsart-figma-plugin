import React, { useCallback, useId, useState } from 'react';
import './style.scss';
import { PRICING } from '@constants/url';
import { TYPE_GET_BALANCE } from '@constants/types';
import { sendMessageToSandBox } from '@api/index';
import { useBalance } from '../../context/BalanceContext';
import { IconCoins } from '@picsart/design-system/foundation/icons/IconCoins';
import { IconRefresh } from '@picsart/design-system/foundation/icons/IconRefresh';

const REFRESH_UI_MS = 800;

const Credits = () => {
  const { balance } = useBalance();
  const refreshTooltipId = useId();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefreshBalance = useCallback(() => {
    setRefreshing(true);
    sendMessageToSandBox(true, '', TYPE_GET_BALANCE);
    window.setTimeout(() => setRefreshing(false), REFRESH_UI_MS);
  }, []);

  return (
    <div className="credits-balance-footer">
      <div className="balance-info-container">
        <div className="balance-info">
          <span className="balance-label">Credits balance</span>
          <div className="balance-amount">
            <span className="credits-coins-icon" aria-hidden>
              <IconCoins fill="currentColor" width={14} height={14} />
            </span>
            <span className="balance-number">{balance}</span>
          </div>
        </div>
        <button
          type="button"
          className="credits-refresh-btn"
          onClick={handleRefreshBalance}
          disabled={refreshing}
          aria-describedby={refreshTooltipId}
          title="Refresh credits"
        >
          <span className="credits-refresh-btn__tooltip" id={refreshTooltipId} role="tooltip">
            Refresh credits
          </span>
          <span
            className={`credits-refresh-btn credits-refresh-btn__icon-wrap${refreshing ? ' credits-refresh-btn__icon-wrap--spinning' : ''}`}
            aria-hidden
          >
            <IconRefresh width={16} height={16} fill="currentColor" />
          </span>
        </button>
      </div>
      <a
        href={PRICING}
        target="_blank"
        rel="noreferrer"
        className={`buy-credits-btn${balance < 50 ? ' buy-credits-btn--low-balance' : ''}`}
      >
        Buy credits
      </a>
    </div>
  );
};

export default Credits;