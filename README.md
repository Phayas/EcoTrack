# EcoTrack 🌱

**Small actions, measurable impact.** EcoTrack is a modern, privacy-friendly environmental impact tracker for recording everyday transport, electricity, water and waste activities.

> EcoTrack is an educational tracking tool. Its carbon calculations use illustrative default factors and must not be treated as audited, official or location-specific emissions reporting.

## Features

- **Personal impact dashboard** with estimated CO₂e, water, waste diversion and activity totals.
- **Activity journal** for transport, electricity, water use, recycling, composting and landfill waste.
- **Carbon estimates** for transport and electricity, with a visible methodology note.
- **Six-month emissions chart** and a simple source breakdown.
- **Search and category filters** for the activity log.
- **CSV export** for your own analysis and record keeping.
- **Local-first storage** using the browser's `localStorage`; no account or server is required.
- **Responsive interface** for desktop, tablet and mobile.
- **Demo activities** on the first launch so the dashboard is not empty. Clear them at any time.

## Screenshots

Add screenshots of the running application here before publishing, for example:

```md
![EcoTrack dashboard](docs/dashboard.png)
![EcoTrack activity form](docs/activity-form.png)
```

## Getting started

### Requirements

- Node.js 20.19+ or 22.12+ recommended.
- npm (included with Node.js).

Check your versions:

```bash
node --version
npm --version
```

### Install and run locally

1. Clone the repository:

   ```bash
   git clone https://github.com/YOUR_USERNAME/ecotrack.git
   cd ecotrack
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open the local URL printed by Vite (normally <http://localhost:5173>).

### Create a production build

```bash
npm run build
```

The optimized production files are written to `dist/`.

To preview the production build locally:

```bash
npm run preview
```

## How to use EcoTrack

1. Open **Overview** to see the sample dashboard.
2. Select **Log activity**.
3. Choose Transport, Energy, Water or Waste.
4. Enter the date, amount and relevant type (for example, car, bus, recycled or composted).
5. Save the activity. Your dashboard and insights update automatically.
6. Open **Activity log** to search, filter or remove entries.
7. Select **Export CSV** to download the currently filtered entries.
8. Select **Clear sample data** on the overview to remove the initial examples and start with an empty journal.

## Calculation methodology

All factors are deliberately centralised in `src/lib/impact.js` so they can be reviewed and changed in one place.

### Default carbon factors

| Activity | Illustrative factor | Calculation |
| --- | ---: | --- |
| Car travel | 0.192 kg CO₂e / km | Distance × factor |
| Bus travel | 0.105 kg CO₂e / km | Distance × factor |
| Train travel | 0.041 kg CO₂e / km | Distance × factor |
| Flight | 0.255 kg CO₂e / km | Distance × factor |
| Bicycle / walking | 0 kg CO₂e / km | No direct travel emissions counted |
| Electricity | 0.42 kg CO₂e / kWh | Electricity × factor |

These are example values for demonstrating the application, not universal or verified factors. Real emissions depend on geography, electricity mix, vehicle type, occupancy, travel distance, flight methodology and other assumptions. Before using EcoTrack for a real organisation, research appropriate factors for the relevant location and reporting standard, document their sources and update `EMISSION_FACTORS` in `src/lib/impact.js`.

### Water and waste

- Water is reported as litres entered by the user. It is not converted to CO₂e.
- Waste is reported in kilograms. Recycled and composted entries count toward **waste diverted**; landfill entries do not.
- EcoTrack does not currently estimate avoided emissions from recycling or composting.

The dashboard uses **estimated footprint** to describe the sum of the configured transport and electricity estimates. It is not a complete lifecycle assessment or a full personal carbon footprint.

## Data and privacy

- Activity entries are stored in the current browser profile using `localStorage`.
- No EcoTrack account, backend, analytics service or cloud sync is included.
- Clearing browser site data may delete your entries. Use CSV export to keep a separate copy.
- Entries stay in that browser on that device; they do not automatically follow you to another browser or device.

## Project structure

```text
ecotrack/
├── index.html
├── package.json
├── vite.config.js
├── README.md
├── LICENSE
├── .gitignore
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── styles.css
    ├── components/
    │   └── ActivityModal.jsx
    └── lib/
        ├── impact.js
        └── storage.js
```

## Tech stack

- [React](https://react.dev/) — component-based UI
- [Vite](https://vite.dev/) — development server and production bundler
- [Lucide](https://lucide.dev/) — interface icons
- Browser `localStorage` — local persistence

## Contributing

Contributions are welcome. A good place to start:

1. Open an issue describing the bug or feature.
2. Fork the repository and create a focused branch.
3. Make your change and test it with `npm run build`.
4. Open a pull request with a clear description and screenshots for UI changes.

Please keep calculation changes transparent: include sources, units and assumptions whenever adding or changing environmental factors.

## Roadmap ideas

- Editable, location-specific emissions factors with source attribution.
- Optional data import and export in JSON format.
- Multiple profiles and household tracking.
- PWA support for installable offline use.
- More detailed waste material categories and reporting.
- Unit and accessibility improvements based on community feedback.

## License

EcoTrack is released under the [MIT License](LICENSE).
