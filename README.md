# VAG Connect Vehicle Card

A clean, compact Lovelace card for vehicles from the Home Assistant integration
**VW Group Connect (`vag_connect`)** – Volkswagen, Škoda, Audi, SEAT and CUPRA.
Inspired by the look of the well-known *vehicle-info-card*, but built for VAG cars.

<p align="center">
  <img src="docs/screenshot-light.png" width="32%" alt="Light theme with Volkswagen logo">
  <img src="docs/screenshot-dark.png" width="32%" alt="Dark theme">
  <img src="docs/screenshot-line-art.png" width="32%" alt="Line-art car (show_logo: false)">
</p>
<p align="center"><sub>Light theme · dark theme · line-art car with <code>show_logo: false</code></sub></p>

## Features

- **One card, the whole car:** name, lock / parking brake / plug status, fuel and battery bars
  with range, outside temperature, odometer and "last reported" time.
- **Subtle brand logo** in greyscale as the background – Volkswagen, Škoda, Audi, SEAT and CUPRA,
  detected from the device. Adapts to light and dark themes and never collides with the chips.
- **Line-art car** (`show_logo: false`): a clean side view of an estate; open doors, windows,
  tailgate and hood are highlighted in red. Or use your own photo.
- **Four detail pages:** Trip data, Vehicle status, Charging, Service – each with
  more-info on every row and arrows to page through.
- **Works for every drivetrain:** plug-in hybrid, pure electric or combustion. Anything your
  car does not report (no battery, no fuel tank, no parking brake, no temperature …) is
  simply hidden – no "unknown" rows.
- **Language independent:** entities are found by device and `translation_key`, not by
  entity IDs, so the card works no matter which language your Home Assistant uses.
  Card texts in English and German.
- **Readable values:** raw API states such as `chargingHvBattery` are shown as "Charging",
  dates are formatted in your locale.
- **Visual editor** with vehicle picker – no YAML needed.
- Refresh button with confirmation (avoids waking the car by accident).

## Requirements

- A current Home Assistant version
- The custom integration **VW Group Connect** (`vag_connect`) with at least one vehicle

## Installation

### HACS (recommended)

1. HACS → ⋮ → *Custom repositories* → add this repository, type **Dashboard**.
2. Search for **VAG Connect Vehicle Card** and install it.
3. Reload the browser (Ctrl + Shift + R).

### Manual

1. Download `vag-connect-vehicle-card.js` and copy it to `config/www/`.
2. Settings → Dashboards → ⋮ → *Resources* → add `/local/vag-connect-vehicle-card.js`
   as **JavaScript module**.
3. Reload the browser.

## Usage

Edit a dashboard → *Add card* → search for **VAG Connect**. Pick your vehicle, done.

Minimal YAML:

```yaml
type: custom:vag-connect-vehicle-card
device_id: 0123456789abcdef0123456789abcdef
```

Full example:

```yaml
type: custom:vag-connect-vehicle-card
device_id: 0123456789abcdef0123456789abcdef
name: My Passat
brand: volkswagen
show_logo: true
```

With your own photo:

```yaml
type: custom:vag-connect-vehicle-card
device_id: 0123456789abcdef0123456789abcdef
image: /local/my-car.jpg
image_fit: cover
image_position: 50% 65%
```

## Options

| Option           | Type    | Default       | Description |
|------------------|---------|---------------|-------------|
| `device_id`      | string  | –             | The `vag_connect` vehicle device (recommended; chosen in the editor). |
| `name`           | string  | device name   | Title of the card. |
| `brand`          | string  | `auto`        | `auto`, `volkswagen`, `skoda`, `audi`, `seat`, `cupra`. `auto` detects the brand from the device. |
| `show_logo`      | boolean | `true`        | `true`: brand logo in the background. `false`: line-art side view of a car with open doors, windows, tailgate and hood marked in red. |
| `image`          | string  | –             | URL of a photo, replaces logo / drawn car. |
| `image_fit`      | string  | `cover`       | `cover` (photo fills the area) or `contain` (cut-out PNG). |
| `image_position` | string  | `center 70%`  | Visible part of the photo with `cover`, e.g. `50% 65%`. |
| `prefix`         | string  | –             | Legacy: part of the entity IDs (`sensor.<prefix>_…`). Only for old configurations, use `device_id` instead. |

## Entities used

The card reads these entities of the selected device (matched by `translation_key`).
All are optional.

| Area            | translation_key |
|-----------------|-----------------|
| Odometer / range| `odometer_km`, `total_range_km`, `range_km`, `combustion_range_km`, `electric_range_km` |
| Levels          | `fuel_level`, `battery_soc`, `oil_level_pct`, `voltage_12v` |
| Status          | `doors_locked`, `closures_secured`, `doors_open`, `windows_open`, `trunk_open`, `trunk_locked`, `hood_open`, `sunroof_open`, `parking_brake_engaged`, `vehicle_state`, `outside_temp`, `climatisation_active`, `last_seen_at`, `data_stale` |
| Charging        | `charging_state`, `plug_state`, `plug_connected`, `is_charging`, `charging_power_kw`, `charging_rate_kmh`, `remaining_charge_time_min` |
| Service         | `service_due_in_days`, `service_km`, `service_due_at`, `oil_service_due_in_days`, `oil_service_km` |
| Trip            | `cyclic_trip_distance_km` |
| Action          | `refresh_button` (button) |

## Troubleshooting

- **Card not found / "Custom element doesn't exist"**: check the resource and reload the
  browser with Ctrl + Shift + R.
- **"Please select a vehicle"**: no `device_id` set – open the editor and pick the car.
- **A value is missing**: the integration does not provide it for your car (or it is
  currently unavailable); the card hides such rows on purpose.

## Disclaimer

This is a community project and not affiliated with, endorsed or sponsored by
Volkswagen AG or any of its brands. All brand names and logos are trademarks of their
respective owners and are used only to identify the vehicle brand.

Logo sources (embedded as monochrome path data only, proportions unchanged):

- Volkswagen, Škoda, SEAT, Audi: [Simple Icons](https://simpleicons.org) (CC0 1.0), files
  `icons/volkswagen.svg`, `icons/skoda.svg`, `icons/seat.svg`, `icons/audi.svg` of the npm package
  `simple-icons` (retrieved 2026-12-07). The CC0 licence covers the SVG data, not the trademarks.
- CUPRA: emblem from the official logo file on cupra.com
  (`/etc.clientlibs/cupra-website/components/clientlibs/resources/cupra-diagonal/icons/logo-cupra.svg`,
  retrieved 2026-12-07), wordmark omitted.

## License

MIT

---

## Short Description (English)

**VAG Connect Vehicle Card** is a clean, compact Lovelace card for the
*VW Group Connect* integration (VW, Škoda, Audi, SEAT and CUPRA). It shows locking,
parking brake and charging cable status, fuel and battery levels with range,
outside temperature, odometer and the time of the latest report – displayed in front
of a subtle greyscale brand logo. Four detail pages (trip data, vehicle status,
charging and service) open with a click. The card resolves entities independently of
their language, hides anything unavailable for combustion, plug-in hybrid or electric
vehicles, and can be configured completely in the visual editor.

## Kurzbeschreibung (Deutsch)

**VAG Connect Vehicle Card** – eine schlanke Fahrzeugkarte für die Integration
*VW Group Connect* (VW, Škoda, Audi, SEAT, CUPRA). Sie zeigt Verriegelung, Feststellbremse,
Ladekabel, Tank- und Akkustand mit Reichweite, Außentemperatur, Kilometerstand und den
Zeitpunkt der letzten Meldung – vor einem dezenten Markenlogo in Graustufen. Vier
Detailseiten (Fahrdaten, Fahrzeugstatus, Laden, Service) öffnen sich per Klick. Die Karte
erkennt die Entities sprachunabhängig, blendet aus, was das Auto nicht liefert (Verbrenner,
Plug-in-Hybrid oder Elektroauto), und lässt sich komplett im visuellen Editor einrichten.
