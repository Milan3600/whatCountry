
# What Country?

What Country? is a geography guessing game where players try to identify a mystery country using progressively revealed clues.

Players have up to five guesses. Each incorrect guess reveals another clue, making the mystery country easier to identify. The score is based on the number of incorrect guesses and the time taken to find the correct answer.

The goal is to combine entertainment, geographical knowledge and friendly competition.

## Technologies

- React
- Vite
- JavaScript
- Redux Toolkit
- React Redux
- React Router
- Firebase Hosting
- countries.dev API
- Borderly (country silhouette service, not yet integrated into gameplay)

## Current Implementation

The project currently has a working Unlimited game mode and the following functionality:

- React application structure using the Model-View-Presenter (MVP) architecture.
- Home screen with navigation options for Daily, Unlimited, Leaderboard and Profile.
- Country data retrieved from the countries.dev API.
- Country data validation and normalization into an internal data structure.
- Redux Toolkit for managing country and game state.
- Random selection of a mystery country for Unlimited mode.
- Automatic generation of geographical clues using country information.
- Clues grouped into difficult, medium and easy difficulty levels.
- Five guesses per game.
- A new clue is revealed after each incorrect guess.
- Navigation between previously revealed clues.
- Duplicate guesses are ignored, and guesses are normalized to handle differences in capitalization and accents.
- Win and loss states with the mystery country's name revealed.
- Score calculation based on incorrect guesses and elapsed time.
- Loading and error messages when country data or a game is being prepared.
- Firebase Hosting deployment.

The deployed application currently supports Unlimited mode. The Daily option, Profile and Leaderboard navigation options are present, but their full functionality has not yet been implemented.

## User Feedback and Design Considerations

During informal user feedback, some players found that the country selection could include too many obscure island nations and territories. This made some rounds feel less familiar and less enjoyable.

In response, we plan to restrict the playable country pool to a clearly defined list based on United Nations country classifications. The exact selection criteria will be decided during further development, including whether to include the UN observer states in addition to the 193 UN member states.

Some players also found certain geographical clues, particularly coordinates, difficult to interpret without additional geographical knowledge. We therefore plan to review the clue progression and explore ways of making difficult clues more accessible without removing the challenge.

## Planned Features and Improvements

- **Daily mode:** Implement a mode where all players receive the same mystery country each day.
- **Country selection:** Restrict the playable country pool to a clearly defined UN-based list, rather than using all approximately 250 geographical entries returned by the country API.
- **Clue improvements:** Review clue difficulty and progression based on user feedback, and explore additional hints to make challenging clues more accessible.
- **Country silhouettes:** Integrate country silhouette images into gameplay using the explored Borderly service.
- **Visual design:** Improve the visual identity, graphics, colors, typography, spacing and overall user experience.
- **Layout:** Improve the game layout, particularly centering the game content and making the clues, guesses and results easier to distinguish.
- **Usability testing:** Collect further user feedback and refine the interface based on usability testing.
- **Authentication:** Implement Firebase Authentication.
- **User profiles:** Add user profiles and personal statistics.
- **Persistence:** Save completed games, scores and game history.
- **Leaderboard:** Implement a global leaderboard.
- **Responsiveness:** Improve and test the layout across different screen sizes and devices.

## Project Structure

The application follows the Model-View-Presenter (MVP) architecture. Redux Toolkit is used to manage shared application state.

### Application entry point

- `src/index.jsx` – Entry point of the React application. Creates the React root, initializes the Redux store and renders the application inside the Redux Provider.
- `index.html` – HTML document containing the root element where the React application is mounted.

### Application (`src/app/`)

- `src/app/appPresenter.jsx` – Configures application routing using React Router and connects routes to the corresponding Presenters and Views.
- `src/app/applicationStateModel.js` – Configures the Redux store, combines the country and game reducers, and initializes country data loading.
- `src/app/navigationView.jsx` – Placeholder View currently used for the Profile and Leaderboard pages.

### Country (`src/country/`)

- `src/country/countryDataService.js` – Communicates with the countries.dev API. Retrieves the country list and individual country information.
- `src/country/countryModel.js` – Defines the country data structure, normalizes API responses, loads country data and manages country-related Redux state.
- `src/country/silhouetteService.js` – Generates URLs for country silhouette SVG files from Borderly. The service has not yet been integrated into the gameplay.

### Game (`src/game/`)

- `src/game/clueGenerator.js` – Generates geographical clues from country information and organizes them into difficulty levels.
- `src/game/gameModel.js` – Implements the main game logic, including random country selection, guess validation, clue progression, game status and score calculation.
- `src/game/gamePresenter.jsx` – Connects the game logic and Redux state to the game View. Handles user input and game interactions.
- `src/game/gameView.jsx` – Displays the game interface, clues, guess input, previous guesses, loading and error messages, and win/loss results.

### Home (`src/home/`)

- `src/home/homePresenter.jsx` – Handles navigation from the home screen using React Router.
- `src/home/homeView.jsx` – Displays the home screen, introductory text and navigation buttons for the different game and application sections.
- `src/home/home.css` – Contains styling for the home screen, including layout, colors, buttons and responsive media queries.

### Root configuration files

- `package.json` – Defines project dependencies and npm scripts for development, building and previewing the application.
- `vite.config.js` – Configures Vite, including the React plugin, development server port and build settings.
- `firebase.json` – Configures Firebase Hosting, including the deployment directory and routing rewrites for the React application.
- `.firebaserc` – Associates the project with its Firebase project.
- `.gitignore` – Specifies files and directories that should be excluded from Git version control.
- `README.md` – Project documentation.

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
