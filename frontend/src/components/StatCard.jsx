import React from 'react';

const StatCard = ({ label, count, icon, type }) => {
  return (
    <div className={`stat-card ${type}`}>
      <div className="stat-info">
        <span className="stat-label">{label}</span>
        <span className="stat-count">{count}</span>
      </div>
      <div className="stat-icon-wrapper">
        <span>{icon}</span>
      </div>
    </div>
  );
};

export default StatCard;
