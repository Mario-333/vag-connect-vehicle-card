/*!
 * VAG Connect Vehicle Card  v1.1.3
 * Vehicle card for the Home Assistant integration "vag_connect" (VW Group Connect:
 * Volkswagen, Skoda, Audi, Seat, Cupra), styled after the vehicle-info-card.
 *
 * MIT License – Copyright (c) 2026 the vag-connect-vehicle-card contributors.
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this
 * software, to deal in it without restriction, subject to including this notice.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.
 *
 * Example:
 *   type: custom:vag-connect-vehicle-card
 *   device_id: 0123456789abcdef0123456789abcdef   # vag_connect vehicle device (recommended)
 *   name: My Passat                               # optional, default: device name
 *   brand: auto                                   # auto | volkswagen | skoda | audi | seat | cupra
 *   show_logo: true                               # false = drawn car with door/window status
 *   image: /local/my-car.png                      # optional photo instead of logo
 *   image_fit: cover                              # cover | contain
 *   image_position: center 70%                    # object-position for cover
 *
 * Legacy: `prefix: <entity id part>` (e.g. garage_volkswagen_xxxxxx) still works.
 * Entities are matched by device + translation_key, so the card is language independent.
 */
(() => {
const VERSION = '1.1.3';
const PLATFORM = 'vag_connect';

// key -> [domain, translation_key, legacy German entity-id suffix]
const ENT = {
  odometer: ['sensor', 'odometer_km', 'kilometerstand'],
  total_range: ['sensor', 'total_range_km', 'gesamtreichweite'],
  range: ['sensor', 'range_km', 'reichweite'],
  fuel_range: ['sensor', 'combustion_range_km', 'kraftstoff_reichweite'],
  el_range: ['sensor', 'electric_range_km', 'elektrische_reichweite'],
  fuel_level: ['sensor', 'fuel_level', 'tankstand'],
  soc: ['sensor', 'battery_soc', 'akkustand'],
  trip_refuel: ['sensor', 'cyclic_trip_distance_km', 'strecke_seit_dem_tanken'],
  outside_temp: ['sensor', 'outside_temp', 'aussentemperatur'],
  vehicle_state: ['sensor', 'vehicle_state', 'auto_status'],
  doors_locked: ['binary_sensor', 'doors_locked', 'turen_verriegelt'],
  closures_secured: ['binary_sensor', 'closures_secured', 'alle_offnungen_gesichert'],
  doors_open: ['binary_sensor', 'doors_open', 'turen_offen'],
  windows_open: ['binary_sensor', 'windows_open', 'fenster_offen'],
  trunk_open: ['binary_sensor', 'trunk_open', 'kofferraum_offen'],
  trunk_locked: ['binary_sensor', 'trunk_locked', 'kofferraum_verriegelt'],
  hood_open: ['binary_sensor', 'hood_open', 'motorhaube_offen'],
  sunroof_open: ['binary_sensor', 'sunroof_open', 'schiebedach_offen'],
  parking_brake: ['binary_sensor', 'parking_brake_engaged', 'feststellbremse'],
  climatisation: ['binary_sensor', 'climatisation_active', 'klimaanlage_lauft'],
  charging_state: ['sensor', 'charging_state', 'ladestatus'],
  plug_connected: ['binary_sensor', 'plug_connected', 'ladekabel_angeschlossen'],
  is_charging: ['binary_sensor', 'is_charging', 'wird_geladen'],
  plug_state: ['sensor', 'plug_state', 'ladeanschluss'],
  charging_power: ['sensor', 'charging_power_kw', 'ladeleistung'],
  charging_rate: ['sensor', 'charging_rate_kmh', 'ladegeschwindigkeit'],
  charge_time: ['sensor', 'remaining_charge_time_min', 'restladezeit'],
  service_days: ['sensor', 'service_due_in_days', 'inspektion_in'],
  service_km: ['sensor', 'service_km', 'nachste_inspektion'],
  service_date: ['sensor', 'service_due_at', 'inspektionsdatum'],
  oil_days: ['sensor', 'oil_service_due_in_days', 'olwechsel_in'],
  oil_km: ['sensor', 'oil_service_km', 'nachster_olwechsel'],
  oil_level: ['sensor', 'oil_level_pct', 'olstand_prozent'],
  battery_12v: ['sensor', 'voltage_12v', '12v_batterie'],
  last_seen: ['sensor', 'last_seen_at', 'fahrzeug_zuletzt_gemeldet'],
  data_stale: ['binary_sensor', 'data_stale', 'daten_veraltet'],
  refresh: ['button', 'refresh_button', 'daten_aktualisieren'],
};
const VEHICLE_KEYS = ['odometer_km', 'fuel_level', 'battery_soc', 'doors_locked', 'range_km'];

const I18N = {
  en: {
    trip: 'Trip data', status: 'Vehicle status', charge: 'Charging', service: 'Service',
    odometer: 'Odometer', total_range: 'Total range', range: 'Range', fuel_range: 'Fuel range',
    el_range: 'Electric range', fuel_level: 'Fuel level', soc: 'Battery level', trip_refuel: 'Distance since refuel',
    outside_temp: 'Outside temperature', vehicle_state: 'Vehicle state', doors_locked: 'Doors locked',
    closures_secured: 'All openings secured', doors_open: 'Doors', windows_open: 'Windows', trunk_open: 'Trunk',
    trunk_locked: 'Trunk locked', hood_open: 'Hood', sunroof_open: 'Sunroof', parking_brake: 'Parking brake',
    climatisation: 'Air conditioning', charging_state: 'Charging state', plug_connected: 'Charging cable',
    is_charging: 'Charging active', plug_state: 'Charging port', charging_power: 'Charging power',
    charging_rate: 'Charging speed', charge_time: 'Time to full', service_days: 'Inspection due',
    service_km: 'Inspection in', service_date: 'Inspection date', oil_days: 'Oil change due',
    oil_km: 'Oil change in', oil_level: 'Oil level', battery_12v: '12 V battery', last_seen: 'Last reported',
    refresh: 'Refresh data', run: 'Run', engaged: 'Engaged', released: 'Released', plugged: 'Plugged in',
    unplugged: 'Unplugged', locked: 'Locked', unlocked: 'Unlocked', last_reported: 'LAST REPORTED',
    stale: 'Data outdated', open: 'open', door: 'Door', window: 'Window', inspection_in: 'Inspection in',
    confirm: 'Really refresh?', yes: 'Yes', no: 'No', opened: 'Open', closed: 'Closed', n_days: '{n} days', inspection: 'Inspection', in_days: 'in {n} days', in_day: 'in 1 day',
    overdue: 'overdue {n} d', mo: 'in {n} mo', yr: 'in {n} yrs', today: 'today',
    no_device: 'Please select a vehicle (VW Group Connect device).', not_found: 'No VW Group Connect entities found for this vehicle.',
    e_device_id: 'Vehicle', e_name: 'Name', e_brand: 'Brand / logo', e_show_logo: 'Show brand logo',
    e_image: 'Image URL (optional)', e_image_fit: 'Image display', e_image_position: 'Image position',
    e_prefix: 'Entity prefix (legacy)', h_image: 'e.g. /local/car.jpg – leave empty for the brand logo',
    h_image_position: 'Only for "cover": horizontal vertical, e.g. 50% 68%', h_show_logo: 'Off = drawn car with door/window status',
    auto: 'Automatic (from device)', cover: 'Photo fills the area', contain: 'Cut-out image centered',
  },
  de: {
    trip: 'Fahrdaten', status: 'Fahrzeugstatus', charge: 'Laden', service: 'Service',
    odometer: 'Kilometerstand', total_range: 'Gesamtreichweite', range: 'Reichweite', fuel_range: 'Reichweite Kraftstoff',
    el_range: 'Reichweite elektrisch', fuel_level: 'Tankstand', soc: 'Akkustand', trip_refuel: 'Strecke seit dem Tanken',
    outside_temp: 'Außentemperatur', vehicle_state: 'Fahrzeugzustand', doors_locked: 'Türen verriegelt',
    closures_secured: 'Alle Öffnungen gesichert', doors_open: 'Türen', windows_open: 'Fenster', trunk_open: 'Kofferraum',
    trunk_locked: 'Kofferraum verriegelt', hood_open: 'Motorhaube', sunroof_open: 'Schiebedach', parking_brake: 'Feststellbremse',
    climatisation: 'Klimaanlage', charging_state: 'Ladestatus', plug_connected: 'Ladekabel',
    is_charging: 'Ladevorgang', plug_state: 'Ladeanschluss', charging_power: 'Ladeleistung',
    charging_rate: 'Ladegeschwindigkeit', charge_time: 'Restladezeit', service_days: 'Inspektion fällig',
    service_km: 'Inspektion in', service_date: 'Inspektionsdatum', oil_days: 'Ölwechsel fällig',
    oil_km: 'Ölwechsel in', oil_level: 'Ölstand', battery_12v: '12-V-Batterie', last_seen: 'Zuletzt gemeldet',
    refresh: 'Daten aktualisieren', run: 'Ausführen', engaged: 'Angezogen', released: 'Gelöst', plugged: 'Eingesteckt',
    unplugged: 'Ausgesteckt', locked: 'Verriegelt', unlocked: 'Entriegelt', last_reported: 'ZULETZT GEMELDET',
    stale: 'Daten veraltet', open: 'offen', door: 'Tür', window: 'Fenster', inspection_in: 'Inspektion in',
    confirm: 'Wirklich aktualisieren?', yes: 'Ja', no: 'Nein', opened: 'Offen', closed: 'Geschlossen', n_days: '{n} Tage', inspection: 'Inspektion', in_days: 'in {n} Tagen', in_day: 'in 1 Tag',
    overdue: 'seit {n} T. fällig', mo: 'in {n} Mon.', yr: 'in {n} J.', today: 'heute',
    no_device: 'Bitte ein Fahrzeug (VW-Group-Connect-Gerät) auswählen.', not_found: 'Keine VW-Group-Connect-Entitäten für dieses Fahrzeug gefunden.',
    e_device_id: 'Fahrzeug', e_name: 'Name', e_brand: 'Marke / Logo', e_show_logo: 'Markenlogo anzeigen',
    e_image: 'Bild-URL (optional)', e_image_fit: 'Bilddarstellung', e_image_position: 'Bildausschnitt',
    e_prefix: 'Entity-Präfix (alt)', h_image: 'z. B. /local/auto.jpg – leer lassen für das Markenlogo',
    h_image_position: 'Nur bei „Foto füllt die Fläche“: horizontal vertikal, z. B. 50% 68%', h_show_logo: 'Aus = gezeichnetes Auto mit Tür-/Fensterstatus',
    auto: 'Automatisch (vom Gerät)', cover: 'Foto füllt die Fläche', contain: 'Freigestelltes Bild mittig',
  },
};

// Raw API values -> readable text (keys lower-case)
const ENUM = {
  en: {
    readyforcharging: 'Ready for charging', notreadyforcharging: 'Not ready for charging', charging: 'Charging',
    charginghvbattery: 'Charging', chargepurposereachedandconservation: 'Charge target reached',
    chargepurposereachedandnotconservationcharging: 'Charge target reached', conservation: 'Maintenance charging',
    discharging: 'Discharging', error: 'Error', unsupported: 'Not supported', invalid: 'Invalid',
    connected: 'Connected', disconnected: 'Disconnected', online: 'Online', offline: 'Offline',
    on: 'On', off: 'Off', parked: 'Parked', driving: 'Driving', idle: 'Idle', ignition_on: 'Ignition on',
    heating: 'Heating', cooling: 'Cooling', ventilation: 'Ventilating', locked: 'Locked', unlocked: 'Unlocked',
    available: 'Available', occupied: 'Occupied', notready: 'Not ready', ready: 'Ready',
  },
  de: {
    readyforcharging: 'Ladebereit', notreadyforcharging: 'Nicht ladebereit', charging: 'Lädt',
    charginghvbattery: 'Lädt', chargepurposereachedandconservation: 'Ladeziel erreicht',
    chargepurposereachedandnotconservationcharging: 'Ladeziel erreicht', conservation: 'Erhaltungsladung',
    discharging: 'Entlädt', error: 'Fehler', unsupported: 'Nicht unterstützt', invalid: 'Ungültig',
    connected: 'Verbunden', disconnected: 'Nicht verbunden', online: 'Online', offline: 'Offline',
    on: 'An', off: 'Aus', parked: 'Geparkt', driving: 'Fährt', idle: 'Bereit', ignition_on: 'Zündung an',
    heating: 'Heizen', cooling: 'Kühlen', ventilation: 'Lüften', locked: 'Verriegelt', unlocked: 'Entriegelt',
    available: 'Verfügbar', occupied: 'Belegt', notready: 'Nicht bereit', ready: 'Bereit',
  },
};

const BRANDS = ['volkswagen', 'skoda', 'audi', 'seat', 'cupra'];
const BRAND_LABEL = { volkswagen: 'Volkswagen', skoda: 'ŠKODA', audi: 'Audi', seat: 'SEAT', cupra: 'CUPRA' };
// binary sensors with own wording [on, off]; other binary sensors without device_class -> yes/no
const BIN_TXT = { parking_brake: ['engaged', 'released'], plug_connected: ['plugged', 'unplugged'], doors_locked: ['unlocked', 'locked'],
  doors_open: ['opened', 'closed'], windows_open: ['opened', 'closed'], trunk_open: ['opened', 'closed'], hood_open: ['opened', 'closed'], sunroof_open: ['opened', 'closed'] };

const PAGES = [
  { key: 'trip', icon: 'mdi:map-marker-path', sub: (c) => c.fmt('odometer'),
    rows: [['odometer', 'mdi:counter'], ['total_range', 'mdi:map-marker-distance'], ['range', 'mdi:map-marker-distance'],
      ['fuel_range', 'mdi:gas-station'], ['el_range', 'mdi:ev-station'], ['fuel_level', 'mdi:fuel'], ['soc', 'mdi:battery-high'],
      ['trip_refuel', 'mdi:road-variant'], ['outside_temp', 'mdi:thermometer'], ['vehicle_state', 'mdi:car-info']] },
  { key: 'status', icon: 'mdi:car-door-lock',
    sub: (c) => (c.ok('doors_locked') ? c.t(c.on('doors_locked') ? 'unlocked' : 'locked') : c.fmt('closures_secured')),
    rows: [['doors_locked', 'mdi:car-door-lock'], ['closures_secured', 'mdi:shield-car'], ['doors_open', 'mdi:car-door'],
      ['windows_open', 'mdi:car-windshield'], ['trunk_open', 'mdi:car-back'], ['trunk_locked', 'mdi:lock'],
      ['hood_open', 'mdi:car-lifted-pickup'], ['sunroof_open', 'mdi:car-select'], ['parking_brake', 'mdi:car-brake-parking'],
      ['climatisation', 'mdi:air-conditioner']] },
  { key: 'charge', icon: 'mdi:ev-plug-type2', sub: (c) => c.fmt('charging_state') || c.fmt('plug_connected'),
    rows: [['charging_state', 'mdi:ev-station'], ['plug_connected', 'mdi:power-plug'], ['is_charging', 'mdi:battery-charging'],
      ['plug_state', 'mdi:ev-plug-type2'], ['charging_power', 'mdi:lightning-bolt'], ['charging_rate', 'mdi:speedometer'],
      ['charge_time', 'mdi:timer-sand'], ['soc', 'mdi:battery-high'], ['el_range', 'mdi:map-marker-distance']] },
  { key: 'service', icon: 'mdi:wrench-clock',
    sub: (c) => {
      const km = c.num('service_km');
      if (km !== null && km < (c.unit('service_km') === 'mi' ? 3000 : 5000)) return c.t('inspection_in') + ' ' + c.fmt('service_km');
      const d = c.num('service_days');
      return d !== null ? c.t('inspection') + ' ' + c.days(d) : '';
    },
    rows: [['service_days', 'mdi:calendar-clock'], ['service_km', 'mdi:wrench'], ['service_date', 'mdi:calendar'],
      ['oil_days', 'mdi:oil'], ['oil_km', 'mdi:oil'], ['oil_level', 'mdi:oil-level'], ['battery_12v', 'mdi:car-battery'],
      ['last_seen', 'mdi:update'], ['refresh', 'mdi:refresh']] },
];

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const langOf = (hass) => {
  const l = ((hass && ((hass.locale && hass.locale.language) || hass.language)) || 'en').toLowerCase();
  return l.startsWith('de') ? 'de' : 'en';
};

function detectBrand(text) {
  const s = String(text || '').toLowerCase();
  if (/cupra/.test(s)) return 'cupra';
  if (/skoda|škoda/.test(s)) return 'skoda';
  if (/audi/.test(s)) return 'audi';
  if (/\bseat\b/.test(s)) return 'seat';
  if (/volkswagen|\bvw\b/.test(s)) return 'volkswagen';
  return null;
}

/** All vag_connect vehicle device ids (devices with at least one core vehicle entity). */
function findVehicleDevices(hass) {
  if (!hass || !hass.entities) return [];
  const ids = [];
  Object.values(hass.entities).forEach((e) => {
    if (e.platform === PLATFORM && e.device_id && VEHICLE_KEYS.includes(e.translation_key) && !ids.includes(e.device_id)) ids.push(e.device_id);
  });
  return ids;
}

/* ---------- brand logos ----------
 * Monochrome path data only (no colours, scripts or external refs), drawn with fill="currentColor"
 * and tinted grey via CSS opacity. Proportions as in the source files (viewBox kept / only cropped).
 * Brand names and logos are trademarks of their owners and are used only to identify the brand.
 * - volkswagen, skoda, seat, audi: Simple Icons, https://simpleicons.org (CC0 1.0),
 *   icons/<brand>.svg of the npm package "simple-icons" (via cdn.jsdelivr.net), retrieved 2026-12-07.
 *   Audi: viewBox cropped vertically to the rings (0 7.848 24 8.304).
 * - cupra: official logo from cupra.com,
 *   /etc.clientlibs/cupra-website/components/clientlibs/resources/cupra-diagonal/icons/logo-cupra.svg,
 *   retrieved 2026-12-07; only the emblem path is used (wordmark omitted), viewBox cropped to it.
 */
const LOGO = {
  volkswagen: { vb: '0 0 24 24', d: 'M12 0C5.36 0 0 5.36 0 12S5.36 24 12 24 24 18.64 24 12 18.64 0 12 0M12 1.41C13.2 1.41 14.36 1.63 15.43 2L12.13 9.13C12.09 9.17 12.09 9.26 12 9.26S11.91 9.17 11.87 9.13L8.57 2C9.64 1.63 10.8 1.42 12 1.42M6.9 2.74L10.72 10.97C10.8 11.14 10.89 11.19 11 11.19H13C13.12 11.19 13.2 11.14 13.29 10.97L17.06 2.74C18.64 3.64 20 4.93 20.96 6.47L15.6 16.84C15.56 16.93 15.5 16.97 15.47 16.97C15.39 16.97 15.39 16.89 15.34 16.84L13.29 12.3C13.2 12.13 13.12 12.09 13 12.09H11C10.89 12.09 10.8 12.13 10.71 12.3L8.66 16.84C8.61 16.89 8.62 16.97 8.53 16.97C8.44 16.97 8.44 16.89 8.4 16.84L3 6.47C3.94 4.93 5.32 3.64 6.9 2.74M2.06 8.53L8.23 20.53C8.31 20.7 8.4 20.83 8.62 20.83C8.83 20.83 8.91 20.7 9 20.53L11.87 14.14C11.91 14.06 11.96 14 12 14C12.09 14 12.09 14.1 12.13 14.14L15.04 20.53C15.13 20.7 15.21 20.83 15.43 20.83C15.64 20.83 15.73 20.7 15.81 20.53L22 8.53C22.37 9.6 22.59 10.76 22.59 12C22.54 17.79 17.79 22.59 12 22.59C6.21 22.59 1.46 17.79 1.46 12C1.46 10.8 1.67 9.65 2.06 8.53Z' },
  skoda: { vb: '0 0 24 24', d: 'M12 0C5.3726 0 0 5.3726 0 12s5.3726 12 12 12 12-5.3726 12-12S18.6274 0 12 0Zm0 22.9636C5.945 22.9636 1.0364 18.055 1.0364 12 1.0364 5.945 5.945 1.0364 12 1.0364S22.9636 5.945 22.9636 12 18.055 22.9636 12 22.9636Zm5.189-7.2325-.269.7263h-.984c.263-.7089 3.5783-8.6177-2.9362-13.9819a9.5254 9.5254 0 0 0-4.0531.4483c.2172.175 2.474 2.0276 3.5373 4.315l-.312.084c-.5861-.6387-2.7156-2.9833-4.7448-3.7379a9.6184 9.6184 0 0 0-2.8448 2.3597c.953.4875 3.4432 1.9748 4.3896 3.1302-.0542.0244-.267.139-.267.139-1.736-1.3195-4.8199-2.0043-4.9775-2.0383a9.5126 9.5126 0 0 0-1.2267 3.6098c4.7759.9613 6.0618 3.1715 6.2818 5.6721H7.878l-1.5545-.6776a.8563.8563 0 0 0-.2524-.0531H3.1767a9.587 9.587 0 0 0 1.9267 2.9155h1.2334c.1063 0 .1993-.0133.2923-.0664l1.2489-.6378h9.042l.269.7264a4.8386 4.8386 0 0 0 2.9466-1.4667 4.839 4.839 0 0 0-2.9467-1.4666zm-4.14-.5786a1.1863 1.1863 0 0 1-.5038-1.2162 1.1862 1.1862 0 0 1 .931-.9309 1.1863 1.1863 0 0 1 1.2161.5038c.3098.4636.2563 1.0924-.1473 1.496-.4032.4032-1.0318.4574-1.496.1473z' },
  seat: { vb: '0 0 24 24', d: 'M0 10.325l23.98 4.46c-.021.657-.062 2.712-.103 3.903-.041 1.418-.35 2.281-.925 2.815-.801.72-1.747.884-4.007 1.007-5.219.288-10.54.247-17.219-.226-.699-.04-.966-.185-1.089-.267-.288-.205-.329-.431-.411-1.603-.062-.801-.164-3.123-.205-3.904 3.102.206 7.849.37 11.712.37.966 0 3.493.02 4.171.02.534 0 1.233-.143 1.582-.698L0 13.222zm.02-1.253c.021-.76.062-2.65.103-3.76.041-1.418.35-2.281.925-2.815.801-.72 1.747-.884 4.007-1.007 5.219-.288 10.54-.247 17.219.226.699.04.966.185 1.089.267.288.205.329.431.411 1.603.041.678.144 2.486.185 3.472-2.301-.123-6.206-.308-9.596-.35-3.39-.04-6.452.021-6.822.063-.74.102-1.089.452-1.192.595L24 10.634v2.568Z' },
  audi: { vb: '0 7.848 24 8.304', wide: true, d: 'M19.848,7.848c-0.992,0-1.902,0.348-2.616,0.928c-0.714-0.58-1.624-0.928-2.616-0.928 c-0.992,0-1.902,0.348-2.616,0.928c-0.714-0.58-1.624-0.928-2.616-0.928c-0.992,0-1.902,0.348-2.616,0.928 c-0.714-0.58-1.624-0.928-2.616-0.928C1.859,7.848,0,9.707,0,12s1.859,4.152,4.152,4.152c0.992,0,1.902-0.348,2.616-0.928 c0.714,0.58,1.624,0.928,2.616,0.928c0.992,0,1.902-0.348,2.616-0.928c0.714,0.58,1.624,0.928,2.616,0.928 c0.992,0,1.902-0.348,2.616-0.928c0.714,0.58,1.624,0.928,2.616,0.928C22.141,16.152,24,14.293,24,12S22.141,7.848,19.848,7.848z M17.232,13.866c-0.376-0.526-0.598-1.17-0.598-1.866c0-0.696,0.222-1.34,0.598-1.866c0.376,0.526,0.598,1.17,0.598,1.866 C17.83,12.696,17.608,13.34,17.232,13.866z M12,13.866c-0.376-0.526-0.598-1.17-0.598-1.866c0-0.696,0.222-1.34,0.598-1.866 c0.376,0.526,0.598,1.17,0.598,1.866C12.598,12.696,12.376,13.34,12,13.866z M6.768,13.866C6.392,13.34,6.17,12.696,6.17,12 c0-0.696,0.222-1.34,0.598-1.866C7.144,10.66,7.366,11.304,7.366,12C7.366,12.696,7.144,13.34,6.768,13.866z M0.938,12 c0-1.775,1.439-3.214,3.214-3.214c0.736,0,1.414,0.248,1.956,0.665C5.56,10.154,5.232,11.039,5.232,12 c0,0.961,0.328,1.846,0.876,2.549c-0.542,0.416-1.22,0.665-1.956,0.665C2.377,15.214,0.938,13.775,0.938,12z M7.428,14.549 C7.976,13.846,8.304,12.961,8.304,12c0-0.961-0.328-1.846-0.876-2.549c0.542-0.416,1.22-0.665,1.956-0.665 c0.736,0,1.414,0.248,1.956,0.665c-0.549,0.704-0.876,1.588-0.876,2.549c0,0.961,0.328,1.846,0.876,2.549 c-0.542,0.416-1.22,0.665-1.956,0.665C8.648,15.214,7.97,14.966,7.428,14.549z M12.66,14.549c0.549-0.704,0.876-1.588,0.876-2.549 c0-0.961-0.328-1.846-0.876-2.55c0.542-0.416,1.22-0.665,1.956-0.665s1.414,0.248,1.956,0.665 c-0.549,0.704-0.876,1.588-0.876,2.549c0,0.961,0.328,1.846,0.876,2.549c-0.542,0.416-1.22,0.665-1.956,0.665 C13.88,15.214,13.202,14.966,12.66,14.549z M19.848,15.214c-0.736,0-1.414-0.248-1.956-0.665c0.548-0.704,0.876-1.588,0.876-2.549 c0-0.961-0.328-1.846-0.876-2.549c0.542-0.416,1.22-0.665,1.956-0.665c1.775,0,3.214,1.439,3.214,3.214 S21.623,15.214,19.848,15.214z' },
  cupra: { vb: '8 7 44 34', d: 'M44.2782 19.1761C46.8588 15.1221 49.433 11.0633 52 7C44.6735 9.61407 37.3572 12.2453 30 14.7703C22.653 12.2453 15.3265 9.61064 8 7C10.5718 11.0677 13.147 15.131 15.7252 19.1898L19.4055 17.768L17.1803 14.0028L24.3194 17.5282L19.9678 19.207C19.0716 19.553 18.0152 19.9641 17.6131 21.057C17.211 22.1499 17.8005 23.1264 18.3253 23.952L20.7107 27.6933C23.5254 32.131 26.347 36.5657 29.1753 40.9966V36.8853C28.0893 33.473 27.0377 30.047 26.0198 26.6072C25.7291 25.6322 25.4429 24.6544 25.1611 23.6745C24.9839 23.0852 25.0998 22.7324 25.6654 22.4514L29.9898 20.3067L34.3312 22.4549C34.8968 22.7358 35.0059 23.0887 34.8355 23.678C34.5516 24.6554 34.2654 25.6332 33.9768 26.6106C32.9545 30.0367 31.9028 33.4627 30.8213 36.8888V41C33.6452 36.5691 36.4668 32.1344 39.2859 27.6967L41.6713 23.9555C42.1927 23.1161 42.7754 22.126 42.3835 21.0605C41.9916 19.995 40.925 19.553 40.0288 19.2104L35.6772 17.5316L42.8231 14.0028L40.5979 17.7543L44.2782 19.1761Z' },
};
const logoSvg = (b) => {
  const l = LOGO[b];
  return l ? `<svg viewBox="${l.vb}" class="logo${l.wide ? ' wide' : ''}" aria-hidden="true"><path fill="currentColor" d="${l.d}"/></svg>` : '';
};

class VagConnectVehicleCard extends HTMLElement {
  setConfig(config) {
    if (!config) throw new Error('Invalid configuration');
    this._config = { show_logo: true, ...config };
    this._page = null;
    this._sig = '';
    this._mapFor = null;
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    if (this._hass) this._render();
  }

  getCardSize() { return 7; }
  getGridOptions() { return { columns: 12, min_columns: 6, rows: 'auto' }; }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    this._resolve();
    const ids = Object.values(this._map);
    const sig = ids.map((id) => { const s = hass.states[id]; return s ? s.state : ''; }).join('|')
      + '#' + this._page + '#' + langOf(hass) + '#' + (hass.themes && hass.themes.darkMode);
    if (sig === this._sig) return;
    this._sig = sig;
    this._render();
  }

  t(k) { const l = langOf(this._hass); return (I18N[l] && I18N[l][k]) || I18N.en[k] || k; }

  /* ---------- entity resolution ---------- */
  _deviceId() {
    const c = this._config;
    if (c.device_id) return c.device_id;
    if (!c.prefix || !this._hass.entities) return null;
    const ents = this._hass.entities;
    const direct = ents[`sensor.${c.prefix}_kilometerstand`] || ents[`sensor.${c.prefix}_odometer`];
    if (direct && direct.device_id) return direct.device_id;
    const hit = Object.values(ents).find((e) => e.platform === PLATFORM && e.device_id && e.entity_id.split('.')[1].startsWith(c.prefix + '_'));
    return hit ? hit.device_id : null;
  }

  _resolve() {
    const hass = this._hass;
    if (this._mapFor === hass.entities && this._mapCfg === this._config) return;
    this._mapFor = hass.entities;
    this._mapCfg = this._config;
    const map = {};
    const dev = this._deviceId();
    this._dev = dev;
    if (dev && hass.entities) {
      const byTk = {};
      Object.values(hass.entities).forEach((e) => {
        if (e.device_id === dev && e.platform === PLATFORM && e.translation_key) {
          const dom = e.entity_id.split('.')[0];
          const k = dom + ':' + e.translation_key;
          if (!byTk[k]) byTk[k] = e.entity_id;
        }
      });
      Object.entries(ENT).forEach(([key, [dom, tk]]) => { if (byTk[dom + ':' + tk]) map[key] = byTk[dom + ':' + tk]; });
    }
    if (!Object.keys(map).length && this._config.prefix) {
      // Fallback without entity registry: legacy German entity-id suffixes
      Object.entries(ENT).forEach(([key, [dom, , sfx]]) => {
        const id = `${dom}.${this._config.prefix}_${sfx}`;
        if (hass.states[id]) map[key] = id;
      });
    }
    this._map = map;
  }

  _brand() {
    const b = (this._config.brand || 'auto').toLowerCase();
    if (BRANDS.includes(b)) return b;
    const d = this._dev && this._hass.devices && this._hass.devices[this._dev];
    if (d) return detectBrand(d.manufacturer) || detectBrand(d.model) || detectBrand(d.name) || 'volkswagen';
    return detectBrand(this._config.prefix) || 'volkswagen';
  }

  id(key) { return this._map[key]; }
  st(key) { const id = this._map[key]; return id ? this._hass.states[id] : undefined; }
  ok(key) { const s = this.st(key); return !!s && s.state !== 'unavailable' && s.state !== 'unknown' && s.state !== ''; }
  on(key) { const s = this.st(key); return !!s && s.state === 'on'; }
  unit(key) { const s = this.st(key); return (s && s.attributes.unit_of_measurement) || ''; }
  num(key) {
    if (!this.ok(key)) return null;
    const v = parseFloat(this.st(key).state);
    return isNaN(v) ? null : v;
  }

  _enum(raw) {
    const l = langOf(this._hass);
    const k = String(raw).toLowerCase();
    return (ENUM[l] && ENUM[l][k]) || ENUM.en[k] || null;
  }

  _lang() { return (this._hass.locale && this._hass.locale.language) || undefined; }

  // same wording on tile and detail page; detail adds the exact number of days for long spans
  days(n, detail) {
    n = Math.round(n);
    if (n < 0) return this.t('overdue').replace('{n}', -n);
    if (n === 0) return this.t('today');
    if (n < 60) return n === 1 ? this.t('in_day') : this.t('in_days').replace('{n}', n);
    const s = n >= 365 ? this.t('yr').replace('{n}', (Math.round(n / 36.5) / 10).toLocaleString(this._lang()))
      : this.t('mo').replace('{n}', Math.round(n / 30.4));
    return detail ? `${s} (${this.t('n_days').replace('{n}', n)})` : s;
  }

  fmt(key) {
    if (!this.ok(key) && ENT[key] && ENT[key][0] !== 'button') return '';
    const s = this.st(key);
    if (!s) return '';
    if (ENT[key][0] === 'button') return this.t(this._armed === s.entity_id ? 'confirm' : 'run');
    const raw = s.state;
    if (ENT[key][0] === 'binary_sensor') {
      const on = raw === 'on';
      if (BIN_TXT[key]) return this.t(BIN_TXT[key][on ? 0 : 1]);
      if (!s.attributes.device_class) return this.t(on ? 'yes' : 'no');
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      const dt = new Date(raw + 'T00:00:00');
      if (!isNaN(dt)) return dt.toLocaleDateString(this._lang(), { day: '2-digit', month: '2-digit', year: 'numeric' });
    }
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(raw)) {
      const dt = new Date(raw);
      if (!isNaN(dt)) return dt.toLocaleString(this._lang(), { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    }
    if (s.attributes.unit_of_measurement === 'd' && !isNaN(parseFloat(raw))) return this.days(parseFloat(raw), true);
    if (this._hass.formatEntityState) {
      const f = this._hass.formatEntityState(s);
      if (f && f !== raw) return f;
    }
    const e = this._enum(raw);
    if (e) return e;
    if (/^[A-Za-z][A-Za-z0-9]*([_\-][A-Za-z0-9]+)+$|^[a-z]+[A-Z][A-Za-z0-9]*$|^[A-Z_]{3,}$/.test(raw)) {
      const words = raw.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[_\-]+/g, ' ').toLowerCase();
      return words.charAt(0).toUpperCase() + words.slice(1);
    }
    const u = s.attributes.unit_of_measurement;
    return u ? `${raw} ${u}` : raw;
  }

  _moreInfo(entityId) {
    const ev = new Event('hass-more-info', { bubbles: true, composed: true });
    ev.detail = { entityId };
    this.dispatchEvent(ev);
  }

  _bar(icon, pct, km, color, unit) {
    if (pct === null && km === null) return '';
    const w = Math.max(0, Math.min(100, pct || 0));
    return `
      <div class="range">
        <ha-icon icon="${icon}"></ha-icon>
        <span class="pct">${pct !== null ? Math.round(pct) + ' %' : ''}</span>
        <div class="bar">${pct !== null ? `<div class="fill" style="width:${w}%;background:${color}"></div>` : ''}</div>
        <span class="km">${km !== null ? Math.round(km).toLocaleString(this._lang()) + ' ' + esc(unit || 'km') : ''}</span>
      </div>`;
  }

  /* Line-art side view (estate, front to the left). Open doors / windows / hood / tailgate turn red. */
  _carSvg() {
    const red = 'var(--error-color, #db4437)';
    const doors = this.on('doors_open'), win = this.on('windows_open'), trunk = this.on('trunk_open'), hood = this.on('hood_open');
    const fillHi = (on) => (on ? ` stroke="${red}" fill="${red}" fill-opacity=".15"` : '');
    const lineHi = (on) => (on ? ` stroke="${red}" stroke-width="2.6"` : '');
    const wheel = (cx) => {
      let sp = '';
      for (let i = 0; i < 5; i++) {
        const a = (i * 72 - 90) * Math.PI / 180;
        [-0.15, 0.15].forEach((o) => {
          sp += `<line x1="${(cx + 6 * Math.cos(a)).toFixed(1)}" y1="${(95 + 6 * Math.sin(a)).toFixed(1)}" x2="${(cx + 16.5 * Math.cos(a + o)).toFixed(1)}" y2="${(95 + 16.5 * Math.sin(a + o)).toFixed(1)}"/>`;
        });
      }
      return `<circle cx="${cx}" cy="95" r="25"/><circle cx="${cx}" cy="95" r="18"/><circle cx="${cx}" cy="95" r="5"/><circle cx="${cx}" cy="95" r="1.3"/>${sp}`;
    };
    return `
      <svg viewBox="0 18 400 106" class="car" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
        <path d="M14 120 H386" opacity=".3"/>
        <path d="M28 100 L24 86 Q24 74 36 70 L80 63 Q120 58 152 56 L200 32 Q212 27 232 27 L328 29 Q350 30 360 36 L374 58 Q379 66 379 78 L379 98 Q378 104 371 105 L344.2 105 A28 28 0 1 0 291.8 105 L114.2 105 A28 28 0 1 0 61.8 105 L34 105 Q29 104 28 100 Z"/>
        <path d="M36 70 L80 63 Q120 58 152 56"${lineHi(hood)}/>
        <path d="M360 36 L374 58 Q379 66 379 78 L379 90"${lineHi(trunk)}/>
        <path d="M216 25.4 L330 27.3 M220 25.5 L220.4 27.1 M326 27.2 L326 28.7"/>
        <path d="M162 57 L205 35 Q210 32.5 218 32 L249 32 L249 57 Z"${fillHi(win)}/>
        <path d="M256 57 L256 32 L314 32.6 L319 57 Z"${fillHi(win)}/>
        <path d="M326 56.5 L324 33 Q342 34 351 40 L362 56 Z"${fillHi(win)}/>
        <path d="M150 58 L252 58 L252 101 L126 101 Q128 78 150 58 Z"${fillHi(doors)}/>
        <path d="M254 58 L313 58 L312.6 64.5 A31 31 0 0 0 287.5 89.6 L286 101 L254 101 Z"${fillHi(doors)}/>
        <rect x="222" y="64" width="15" height="3.5" rx="1.75"${fillHi(doors)}/>
        <rect x="282" y="64" width="15" height="3.5" rx="1.75"${fillHi(doors)}/>
        <path d="M166 57 L172 50 Q174 48 178 48 L186 48 L185 56 Z"/>
        <path d="M134 77 L284 75" opacity=".55"/>
        <path d="M28 79 Q41 74 60 70.5 L58.5 75 Q43 77.5 29 83 Z"/>
        <path d="M357 62 L377 62.5 L378.5 70 L359 69 Z"/>
        <path d="M30 95 L54 97 M352 100 L376 100" opacity=".7"/>
        ${wheel(88)}${wheel(318)}
      </svg>`;
  }

  _openChip() {
    const names = [['doors_open', 'door'], ['windows_open', 'window'], ['trunk_open', 'trunk_open'], ['hood_open', 'hood_open'], ['sunroof_open', 'sunroof_open']]
      .filter(([k]) => this.on(k)).map(([, n]) => this.t(n));
    return names.length ? `<div class="chip warn" data-page="status"><ha-icon icon="mdi:car-door"></ha-icon><span class="ct">${esc(names.join(', '))} ${this.t('open')}</span></div>` : '';
  }

  _visual() {
    const c = this._config;
    if (c.image && c.image_fit !== 'contain') {
      return `<img class="photo cover" src="${esc(c.image)}" style="object-position:${esc(c.image_position || 'center 70%')}" alt="">`;
    }
    let inner = '', bg = false;
    if (c.image) inner = `<img class="photo contain" src="${esc(c.image)}" alt="">`;
    else if (c.show_logo !== false) { inner = logoSvg(this._brand()); bg = !!inner; }
    if (!inner) inner = this._carSvg();
    return `<div class="stage${bg ? ' logo-bg' : ''}">${inner}</div>`;
  }

  _hero() {
    const c = this._config;
    const temp = this.fmt('outside_temp');
    const km = this.fmt('odometer');
    let lastTxt = '';
    if (this.ok('last_seen')) {
      const d = new Date(this.st('last_seen').state);
      if (!isNaN(d)) lastTxt = d.toLocaleString((this._hass.locale && this._hass.locale.language) || undefined, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    }
    const coverPhoto = c.image && c.image_fit !== 'contain';
    const kmTarget = this.id('odometer') || this.id('last_seen');
    return `
      <div class="hero ${coverPhoto ? 'cover' : ''}">
        ${temp ? `<div class="chip tr" data-e="${this.id('outside_temp')}"><ha-icon icon="mdi:thermometer"></ha-icon>${esc(temp)}</div>` : ''}
        <div class="tlrow">${this.on('data_stale') ? `<div class="chip warn" data-e="${this.id('data_stale')}"><ha-icon icon="mdi:alert"></ha-icon><span class="ct">${this.t('stale')}</span></div>` : ''}${this._openChip()}</div>
        ${this._visual()}
        ${km || lastTxt ? `<div class="addr" ${kmTarget ? `data-e="${kmTarget}"` : ''}>
          <ha-icon icon="mdi:counter"></ha-icon>
          <div>${km ? `<div>${esc(km)}</div>` : ''}${lastTxt ? `<div class="small">${this.t('last_reported')} ${esc(lastTxt)}</div>` : ''}</div>
        </div>` : ''}
      </div>`;
  }

  _rows(pg) {
    return pg.rows.filter(([k]) => this.id(k) && (ENT[k][0] === 'button' ? !!this.st(k) : this.ok(k)) && !this._dup(k));
  }

  // combined range that only repeats a single value (e.g. no electric share) -> hide
  _dup(k) {
    const cmp = { total_range: ['fuel_range', 'el_range'], range: ['total_range', 'fuel_range', 'el_range'] }[k];
    if (!cmp) return false;
    const v = this.num(k);
    return v !== null && cmp.some((o) => this.num(o) === v);
  }

  _pages() { return PAGES.filter((pg) => this._rows(pg).length); }

  _buttons() {
    return `<div class="grid">${this._pages().map((pg) => `
      <div class="btn" data-page="${pg.key}">
        <div class="ic"><ha-icon icon="${pg.icon}"></ha-icon></div>
        <div class="txt"><div class="t">${this.t(pg.key)}</div><div class="s">${esc(pg.sub(this)) || '&nbsp;'}</div></div>
      </div>`).join('')}</div>`;
  }

  _detail() {
    const pages = this._pages();
    let idx = pages.findIndex((p) => p.key === this._page);
    if (idx < 0) { this._page = null; return this._hero() + this._buttons(); }
    const pg = pages[idx];
    const rows = this._rows(pg).map(([k, icon]) => {
      const btn = ENT[k][0] === 'button';
      const alert = this.on(k) && /_open$/.test(k);
      return `
        <div class="row ${btn ? 'act' + (this._armed === this.id(k) ? ' armed' : '') : ''}" data-${btn ? 'press' : 'e'}="${this.id(k)}">
          <ha-icon icon="${icon}" class="${alert ? 'alert' : ''}"></ha-icon>
          <span class="lbl">${this.t(k)}</span>
          <span class="val ${alert ? 'alert' : ''}">${esc(this.fmt(k))}</span>
        </div>`;
    }).join('');
    const prev = pages[(idx + pages.length - 1) % pages.length].key;
    const next = pages[(idx + 1) % pages.length].key;
    return `
      <div class="detail">
        <div class="dhead">
          <div class="nav" data-page="${prev}"><ha-icon icon="mdi:chevron-left"></ha-icon></div>
          <div class="dt"><ha-icon icon="${pg.icon}"></ha-icon>${this.t(pg.key)}</div>
          <div class="nav" data-page="${next}"><ha-icon icon="mdi:chevron-right"></ha-icon></div>
          <div class="nav close" data-page=""><ha-icon icon="mdi:close"></ha-icon></div>
        </div>
        <div class="rows">${rows}</div>
      </div>`;
  }

  _name() {
    if (this._config.name) return this._config.name;
    const d = this._dev && this._hass.devices && this._hass.devices[this._dev];
    if (d && (d.name_by_user || d.name)) return d.name_by_user || d.name;
    return BRAND_LABEL[this._brand()] || 'Vehicle';
  }

  _render() {
    if (!this._hass || !this._config || !this.shadowRoot) return;
    this._resolve();
    const dark = !!(this._hass.themes && this._hass.themes.darkMode);
    let body;
    if (!this._config.device_id && !this._config.prefix) {
      body = `<div class="hint"><ha-icon icon="mdi:car-info"></ha-icon>${this.t('no_device')}</div>`;
    } else if (!Object.keys(this._map).length) {
      body = `<div class="hint"><ha-icon icon="mdi:car-off"></ha-icon>${this.t('not_found')}</div>`;
    } else {
      const info = [];
      if (this.ok('doors_locked')) {
        const unlocked = this.on('doors_locked'); // device_class lock: on = unlocked
        info.push(`<span class="inf" data-e="${this.id('doors_locked')}"><ha-icon icon="${unlocked ? 'mdi:lock-open-variant' : 'mdi:lock'}"></ha-icon>${this.t(unlocked ? 'unlocked' : 'locked')}</span>`);
      }
      if (this.ok('parking_brake')) info.push(`<span class="inf" data-e="${this.id('parking_brake')}"><ha-icon icon="mdi:car-brake-parking"></ha-icon>${this.t(this.on('parking_brake') ? 'engaged' : 'released')}</span>`);
      if (this.ok('plug_connected')) info.push(`<span class="inf" data-e="${this.id('plug_connected')}"><ha-icon icon="${this.on('plug_connected') ? 'mdi:power-plug' : 'mdi:power-plug-off'}"></ha-icon>${this.t(this.on('plug_connected') ? 'plugged' : 'unplugged')}</span>`);
      const charging = this.on('is_charging');
      const battColor = charging ? 'var(--info-color, #039be5)' : 'var(--success-color, #43a047)';
      body = `
        <div class="title">${esc(this._name())}</div>
        ${info.length ? `<div class="info">${info.join('')}</div>` : ''}
        ${this._bar('mdi:gas-station', this.num('fuel_level'), this.num('fuel_range'), 'var(--warning-color, #ffa600)', this.unit('fuel_range'))}
        ${this._bar(charging ? 'mdi:battery-charging' : 'mdi:battery-high', this.num('soc'), this.num('el_range'), battColor, this.unit('el_range'))}
        ${this._page ? this._detail() : this._hero() + this._buttons()}`;
    }

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          --vc-car-top: #e9edf2; --vc-car-bottom: #b9c3cf; --vc-car-line: rgba(0,0,0,.25);
          --vc-glass: rgba(60,80,100,.55);
          --vc-hero-bg: linear-gradient(180deg, rgba(0,0,0,.02), rgba(0,0,0,.07));
          --vc-btn-bg: rgba(0,0,0,.06);
          --vc-logo-opacity: .10;
        }
        ha-card.dark {
          --vc-car-top: #5a6370; --vc-car-bottom: #2e343c; --vc-car-line: rgba(255,255,255,.25);
          --vc-glass: rgba(150,180,210,.35); --vc-hero-bg: linear-gradient(180deg, rgba(255,255,255,.02), rgba(255,255,255,.06));
          --vc-btn-bg: rgba(255,255,255,.07); --vc-logo-opacity: .13;
        }
        ha-card { padding: 16px; overflow: hidden; container-type: inline-size; }
        .hint { display: flex; align-items: center; gap: 10px; color: var(--secondary-text-color); }
        .title { text-align: center; font-family: Georgia, 'Times New Roman', serif; font-size: 1.55em; margin: 0 0 8px; color: var(--primary-text-color); }
        .info { display: flex; justify-content: center; flex-wrap: wrap; gap: 4px 14px; font-size: .9em; margin-bottom: 8px; }
        .inf { display: inline-flex; align-items: center; gap: 4px; cursor: pointer; white-space: nowrap; }
        .inf ha-icon { --mdc-icon-size: 18px; }
        .range { display: flex; align-items: center; gap: 8px; font-size: .9em; margin: 4px 8px; }
        .range ha-icon { --mdc-icon-size: 18px; }
        .pct { min-width: 38px; }
        .km { min-width: 54px; text-align: right; }
        .bar { flex: 1; height: 5px; border-radius: 3px; background: var(--divider-color, rgba(0,0,0,.12)); overflow: hidden; }
        .fill { height: 100%; border-radius: 3px; transition: width .4s; }
        .hero { position: relative; height: 206px; margin: 12px -16px 10px; background: var(--vc-hero-bg); overflow: hidden; }
        .stage { position: absolute; left: 12px; right: 12px; top: 40px; bottom: 56px; display: flex; align-items: center; justify-content: center; pointer-events: none; color: var(--primary-text-color); }
        .stage.logo-bg { opacity: var(--vc-logo-opacity); }
        .logo { display: block; height: 120px; max-height: 100%; width: auto; max-width: 80%; }
        .logo.wide { height: auto; width: 60%; max-width: 300px; }
        .car { display: block; height: 120px; max-height: 100%; width: auto; max-width: 100%; opacity: .8; }
        .photo.contain { display: block; max-width: 100%; max-height: 100%; object-fit: contain; filter: drop-shadow(0 6px 6px rgba(0,0,0,.25)); }
        .photo.cover { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
        .chip, .addr { z-index: 1; }
        .hero.cover .addr { top: 10px; bottom: auto; }
        .chip { position: absolute; top: 10px; display: inline-flex; align-items: center; gap: 4px; font-size: .85em; padding: 3px 9px; border-radius: 12px; background: var(--card-background-color); box-shadow: 0 1px 3px rgba(0,0,0,.15); cursor: pointer; }
        .chip ha-icon { --mdc-icon-size: 16px; }
        .chip.tr { right: 12px; } .chip.tl { left: 12px; }
        .tlrow { position: absolute; top: 10px; left: 12px; right: 100px; display: flex; gap: 6px; z-index: 1; pointer-events: none; }
        .hero.cover .tlrow { top: auto; bottom: 10px; left: auto; right: 12px; justify-content: flex-end; max-width: 50%; }
        .tlrow .chip { position: static; pointer-events: auto; min-width: 0; flex: 0 1 auto; }
        .ct { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; min-width: 0; }
        .chip.warn { color: var(--error-color, #db4437); }
        .addr { position: absolute; left: 12px; bottom: 10px; display: flex; align-items: center; gap: 6px; font-size: .85em; font-weight: 500; cursor: pointer; background: var(--card-background-color); padding: 3px 10px 3px 8px; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,.15); max-width: calc(100% - 24px); box-sizing: border-box; }
        .addr ha-icon { --mdc-icon-size: 20px; }
        .small { font-size: .8em; font-weight: 600; letter-spacing: .03em; opacity: .75; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
        .btn { display: flex; align-items: center; gap: 10px; padding: 8px 10px; border-radius: 12px; background: var(--vc-btn-bg); cursor: pointer; transition: background .2s; min-width: 0; }
        .btn:hover { background: rgba(127,127,127,.18); }
        .ic { width: 36px; height: 36px; flex: none; border-radius: 50%; background: var(--card-background-color); display: flex; align-items: center; justify-content: center; }
        .ic ha-icon { --mdc-icon-size: 20px; }
        .txt { min-width: 0; }
        .t { font-weight: 500; font-size: .95em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .s { font-size: .8em; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .detail { margin-top: 12px; }
        .dhead { display: flex; align-items: center; gap: 4px; margin-bottom: 6px; }
        .dt { flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px; font-weight: 500; font-size: 1.05em; }
        .nav { width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; background: var(--vc-btn-bg); }
        .nav.close { margin-left: 4px; }
        .rows { display: flex; flex-direction: column; }
        .row { display: flex; align-items: center; gap: 12px; padding: 9px 6px; border-bottom: 1px solid var(--divider-color, rgba(0,0,0,.08)); cursor: pointer; }
        .row:last-child { border-bottom: none; }
        .row ha-icon { --mdc-icon-size: 20px; color: var(--state-icon-color, var(--secondary-text-color)); }
        .lbl { flex: 1 0 auto; white-space: nowrap; }
        .val { color: var(--secondary-text-color); text-align: right; min-width: 0; overflow-wrap: anywhere; }
        .alert { color: var(--error-color, #db4437) !important; }
        .row.act .val { color: var(--primary-color); font-weight: 500; }
        .row.act.armed .val { color: var(--warning-color, #ffa600); }
        @container (max-width: 380px) {
          .title { font-size: 1.3em; }
          .info { gap: 4px 12px; font-size: .85em; }
          .btn { padding: 7px 8px; gap: 8px; }
          .ic { width: 30px; height: 30px; }
          .ic ha-icon { --mdc-icon-size: 18px; }
          .t { font-size: .88em; }
          .s { font-size: .75em; }
          .addr { font-size: .78em; }
        }
        @container (max-width: 340px) {
          .btn { padding: 6px; gap: 6px; }
          .ic { width: 26px; height: 26px; }
          .ic ha-icon { --mdc-icon-size: 16px; }
          .t { font-size: .82em; }
          .s { white-space: normal; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; line-height: 1.2; }
        }
        @container (max-width: 260px) { .ic { display: none; } }
        @container (max-width: 250px) { .grid { grid-template-columns: 1fr; } }
      </style>
      <ha-card class="${dark ? 'dark' : ''}">${body}</ha-card>`;

    this.shadowRoot.querySelectorAll('[data-e]').forEach((el) =>
      el.addEventListener('click', (e) => { e.stopPropagation(); this._moreInfo(el.dataset.e); }));
    this.shadowRoot.querySelectorAll('[data-page]').forEach((el) =>
      el.addEventListener('click', () => { this._page = el.dataset.page || null; this._sig = ''; this._render(); }));
    this.shadowRoot.querySelectorAll('[data-press]').forEach((el) =>
      el.addEventListener('click', () => {
        const id = el.dataset.press;
        clearTimeout(this._armT);
        if (this._armed === id) {
          this._armed = null;
          this._hass.callService('button', 'press', { entity_id: id });
        } else {
          this._armed = id;
          this._armT = setTimeout(() => { this._armed = null; this._sig = ''; this._render(); }, 4000);
        }
        this._sig = '';
        this._render();
      }));
  }
}

VagConnectVehicleCard.getConfigElement = () => document.createElement('vag-connect-vehicle-card-editor');
VagConnectVehicleCard.getStubConfig = (hass) => {
  const dev = findVehicleDevices(hass)[0];
  return dev ? { device_id: dev } : {};
};

class VagConnectVehicleCardEditor extends HTMLElement {
  setConfig(config) { this._config = { ...config }; this._render(); }
  set hass(hass) { this._hass = hass; this._render(); }

  _t(k) { const l = langOf(this._hass); return (I18N[l] && I18N[l][k]) || I18N.en[k] || k; }

  _schema() {
    const s = [
      { name: 'device_id', selector: { device: { integration: PLATFORM } } },
      { name: 'name', selector: { text: {} } },
      { name: 'brand', selector: { select: { mode: 'dropdown', options: [
        { value: 'auto', label: this._t('auto') }, ...BRANDS.map((b) => ({ value: b, label: BRAND_LABEL[b] })),
      ] } } },
      { name: 'show_logo', selector: { boolean: {} } },
      { name: 'image', selector: { text: {} } },
    ];
    if (this._config.image) {
      s.push({ name: 'image_fit', selector: { select: { mode: 'dropdown', options: [
        { value: 'cover', label: this._t('cover') }, { value: 'contain', label: this._t('contain') },
      ] } } });
      s.push({ name: 'image_position', selector: { text: {} } });
    }
    if (this._config.prefix) s.push({ name: 'prefix', selector: { text: {} } });
    return s;
  }

  _render() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement('ha-form');
      this._form.computeLabel = (s) => this._t('e_' + s.name);
      this._form.computeHelper = (s) => { const k = 'h_' + s.name; const v = this._t(k); return v === k ? '' : v; };
      this._form.addEventListener('value-changed', (ev) => {
        const config = { ...ev.detail.value };
        Object.keys(config).forEach((k) => { if (config[k] === '' || config[k] === undefined || config[k] === null) delete config[k]; });
        if (config.brand === 'auto') delete config.brand;
        if (config.show_logo === true) delete config.show_logo;
        if (!config.image) { delete config.image_fit; delete config.image_position; }
        this._config = config;
        this.dispatchEvent(new CustomEvent('config-changed', { detail: { config }, bubbles: true, composed: true }));
        this._render();
      });
      this.appendChild(this._form);
    }
    this._form.hass = this._hass;
    this._form.schema = this._schema();
    this._form.data = { brand: 'auto', show_logo: true, image_fit: 'cover', ...this._config };
  }
}

if (!customElements.get('vag-connect-vehicle-card-editor')) customElements.define('vag-connect-vehicle-card-editor', VagConnectVehicleCardEditor);
if (!customElements.get('vag-connect-vehicle-card')) {
  customElements.define('vag-connect-vehicle-card', VagConnectVehicleCard);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: 'vag-connect-vehicle-card',
    name: 'VAG Connect Vehicle Card',
    description: 'Vehicle card for VW Group Connect (vag_connect): fuel/battery, range, lock and charging status, service – with brand logo.',
    preview: true,
  });
  console.info(`%c VAG-CONNECT-VEHICLE-CARD %c v${VERSION} `, 'color:#fff;background:#001e50;font-weight:700', 'color:#001e50;background:#e6e9ee');
}
})();
