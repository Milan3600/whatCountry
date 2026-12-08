
# What Country?

What Country? is a geography guessing game where players try to identify a mystery country using progressively revealed clues.

Players have up to five guesses. Each incorrect guess reveals another clue, making the mystery country easier to identify. The goal is to combine entertainment, geographical knowledge and friendly competition.

## Technologies

- React
- Vite
- Redux Toolkit
- React Router
- JavaScript
- Firebase Hosting
- countries.dev API
- Borderly API (country silhouette data)

## Current Implementation

The project is currently under development. The following functionality has been implemented:

- React application structure and navigation.
- Home screen with Play Daily, Play Unlimited, Leaderboard and Profile navigation options.
- Country data retrieved from the countries.dev API.
- Country data normalization and Redux state management.
- Random mystery country selection for Unlimited mode.
- Progressive clue generation using country information.
- Five guesses per game.
- Additional clues revealed after incorrect guesses.
- Navigation between previously revealed clues.
- Win and loss states.
- Score calculation based on the number of incorrect guesses and elapsed time.
- Firebase Hosting deployment.

**Note:** Daily mode, authentication, user profiles, persistent statistics and the leaderboard are not yet fully implemented. The Daily option currently exists on the home screen and has a navigation route, but the playable Daily game mode is still planned.

## Planned Features and Improvements

- Implement Daily mode, where all players receive the same mystery country each day.
- Restrict the playable country pool to a clearly defined UN-based list, rather than using all approximately 250 entries returned by the country API.
- Integrate country silhouettes into gameplay.
- Improve the visual design, graphics and overall user experience.
- Improve layout and alignment, particularly centering the game interface.
- Refine the interface based on user feedback and usability testing.
- Implement Firebase Authentication.
- Add user profiles and personal statistics.
- Save completed games, scores and game history.
- Implement a global leaderboard.
- Improve responsiveness and conduct further testing.

## Project Structure

The application follows the Model-View-Presenter (MVP) architecture, with Redux Toolkit managing application state.

- `src/app/` – Application setup and routing.
- `src/home/` – Home screen View and Presenter.
- `src/country/` – Country data service, country model and silhouette service.
- `src/game/` – Game logic, clue generation, game View and Presenter.
- `src/index.jsx` – Application entry point.
- `firebase.json` – Firebase Hosting configuration.
- `.firebaserc` – Firebase project association.

## Running the Project Locally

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

## Deployed Application

https://what-country-c3c35.web.app
