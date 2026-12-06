
export class SimparkMap extends HTMLElement {
  connectedCallback() {
    const height = this.getAttribute('height') || '100%';
    const zoneAttr = this.getAttribute('zone');
    const mapId = 'map-' + Math.random().toString(36).substring(2, 9);

    this.style.display = 'block';
    this.style.width = '100%';
    this.style.height = height === '100%' ? '100%' : height;

    this.innerHTML = `
      <div id="${mapId}" class="w-100 h-100 rounded-3 overflow-hidden position-relative" style="min-height: 280px; z-index: 1;"></div>
    `;

    this.initLeaflet(mapId, zoneAttr);
  }

  initLeaflet(containerId, initialZone) {
    const self = this;
    function init() {
      if (typeof L === 'undefined') {
        setTimeout(init, 100);
        return;
      }

      const urlParams = new URLSearchParams(window.location.search);
      const activeZone = initialZone || urlParams.get('zone');

      const allLocations = {
        dest: {
          name: "Gedung F — FILKOM",
          coords: [-7.9542, 112.6146],
          color: "#1763B1",
          label: "★",
          popup: "<b>Gedung F — FILKOM</b><br><span class='text-muted'>Gedung Tujuan Anda</span>"
        },
        A: {
          name: "Zona A — Parkir Teknik Utara",
          coords: [-7.9525, 112.6138],
          color: "#237A49",
          label: "A",
          popup: "<b>Zona A — Rekomendasi Utama</b><br>45 / 100 Slot Tersedia · Estimasi 8 mnt"
        },
        B: {
          name: "Zona B — Parkir FILKOM Selatan",
          coords: [-7.9552, 112.6130],
          color: "#B54708",
          label: "B",
          popup: "<b>Zona B — Alternatif</b><br>12 / 80 Slot Tersedia · Estimasi 9 mnt"
        },
        C: {
          name: "Zona C — Parkir Samantha Krida",
          coords: [-7.9530, 112.6162],
          color: "#B42318",
          label: "C",
          popup: "<b>Zona C — Samantha Krida</b><br><span style='color: #B42318;'>Penuh (0 Slot)</span> · Estimasi 11 mnt"
        }
      };

      let targetCenter = [-7.9535, 112.6144];
      let targetZoom = 16;
      let displayLocations = [];

      if (activeZone && allLocations[activeZone]) {
        targetCenter = allLocations[activeZone].coords;
        targetZoom = 17;
        displayLocations = [allLocations.dest, allLocations[activeZone]];
      } else {
        displayLocations = [allLocations.dest, allLocations.A, allLocations.B, allLocations.C];
      }

      const map = L.map(containerId, {
        zoomControl: true,
        scrollWheelZoom: true
      }).setView(targetCenter, targetZoom);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map);

      function createMarkerIcon(color, label) {
        return L.divIcon({
          className: 'simpark-custom-pin',
          html: `<div style="background-color: ${color}; width: 28px; height: 28px; border-radius: 50%; border: 3px solid #fff; box-shadow: 0 2px 6px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 13px;">${label}</div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
          popupAnchor: [0, -14]
        });
      }

      displayLocations.forEach(function (loc) {
        const marker = L.marker(loc.coords, {
          icon: createMarkerIcon(loc.color, loc.label)
        }).addTo(map);
        marker.bindPopup(loc.popup);
        if (loc.label === activeZone || (!activeZone && loc.label === 'A')) {
          marker.openPopup();
        }
      });

      self.leafletMap = map;
      self.markerData = allLocations;
      self.createMarkerIcon = createMarkerIcon;

      setTimeout(function () {
        map.invalidateSize();
      }, 300);
    }

    init();
  }

  showZone(zoneKey) {
    if (!this.leafletMap || !this.markerData) return;

    const self = this;
    this.leafletMap.eachLayer(function (layer) {
      if (layer instanceof L.Marker) {
        self.leafletMap.removeLayer(layer);
      }
    });

    const displayLocations = [this.markerData.dest];
    if (zoneKey && this.markerData[zoneKey]) {
      displayLocations.push(this.markerData[zoneKey]);
      this.leafletMap.setView(this.markerData[zoneKey].coords, 17);
    } else {
      displayLocations.push(this.markerData.A, this.markerData.B, this.markerData.C);
      this.leafletMap.setView([-7.9535, 112.6144], 16);
    }

    displayLocations.forEach(function (loc) {
      const marker = L.marker(loc.coords, {
        icon: self.createMarkerIcon(loc.color, loc.label)
      }).addTo(self.leafletMap);
      marker.bindPopup(loc.popup);
      if (loc.label === zoneKey) {
        marker.openPopup();
      }
    });
  }

  showRouteToZone(zoneKey, userCoords, onRouteComputed, options) {
    const self = this;
    const opts = options || {};
    const originLabel = opts.originLabel || 'Posisi Anda Sekarang';
    const profile = opts.profile || 'driving';

    function calculateHaversineMeters(coordA, coordB) {
      const R = 6371000;
      const toRad = function (deg) {
        return deg * (Math.PI / 180);
      };
      const dLat = toRad(coordB[0] - coordA[0]);
      const dLon = toRad(coordB[1] - coordA[1]);
      const lat1 = toRad(coordA[0]);
      const lat2 = toRad(coordB[0]);
      const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(lat1) * Math.cos(lat2) *
                Math.sin(dLon / 2) * Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return Math.round(R * c);
    }

    function renderRoute() {
      if (!self.leafletMap || !self.markerData) {
        setTimeout(renderRoute, 120);
        return;
      }

      const targetZone = self.markerData[zoneKey] || self.markerData.A;
      const originCoords = userCoords || self.markerData.dest.coords;

      self.leafletMap.eachLayer(function (layer) {
        if (layer instanceof L.Marker || layer instanceof L.Polyline) {
          self.leafletMap.removeLayer(layer);
        }
      });

      const userIcon = L.divIcon({
        className: 'simpark-custom-pin',
        html: '<div style="background-color: #1763B1; width: 18px; height: 18px; border-radius: 50%; border: 3px solid #ffffff; box-shadow: 0 0 0 6px rgba(23, 99, 177, 0.25);"></div>',
        iconSize: [18, 18],
        iconAnchor: [9, 9],
        popupAnchor: [0, -12]
      });

      const userMarker = L.marker(originCoords, { icon: userIcon }).addTo(self.leafletMap);
      userMarker.bindPopup('<b>' + originLabel + '</b>');

      const destMarker = L.marker(targetZone.coords, {
        icon: self.createMarkerIcon(targetZone.color, targetZone.label)
      }).addTo(self.leafletMap);
      destMarker.bindPopup('<b>Tujuan Parkir</b><br>' + targetZone.name);

      // Fallback garis langsung sambil mencoba rute OSRM
      const fallbackDistance = calculateHaversineMeters(originCoords, targetZone.coords);
      const fallbackSpeedMetersPerMin = profile === 'driving' ? 350 : 75;
      const fallbackMinutes = Math.max(1, Math.round(fallbackDistance / fallbackSpeedMetersPerMin));

      let activeRouteLayer = L.polyline([originCoords, targetZone.coords], {
        color: '#1763B1',
        weight: 4,
        opacity: 0.85,
        dashArray: '8, 8'
      }).addTo(self.leafletMap);

      self.leafletMap.fitBounds(activeRouteLayer.getBounds(), { padding: [44, 44] });

      if (typeof onRouteComputed === 'function') {
        onRouteComputed({
          distanceMeters: fallbackDistance,
          durationMinutes: fallbackMinutes
        });
      }

      const osrmUrl = 'https://router.project-osrm.org/route/v1/' + profile + '/' +
        originCoords[1] + ',' + originCoords[0] + ';' +
        targetZone.coords[1] + ',' + targetZone.coords[0] +
        '?overview=full&geometries=geojson';

      fetch(osrmUrl)
        .then(function (res) {
          if (!res.ok) throw new Error('OSRM failed');
          return res.json();
        })
        .then(function (data) {
          if (!data || !data.routes || !data.routes.length) return;
          const route = data.routes[0];
          const latLngs = route.geometry.coordinates.map(function (pt) {
            return [pt[1], pt[0]];
          });

          if (activeRouteLayer) {
            self.leafletMap.removeLayer(activeRouteLayer);
          }

          activeRouteLayer = L.polyline(latLngs, {
            color: '#1763B1',
            weight: 5,
            opacity: 0.9
          }).addTo(self.leafletMap);

          self.leafletMap.fitBounds(activeRouteLayer.getBounds(), { padding: [44, 44] });

          if (typeof onRouteComputed === 'function') {
            onRouteComputed({
              distanceMeters: Math.round(route.distance),
              durationMinutes: Math.max(1, Math.round(route.duration / 60))
            });
          }
        })
        .catch(function () {
          // Tetap gunakan rute fallback
        });
    }

    renderRoute();
  }
}
customElements.define('simpark-map', SimparkMap);
