import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import '../style/SafetyTips.css';

const SafetyTips = () => {
  const { t } = useLanguage();

  return (
    <div className="safety-tips-page">
      <div className="page-header">
        <h2>{t('safetyTitle')}</h2>
        <p>{t('safetySubtitle')}</p>
      </div>

      <div className="tips-grid">
        {/* Flood Safety */}
        <div className="glass-card tip-card border-blue">
          <div className="card-heading">
            <span className="icon">🌊</span>
            <h3>{t('floodTitle')}</h3>
          </div>
          <div className="tip-content">
            <ul>
              <li><strong>{t('floodSecureWater')}:</strong> {t('floodSecureWaterDesc')}</li>
              <li><strong>{t('floodPower')}:</strong> {t('floodPowerDesc')}</li>
              <li><strong>{t('floodRooftop')}:</strong> {t('floodRooftopDesc')}</li>
              <li><strong>{t('floodAlertCode')}:</strong> {t('floodAlertCodeDesc')}</li>
            </ul>
          </div>
        </div>

        {/* Landslide Safety */}
        <div className="glass-card tip-card border-red">
          <div className="card-heading">
            <span className="icon">⛰️</span>
            <h3>{t('landslideTitle')}</h3>
          </div>
          <div className="tip-content">
            <ul>
              <li><strong>{t('landslideVigilant')}:</strong> {t('landslideVigilantDesc')}</li>
              <li><strong>{t('landslideTravel')}:</strong> {t('landslideTravelDesc')}</li>
              <li><strong>{t('landslideEvac')}:</strong> {t('landslideEvacDesc')}</li>
              <li><strong>{t('landslideSlope')}:</strong> {t('landslideSlopeDesc')}</li>
            </ul>
          </div>
        </div>

        {/* Heavy Rain & Lightning Safety */}
        <div className="glass-card tip-card border-orange">
          <div className="card-heading">
            <span className="icon">⚡</span>
            <h3>{t('rainTitle')}</h3>
          </div>
          <div className="tip-content">
            <ul>
              <li><strong>{t('rainCover')}:</strong> {t('rainCoverDesc')}</li>
              <li><strong>{t('rainDevices')}:</strong> {t('rainDevicesDesc')}</li>
              <li><strong>{t('rainWater')}:</strong> {t('rainWaterDesc')}</li>
              <li><strong>{t('rainHazards')}:</strong> {t('rainHazardsDesc')}</li>
            </ul>
          </div>
        </div>

        {/* Dam Release Safety */}
        <div className="glass-card tip-card border-purple">
          <div className="card-heading">
            <span className="icon">🏗️</span>
            <h3>{t('damTitle')}</h3>
          </div>
          <div className="tip-content">
            <ul>
              <li><strong>{t('damAlert')}:</strong> {t('damAlertDesc')}</li>
              <li><strong>{t('damPaths')}:</strong> {t('damPathsDesc')}</li>
              <li><strong>{t('damRiverBed')}:</strong> {t('damRiverBedDesc')}</li>
              <li><strong>{t('damPack')}:</strong> {t('damPackDesc')}</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Emergency Emergency Kits Checklist */}
      <section className="glass-card emergency-kit-section">
        <h3>🎒 {t('kitTitle')}</h3>
        <p className="sub">{t('kitSubtitle')}</p>
        <div className="kit-grid">
          <div className="kit-item">🟢 {t('kitRations')}</div>
          <div className="kit-item">🟢 {t('kitWater')}</div>
          <div className="kit-item">🟢 {t('kitMedical')}</div>
          <div className="kit-item">🟢 {t('kitPower')}</div>
          <div className="kit-item">🟢 {t('kitDocs')}</div>
          <div className="kit-item">🟢 {t('kitWhistles')}</div>
        </div>
      </section>
    </div>
  );
};

export default SafetyTips;
