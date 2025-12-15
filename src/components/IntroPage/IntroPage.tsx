import React, { useState } from "react";
import { getBalance, sendMessageToSandBox } from "@api/index";
import "./styles.scss";
import { CONSOLE, LEARN_MORE, PICSART_IO, APPS } from "@constants/url";
import { TYPE_SET_KEY, TYPE_KEY, TYPE_GET_BALANCE } from "@constants/types";
import { WIDGET_WIDTH, WIDGET_HEIGHT_INTRO_PAGE } from "@constants/index";
import { useActive } from "../../context/ActiveContext";
import { IconBookOpen } from '@picsart/design-system/foundation/icons/IconBookOpen';
import { GuideWindow } from "@components/index";
import { GETTING_STARTED_GUIDE } from "../../ui_constants/guideData";

const introPageImage = 'https://cdn-cms-uploads.picsart.com/cms-uploads/a75ac8da-b87b-4049-a3ad-888fd925ab4b.png';

const IntroPage: React.FC = () => {
  const { isActive } = useActive();
  const [value, setValue] = useState<string>("");
  const [disabled, setDisabled] = useState<boolean>(true);
  const [error, setError] = useState<string>();
  const [showGuide, setShowGuide] = useState<boolean>(false);

  const handleInputChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ): void => {
    const newValue = event.target.value;
    setValue(newValue);
    if (newValue) {
      setDisabled(false);
    } else {
      setDisabled(true);
    }
    setError("");
  };

  const handleClcik = (event: React.MouseEvent<HTMLButtonElement>): void => {
    event.preventDefault();
    if (value) {
      checkKey();
    }
  };

  const checkKey = async () => {
    const response: GetBalanceReturnType = await getBalance(value);
    if (response.success) {
      // Save API key in backend storage
      sendMessageToSandBox(true, value, TYPE_SET_KEY);
      
      // Immediately update UI to close IntroPage
      window.postMessage(
        { 
          pluginMessage: { 
            type: TYPE_KEY, 
            payload: value 
          } 
        }, 
        "*"
      );
      
      window.postMessage(
        { 
          pluginMessage: { 
            type: TYPE_GET_BALANCE, 
            payload: response.msg 
          } 
        }, 
        "*"
      );
    } else {
      setError(response.msg as string);
      sendMessageToSandBox(false, response.msg as string, TYPE_SET_KEY);
    }
  };
  
  return (<>{ isActive &&
    <div className="intro-page">
      <GuideWindow 
        isOpen={showGuide}
        onClose={() => setShowGuide(false)}
        guideData={GETTING_STARTED_GUIDE}
        restoreWidth={WIDGET_WIDTH}
        restoreHeight={WIDGET_HEIGHT_INTRO_PAGE}
      />
      
      <div className="container">
          <div className="header">
            <h2>Getting Started</h2>
            <div className="icon" onClick={() => setShowGuide(true)}>
              <IconBookOpen fill="#000000" />
            </div>
          </div>
        <div className="text-container">
          <div className="breadcrumb">
            <div className="number">
              <span>1</span>
            </div>
            <span className="breadcrumb-text">
              Log in at <a className="intro-href" href={PICSART_IO} target="_blank">Picsart.io</a>
            </span>
          </div>
          <div className="breadcrumb">
            <div className="number">
              <span>2</span>
            </div>
            <span className="breadcrumb-text">
              Go to <a className="intro-href" href={CONSOLE} target="_blank">My Apps</a> and copy your API key
            </span>
          </div>
        </div>
        <img src={introPageImage} alt="intro-page" />
        <div className="input-btn-container">
          <h3 className="insert-api-key-title">Insert API key</h3>
          <div className="input-block">
            <div>
            <input
              value={value}
              onChange={handleInputChange}
              placeholder="API Key"
              type="text"
              name="key"
              className={`keyset-input ${error ? "error-border" : ""}`}
            />
            {error && (
              <span className="error-text">
                This key is out of date, {" "}
                <a className="error-link" href={APPS} target="_blank" rel="noreferrer">
                try to generate 
                </a> {" "}
                a new one
              </span>
            )}
            </div>
            <button
              onClick={handleClcik}
              className={`keyset-btn ${disabled ? "disabled-btn" : ""}`}
              type="button"
            >
              Continue
            </button>
          </div>
          <a className="key-learn-more" href={LEARN_MORE} rel="noreferrer" target="_blank">
            Learn about API key
          </a>
        </div>
      </div>
    </div>
}</>);
};

export default IntroPage;
