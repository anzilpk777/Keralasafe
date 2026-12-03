import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import '../style/MapComponent.css';

const escapeHtml = (value) => String(value ?? '').replace(
  /[&<>"']/g,
  (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  })[character]
);

const MapComponent = ({
  sosRequests = [],
  camps = [],
  alerts = [],
  volunteers = [],
  center = [10.8505, 76.2711], // Kerala center
  zoom = 8,
  interactive = false,
  onLocationSelect = null,
  selectedLocation = null,
}) => {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const selectedMarkerRef = useRef(null);
  const markersGroupRef = useRef(null);
  const onLocationSelectRef = useRef(onLocationSelect);

  useEffect(() => {
    onLocationSelectRef.current = onLocationSelect;
  }, [onLocationSelect]);

  useEffect(() => {
    if (!mapRef.current) return;

    // Initialize map if it doesn't exist
    if (!mapInstance.current) {
      mapInstance.current = L.map(mapRef.current, {
        center: center,
        zoom: zoom,
        zoomControl: true,
      });

      // Add OpenStreetMap tiles (Dark Theme Map matching our aesthetics)
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 20,
      }).addTo(mapInstance.current);

      // Create a layer group for active data markers
      markersGroupRef.current = L.layerGroup().addTo(mapInstance.current);

      // Set up click handler for coordinate selection
      if (interactive) {
        mapInstance.current.on('click', (e) => {
          const { lat, lng } = e.latlng;
          
          // Truncate to 6 decimal places for clean storage
          const selectedLat = parseFloat(lat.toFixed(6));
          const selectedLng = parseFloat(lng.toFixed(6));
          
          onLocationSelectRef.current?.({ lat: selectedLat, lng: selectedLng });
        });
      }
    }

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
        markersGroupRef.current = null;
        selectedMarkerRef.current = null;
      }
    };
  }, [interactive]);

  // Update center when explicitly changed
  useEffect(() => {
    if (mapInstance.current && center) {
      mapInstance.current.setView(center, zoom);
    }
  }, [center, zoom]);

  // Redraw markers when data change
  useEffect(() => {
    if (!mapInstance.current || !markersGroupRef.current) return;

    // Clear existing markers in group
    markersGroupRef.current.clearLayers();

    // 1. Plot SOS Requests (RED GLOWING MARKERS)
    sosRequests.forEach((sos) => {
      if (!sos.latitude || !sos.longitude) return;

      const markerHtml = `
        <div class="marker-container">
          <div class="marker-pin pin-sos pin-${sos.status.toLowerCase().replace(' ', '-')}"></div>
          <div class="marker-pulse pulse-sos"></div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: markerHtml,
        className: 'custom-map-marker',
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });

      const popupContent = `
        <div class="map-popup">
          <h4 class="popup-title red-text">🚨 ${escapeHtml(sos.emergencyType)}</h4>
          <p><strong>District:</strong> ${escapeHtml(sos.district)}</p>
          <p><strong>People Stuck:</strong> ${escapeHtml(sos.numberOfPeopleAffected)}</p>
          <p><strong>Status:</strong> <span class="status-badge status-${sos.status.toLowerCase().replace(' ', '-')}">${escapeHtml(sos.status)}</span></p>
          <p><strong>Description:</strong> ${escapeHtml(sos.description)}</p>
          <p><strong>Contact:</strong> ${escapeHtml(sos.contactNumber)}</p>
          <a href="/all-sos" class="popup-link">Manage Request</a>
        </div>
      `;

      L.marker([sos.latitude, sos.longitude], { icon: customIcon })
        .bindPopup(popupContent)
        .addTo(markersGroupRef.current);
    });

    // 2. Plot Relief Camps (BLUE MARKERS)
    camps.forEach((camp) => {
      if (!camp.latitude || !camp.longitude) return;

      const markerHtml = `
        <div class="marker-container">
          <div class="marker-pin pin-camp"></div>
          <div class="marker-pulse pulse-camp"></div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: markerHtml,
        className: 'custom-map-marker',
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });

      const availableCapacity = camp.capacity - camp.currentOccupancy;
      const popupContent = `
        <div class="map-popup">
          <h4 class="popup-title blue-text">🏕️ ${escapeHtml(camp.name)}</h4>
          <p><strong>District:</strong> ${escapeHtml(camp.district)}</p>
          <p><strong>Address:</strong> ${escapeHtml(camp.address)}</p>
          <p><strong>Available Capacity:</strong> ${escapeHtml(availableCapacity)} / ${escapeHtml(camp.capacity)}</p>
          <p><strong>Contact:</strong> ${escapeHtml(camp.contactNumber)}</p>
          <p><strong>Facilities:</strong> ${escapeHtml(camp.facilities?.join(', ') || 'Basic supplies')}</p>
        </div>
      `;

      L.marker([camp.latitude, camp.longitude], { icon: customIcon })
        .bindPopup(popupContent)
        .addTo(markersGroupRef.current);
    });

    // 3. Plot Danger Zones / Alerts (ORANGE AREAS & PINS)
    alerts.forEach((alert) => {
      // If we don't have lat/long for alerts, we can skip or use approximate district coordinates.
      // We will place them on standard district coordinates if available.
      const districtCoords = {
        Wayanad: [11.6050, 76.0830],
        Alappuzha: [9.4981, 76.3388],
        Idukki: [9.9189, 77.0627],
        Ernakulam: [9.9816, 76.2999],
        Kozhikode: [11.2588, 75.7804],
        Thrissur: [10.5276, 76.2144],
        Malappuram: [11.0722, 76.0740],
        Thiruvananthapuram: [8.5241, 76.9366],
        Kollam: [8.8932, 76.6141],
        Pathanamthitta: [9.2648, 76.7870],
        Kottayam: [9.5916, 76.5220],
        Palakkad: [10.7867, 76.6548],
        Kannur: [11.8745, 75.3704],
        Kasaragod: [12.5102, 74.9852],
      };

      const coords = districtCoords[alert.district];
      if (!coords) return;

      // Draw alert circle area representing danger zones
      let circleColor = '#3b82f6'; // low
      if (alert.severity === 'Critical') circleColor = '#ef4444';
      else if (alert.severity === 'High') circleColor = '#f97316';
      else if (alert.severity === 'Medium') circleColor = '#f59e0b';

      L.circle(coords, {
        color: circleColor,
        fillColor: circleColor,
        fillOpacity: 0.15,
        radius: alert.severity === 'Critical' ? 6000 : 3500,
      }).addTo(markersGroupRef.current);

      const markerHtml = `
        <div class="marker-container">
          <div class="marker-pin pin-alert severity-${alert.severity.toLowerCase()}"></div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: markerHtml,
        className: 'custom-map-marker',
        iconSize: [25, 25],
        iconAnchor: [12, 12],
      });

      const popupContent = `
        <div class="map-popup">
          <h4 class="popup-title orange-text">⚠️ Alert: ${escapeHtml(alert.alertType)}</h4>
          <p><strong>District:</strong> ${escapeHtml(alert.district)}</p>
          <p><strong>Severity:</strong> <span class="badge badge-${alert.severity.toLowerCase()}">${escapeHtml(alert.severity)}</span></p>
          <p><strong>Warning:</strong> ${escapeHtml(alert.message)}</p>
          <p><strong>Status:</strong> ${escapeHtml(alert.status)}</p>
        </div>
      `;

      L.marker([coords[0] + 0.005, coords[1] - 0.005], { icon: customIcon }) // Slightly offset so they don't overlap exactly
        .bindPopup(popupContent)
        .addTo(markersGroupRef.current);
    });

    // 4. Plot Volunteers (GREEN PINS)
    volunteers.forEach((v) => {
      // Volunteer location comes from user coordinates
      if (!v.user?.latitude || !v.user?.longitude) return;

      const markerHtml = `
        <div class="marker-container">
          <div class="marker-pin pin-volunteer status-${v.availabilityStatus.toLowerCase()}"></div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: markerHtml,
        className: 'custom-map-marker',
        iconSize: [25, 25],
        iconAnchor: [12, 12],
      });

      const popupContent = `
        <div class="map-popup">
          <h4 class="popup-title green-text">🙋 Volunteer</h4>
          <p><strong>Name:</strong> ${escapeHtml(v.user.name)}</p>
          <p><strong>Availability:</strong> <span class="status-badge status-${v.availabilityStatus.toLowerCase()}">${escapeHtml(v.availabilityStatus)}</span></p>
          <p><strong>Skills:</strong> ${escapeHtml(v.skills?.join(', ') || 'General Help')}</p>
          <p><strong>Contact:</strong> ${escapeHtml(v.user.phone)}</p>
        </div>
      `;

      L.marker([v.user.latitude, v.user.longitude], { icon: customIcon })
        .bindPopup(popupContent)
        .addTo(markersGroupRef.current);
    });
  }, [sosRequests, camps, alerts, volunteers]);

  // Handle selectedLocation markers (interactive user marker selection)
  useEffect(() => {
    if (!mapInstance.current) return;

    if (selectedLocation) {
      // Remove existing selection marker
      if (selectedMarkerRef.current) {
        selectedMarkerRef.current.remove();
      }

      const markerHtml = `
        <div class="marker-container animate-bounce">
          <div class="marker-pin pin-selected"></div>
          <div class="marker-pulse pulse-selected"></div>
        </div>
      `;

      const selectionIcon = L.divIcon({
        html: markerHtml,
        className: 'custom-map-marker selected-interactive-marker',
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      selectedMarkerRef.current = L.marker([selectedLocation.lat, selectedLocation.lng], {
        icon: selectionIcon,
        zIndexOffset: 1000,
      })
        .addTo(mapInstance.current)
        .bindPopup(`
          <div class="map-popup">
            <h5 class="purple-text">📍 Chosen Rescue Coordinates</h5>
            <p>Lat: ${selectedLocation.lat}</p>
            <p>Lng: ${selectedLocation.lng}</p>
            <p class="small-muted">This coordinate will be attached to your SOS request.</p>
          </div>
        `)
        .openPopup();
    } else {
      if (selectedMarkerRef.current) {
        selectedMarkerRef.current.remove();
        selectedMarkerRef.current = null;
      }
    }
  }, [selectedLocation]);

  return (
    <div className="map-wrapper">
      <div id="leaflet-map-element" ref={mapRef}></div>
      {interactive && (
        <div className="map-overlay-helper">
          <p>🖱️ Click anywhere on the map above to select your exact SOS location coordinates.</p>
        </div>
      )}
    </div>
  );
};

export default MapComponent;
