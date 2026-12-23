
# What Country?

What Country? is a geography guessing game where players identify a mystery country using progressively revealed geographical clues. Players have up to five guesses, and the score is based on incorrect guesses, elapsed time and hints used.

The application combines geography, entertainment and friendly competition through Unlimited and Daily game modes, user profiles and leaderboards.

## Website
- **Deployed application:** https://what-country-c3c35.web.app

## Technologies

- React, JavaScript and Vite
- Redux Toolkit and React Redux
- React Router
- Firebase Authentication and Cloud Firestore
- Firebase Hosting
- [countries.dev API](https://countries.dev/)
- [Borderly](https://borderly.dev/) – country silhouette images

## Features

- **Unlimited mode:** Play with randomly selected mystery countries.
- **Daily mode:** All players receive the same mystery country each day. Progress is saved for authenticated users.
- Progressive geographical clues, country silhouettes and neighbouring-country hints.
- Country autocomplete, guess validation, alternative country names and typo suggestions.
- Up to five guesses per game, with scoring based on incorrect guesses, time and hints.
- Win and loss states with score breakdowns.
- Firebase Authentication with registration, login, logout and password reset.
- User profiles with usernames and separate Unlimited and Daily statistics.
- Daily and all-time leaderboards, including access to previous Daily results.
- Loading, error and notification states, responsive layouts and confetti animations.

## Architecture

The application follows the **Model-View-Presenter (MVP)** architecture.

- **Models:** Manage application data, game logic and application state.
- **Views:** Render the user interface and handle user interactions.
- **Presenters:** Connect Models and Views and coordinate application events.
- **Services:** Handle communication with external APIs.
- **Persistence:** Handle Firebase operations and synchronization between application state and stored data.

Redux Toolkit is used to manage shared application state as an implementation choice within the MVP architecture.

## Third-party user-visible components

The application uses the following user-visible components written by others:

| Component | Purpose | Location |
|---|---|---|
| [MUI X Data Grid](https://mui.com/x/react-data-grid/) | Displays daily and all-time leaderboard tables. | `src/leaderboard/allTimeLeaderboardView.jsx` and `src/leaderboard/dailyLeaderboardView.jsx` |
| [React Confetti](https://www.npmjs.com/package/react-confetti) | Displays confetti when a player wins a game. | `src/game/confettiView.jsx` |

## External APIs

### countries.dev
https://countries.dev/

Provides country information such as names, codes, capitals, regions, population, currencies, languages and bordering countries.

**Implementation:** `src/country/countryDataService.js`

### Borderly
https://borderly.dev/

Provides SVG country silhouette images based on country codes.

**Implementation:** `src/country/silhouetteService.js`

## Project structure

The source code is organized by feature and architectural responsibility.

- `src/app/` – Root application and routing.
- `src/auth/` – Authentication Models, Views, Presenters and Persistence.
- `src/country/` – Country data, API Services and country selection.
- `src/game/` – Game logic, clue generation, gameplay Views and Persistence.
- `src/home/` – Home screen, navigation and notifications.
- `src/leaderboard/` – Daily and all-time leaderboards, calendar and related functionality.
- `src/profile/` – User profiles and statistics.
- `src/store/` – Redux application state and Persistence middleware.
- `src/index.jsx` – React entry point and application initialization.

## Running locally

Make sure Node.js and npm are installed.

Clone the repository:

```bash
git clone https://github.com/Milan3600/whatCountry.git
cd whatCountry
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build the production version:

```bash
npm run build
```

Preview the production build:

```bash
npm run serve
```

## Build configuration and deployment

The Vite build is configured with `minify: false` to keep the deployed JavaScript non-minified, and `sourcemap: true` to generate source maps. These settings are defined in `vite.config.js`.

The application is deployed using Firebase Hosting. To deploy a new version:

```bash
npm run build
firebase deploy --only hosting
```

## Data persistence and security

Firebase Authentication identifies individual users. Cloud Firestore stores user profiles, usernames, game statistics, Daily game progress and leaderboard results.

Private user data is associated with authenticated user IDs and protected by Firestore security rules. Public leaderboard usernames and scores can be viewed by other players, while private account information remains protected.

## User consultation and improvements

The application was refined through prototype and formative user consultations, each lasting over 30 minutes.

User feedback contributed to improvements such as:

- Autocomplete, typo suggestions and stricter guess validation.
- Restricting eligible countries to UN member countries.
- Progressive silhouette and neighbouring-country hints.
- Improved clue generation and removal of unhelpful coordinate clues.
- Score breakdowns and clearer game-result feedback.
- Persistent Daily progress and a countdown to the next challenge.
- Improved loading, error and notification states.
- Access to previous Daily challenges and leaderboard results.
