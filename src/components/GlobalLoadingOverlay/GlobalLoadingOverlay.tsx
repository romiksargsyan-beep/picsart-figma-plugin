// import React, { useEffect } from "react";
import React from "react";
import { useLoading } from "../../context/LoadingContext";
import "./styles.scss";

const GlobalLoadingOverlay: React.FC = () => {
  const { isLoading } = useLoading();

  if (!isLoading) return null;

  return (
    <div className="global-loading-overlay">
      <div className="global-loading-backdrop" />
    </div>
  );
};

export default GlobalLoadingOverlay;

