
import { createRoot } from 'react-dom/client';

const mountedApp = createRoot(
  document.getElementById('root')
);

mountedApp.render(
  <div>
    <h1>whatCountry?</h1>
    <p>Welcome to our geography guessing game!</p>
  </div>
);
