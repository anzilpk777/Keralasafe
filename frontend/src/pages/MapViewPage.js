import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { sosAPI, campAPI, alertAPI, volunteerAPI } from '../services/api';
import MapComponent from '../components/MapComponent';
import '../style/MapViewPage.css';

const MapViewPage = () => {
  const { user } = useAuth();
  
  // Data vectors
  const [sosRequests, setSosRequests] = useState([]);
  const [camps, setCamps] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Map state controls
  const [mapCenter, setMapCenter] = useState([10.8505, 76.2711]); // Kerala center
  const [mapZoom, setMapZoom] = useState(8);

  const fetchMapData = async () => {
    try {
      setLoading(true);
      setErrorMsg('');

      // 1. Fetch Relief Camps (Available to all logged in users)
      const campsResponse = await campAPI.getCamps();
      if (campsResponse.data.success) {
        setCamps(campsResponse.data.camps);
      }

      // 2. Fetch Disaster alerts (Available to all)
      const alertsResponse = await alertAPI.getAlerts({ status: 'Active' });
      if (alertsResponse.data.success) {
        setAlerts(alertsResponse.data.alerts);
      }

      // 3. Fetch SOS requests. If Admin/Rescue, fetch ALL. If Citizen/Volunteer, fetch their own.
      let sosResponse;
      if (user?.role === 'Admin' || user?.role === 'Rescue Team') {
        sosResponse = await sosAPI.getAllSOS();
      } else {
        sosResponse = await sosAPI.getMySOS();
      }
      if (sosResponse && sosResponse.data.success) {
        setSosRequests(
          sosResponse.data.sosRequests.filter((sos) => !['Rescued', 'Closed'].includes(sos.status))
        );
      }

      // 4. Fetch volunteers. Only allowed for Admin / Rescue Team.
      if (user?.role === 'Admin' || user?.role === 'Rescue Team') {
        const volResponse = await volunteerAPI.getVolunteers({ availabilityStatus: 'Available' });
        if (volResponse.data.success) {
          setVolunteers(volResponse.data.volunteers);
        }
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to aggregate all spatial datasets.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMapData();
  }, [user]);

  // Click handler to pan the map to a specific marker coordinate
  const panToMarker = (lat, lng, zoomLevel = 13) => {
    setMapCenter([lat, lng]);
    setMapZoom(zoomLevel);
  };

  return (
    <div className="map-view-page">
      <div className="map-page-header">
        <h2>Interactive Disaster Tracking Map</h2>
        <p>State-wide spatial data layers showing active SOS calls (Red), Relief Shelters (Blue), Alert Areas (Orange), and Volunteers (Green).</p>
      </div>

      {errorMsg && <div className="alert-message alert-message-danger">{errorMsg}</div>}

      <div className="map-page-layout glass-card">
        {/* Sidebar Navigation */}
        <div className="map-sidebar">
          {loading ? (
            <div className="small-spinner"></div>
          ) : (
            <div className="sidebar-sections-wrapper">
              {/* SOS Calls Section */}
              <div className="sidebar-section">
                <h4>🚨 Active SOS Calls ({sosRequests.length})</h4>
                <div className="sidebar-items-list">
                  {sosRequests.length === 0 ? (
                    <p className="no-items-text">No active calls reported.</p>
                  ) : (
                    sosRequests.map((sos) => (
                      <div
                        key={sos._id}
                        className={`sidebar-nav-item status-border-${sos.status.toLowerCase().replace(' ', '-')}`}
                        onClick={() => panToMarker(sos.latitude, sos.longitude, 14)}
                      >
                        <strong>{sos.emergencyType}</strong>
                        <span>📍 {sos.district} ({sos.numberOfPeopleAffected} stuck)</span>
                        <span className={`status-badge-mini status-${sos.status.toLowerCase().replace(' ', '-')}`}>
                          {sos.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Camps Section */}
              <div className="sidebar-section">
                <h4>🏕️ Operating Relief Camps ({camps.length})</h4>
                <div className="sidebar-items-list">
                  {camps.length === 0 ? (
                    <p className="no-items-text">No camps operating.</p>
                  ) : (
                    camps.map((camp) => {
                      const available = camp.capacity - camp.currentOccupancy;
                      return (
                        <div
                          key={camp._id}
                          className="sidebar-nav-item camp-nav-item"
                          onClick={() => panToMarker(camp.latitude, camp.longitude, 13)}
                        >
                          <strong>{camp.name}</strong>
                          <span>📍 {camp.district} ({available} vacancies)</span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Map Container */}
        <div className="map-viewport-container">
          <MapComponent
            sosRequests={sosRequests}
            camps={camps}
            alerts={alerts}
            volunteers={volunteers}
            center={mapCenter}
            zoom={mapZoom}
          />
        </div>
      </div>
    </div>
  );
};

export default MapViewPage;
