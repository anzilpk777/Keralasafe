import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { alertAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import Icon from '../components/Icon';
import '../style/Home.css';

const Home = () => {
  const { isAuthenticated, user } = useAuth();
  const { t } = useLanguage();
  const [activeAlerts, setActiveAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecentAlerts = async () => {
      try {
        const response = await alertAPI.getAlerts({ status: 'Active' });
        if (response.data?.success) setActiveAlerts(response.data.alerts.slice(0, 3));
      } catch (error) {
        console.error('Error fetching alerts:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchRecentAlerts();
  }, []);

  const dashboardPath = user?.role === 'Admin'
    ? '/admin-dashboard'
    : user?.role === 'Citizen'
      ? '/citizen-dashboard'
      : '/volunteers';

  return (
    <div className="home-container">
      <section className="hero-section">
        <div className="hero-grid-pattern"></div>
        <div className="hero-content">
          <div className="eyebrow"><span className="dot pulse"></span> {t('heroLiveTag')}</div>
          <h1 className="hero-title">
            {t('heroTitleStart')}
            <span className="text-gradient">{t('heroTitleGradient')}</span>
            {t('heroTitleEnd')}
          </h1>
          <p className="hero-subtitle">{t('heroSubtitle')}</p>

          <div className="hero-actions">
            <Link to="/sos-request" className="btn btn-danger btn-sos-hero"><Icon name="siren" size={18} /> {t('heroActionSOS')}</Link>
            {!isAuthenticated ? (
              <Link to="/register" className="btn btn-secondary">{t('heroActionJoin')} <Icon name="arrow" size={17} /></Link>
            ) : (
              <Link to={dashboardPath} className="btn btn-secondary">{t('heroActionDashboard')} ({user?.role}) <Icon name="arrow" size={17} /></Link>
            )}
          </div>

          <div className="hero-trust-row">
            <span><Icon name="check" size={16} /> {t('heroCheckGPS')}</span>
            <span><Icon name="check" size={16} /> {t('heroCheckAlerts')}</span>
            <span><Icon name="check" size={16} /> {t('heroCheckCamps')}</span>
          </div>
        </div>

        <div className="hero-command-card">
          <div className="command-card-top">
            <div><span className="panel-kicker">{t('pulseTitle')}</span><h3>{t('pulseSubtitle')}</h3></div>
            <Icon name="radio" size={23} />
          </div>
          <div className="radar-board">
            <div className="radar-ring ring-one"></div><div className="radar-ring ring-two"></div><div className="radar-ring ring-three"></div>
            <div className="radar-sweep"></div>
            <span className="radar-node node-one"></span><span className="radar-node node-two"></span>
            <span className="radar-node node-three"></span><span className="radar-node node-four"></span>
            <div className="radar-center"><Icon name="shield" size={24} /></div>
          </div>
          <div className="command-stats">
            <div><strong>14</strong><span>{t('pulseDistricts')}</span></div>
            <div><strong>24/7</strong><span>{t('pulseCoverage')}</span></div>
            <div><strong>GPS</strong><span>{t('pulseDispatchReady')}</span></div>
          </div>
        </div>
      </section>

      <section className="service-strip">
        <div className="strip-intro"><span className="panel-kicker">{t('stripTitle')}</span><h2>{t('stripSubtitle')}</h2></div>
        <div className="service-grid">
          <article className="service-card">
            <span className="service-icon danger"><Icon name="siren" size={22} /></span><h3>{t('serviceSOS')}</h3>
            <p>{t('serviceSOSDesc')}</p>
            <Link to="/sos-request">{t('serviceSOSLink')} <Icon name="arrow" size={15} /></Link>
          </article>
          <article className="service-card">
            <span className="service-icon blue"><Icon name="camp" size={22} /></span><h3>{t('serviceCamps')}</h3>
            <p>{t('serviceCampsDesc')}</p>
            <Link to="/camps">{t('serviceCampsLink')} <Icon name="arrow" size={15} /></Link>
          </article>
          <article className="service-card">
            <span className="service-icon green"><Icon name="users" size={22} /></span><h3>{t('serviceVol')}</h3>
            <p>{t('serviceVolDesc')}</p>
            <Link to="/register">{t('serviceVolLink')} <Icon name="arrow" size={15} /></Link>
          </article>
        </div>
      </section>

      <section className="portal-section">
        <div className="alerts-portal surface-panel">
          <div className="portal-header">
            <div><span className="panel-kicker">{t('alertsTitle')}</span><h3>{t('alertsSubtitle')}</h3></div>
            <Link to="/alerts" className="view-all-link">{t('alertsViewAll')} <Icon name="arrow" size={15} /></Link>
          </div>
          {loading ? <div className="small-spinner"></div> : activeAlerts.length === 0 ? (
            <div className="no-alerts-placeholder"><Icon name="check" size={21} /><div><strong>{t('alertsEmpty')}</strong><p>{t('alertsEmptySub')}</p></div></div>
          ) : (
            <div className="alerts-list">
              {activeAlerts.map((alert) => (
                <div key={alert._id} className={`alert-item-card border-${alert.severity.toLowerCase()}`}>
                  <div className="alert-meta"><span className={`badge badge-${alert.severity.toLowerCase()}`}>{alert.severity}</span><span className="alert-district"><Icon name="pin" size={14} /> {alert.district}</span></div>
                  <h4>{alert.alertType} {t('alertsWarning')}</h4><p>{alert.message}</p><time>{new Date(alert.createdAt).toLocaleString()}</time>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="preparedness-panel surface-panel">
          <span className="panel-kicker">{t('tipsTitle')}</span><h3>{t('tipsSubtitle')}</h3>
          <p className="safety-intro">{t('tipsIntro')}</p>
          <div className="quick-tips-list">
            <div className="tip-item"><span className="tip-num">01</span><div><strong>{t('tip1Title')}</strong><p>{t('tip1Desc')}</p></div></div>
            <div className="tip-item"><span className="tip-num">02</span><div><strong>{t('tip2Title')}</strong><p>{t('tip2Desc')}</p></div></div>
            <div className="tip-item"><span className="tip-num">03</span><div><strong>{t('tip3Title')}</strong><p>{t('tip3Desc')}</p></div></div>
          </div>
          <Link to="/safety-tips" className="btn btn-secondary btn-full-width"><Icon name="book" size={17} /> {t('tipsReadGuides')}</Link>
        </div>
      </section>

      <section className="hotline-banner">
        <div className="hotline-icon"><Icon name="phone" size={22} /></div>
        <div><span className="panel-kicker">{t('hotlineTitle')}</span><h3>{t('hotlineSub')}</h3></div>
        <p>{t('hotlineDesc')}</p>
      </section>
    </div>
  );
};

export default Home;

