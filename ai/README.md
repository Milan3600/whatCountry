# AI Use Documentation

## AI Tooling

We used **ChatGPT by OpenAI** as our AI tool during the development of What Country?.

We did not use separate support files or configuration files to configure the AI. Instead, we provided project-specific context and instructions through our conversations. This included the DH2642 grading criteria, the required MVP architecture, the course naming conventions, and relevant course material from Canvas, particularly material explaining how Presenters, Views, and Models should be structured.

## How We Used AI

We used ChatGPT as a learning and development assistant throughout the project.

The main tasks for which we used AI were:

- **Understanding Redux:** Since we had not worked with Redux before, we used ChatGPT to understand its concepts and how Redux Toolkit could be used in our application.
- **Application planning and architecture:** We used AI to help plan the overall application structure, identify the responsibilities of different modules, and assess whether our implementation followed the required MVP architecture.
- **Firebase integration:** We used AI to understand how Firebase Authentication and Firestore could be applied to our project. This included planning how to store user profiles, usernames, game statistics, and Daily game progress.
- **Country API integration:** We used AI to discuss how to retrieve and organise country data and integrate it into the game.
- **Debugging:** We used AI to investigate errors and warnings encountered during development, including errors from `npm run build` and `npm run dev`, as well as errors displayed in the browser console.
- **Code review and improvements:** We used AI to identify potential architectural weaknesses, improve error handling, and refine parts of the application's implementation and user experience.

Not all development work was done with AI assistance. We independently implemented parts of the application, including some View and Service files, and made our own implementation decisions throughout the project.

## How We Verified AI Output

We did not treat AI-generated suggestions as automatically correct.

We verified the suggestions in several ways:

- Compared proposed implementations with the DH2642 grading criteria and the architectural requirements presented in the course.
- Used the course material available on Canvas to check whether the suggested separation of Models, Views, and Presenters followed the intended MVP architecture.
- Examined the proposed code ourselves to understand what it did and whether it was appropriate for our application.
- Ran the application and used `npm run build` to identify compilation and integration problems.
- Checked the browser console for errors and warnings, including cases where functionality appeared to work but errors were still occurring in the background. We used AI to help understand and investigate these messages.
- Used browser developer tools to simulate API failures by blocking requests to the country API (countries.dev) and Firebase. This allowed us to test how the application handled unavailable services and identify problems such as loading states that could prevent users from navigating away from a page.
- Used network throttling in the browser developer tools to simulate slow API responses and examine how the application behaved while waiting for data.
- Tested implemented functionality manually, including authentication, game modes, profile statistics, leaderboard functionality, and error handling.
- Revisited suggestions when they did not follow the course's architectural requirements or did not work as expected.

## What We Learned About Working with AI

One important lesson was that using AI does not remove the need to understand the code ourselves.

AI can be helpful for explaining unfamiliar technologies, suggesting implementations, and identifying potential problems. However, it can also lose context between conversations, make assumptions about the application, or suggest solutions that do not follow the specific requirements of a project.

For example, we noticed that AI sometimes suggested architectural approaches that might be common in other React applications but did not fully respect the MVP architecture required in this course. We therefore had to repeatedly refer back to the course material and make sure that the architecture, rather than general industry conventions, guided our implementation.

We also learned that AI suggestions need to be tested in the actual application. Code that looks correct in isolation can still cause integration problems or fail to meet the application's requirements. Checking the browser console and deliberately simulating API failures and slow connections helped us discover issues that were not always apparent during normal use.

Overall, AI was most useful as a supporting tool for learning, planning, debugging, and reviewing our work. We still needed to understand the implementation, evaluate the suggestions critically, and take responsibility for the final code.