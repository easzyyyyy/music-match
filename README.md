# Music Match 🎵

An Expo-based React Native app for music matching and collaboration.

## 🚀 Get started

1.  **Install dependencies**

    ```bash
    npm install
    ```

    *Note: This automatically initializes Husky git hooks.*

2.  **Start the app**

    ```bash
    npx expo start
    ```

In the output, you'll find options to open the app in a:

  - [Development build](https://docs.expo.dev/develop/development-builds/introduction/)
  - [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
  - [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
  - [Expo Go](https://expo.dev/go)

## 🛠️ Code Quality & Git Hooks

This project maintains high code quality using a combination of **ESLint**, **Prettier**, **Husky**, and **Lint-Staged**.

### The Pre-Commit Workflow

We use **Husky** to intercept commits. When you run `git commit`, the following happens automatically via **Lint-Staged**:

1.  **Prettier** formats your code (indentation, quotes, semicolons).
2.  **ESLint** checks for logical errors and best practices.
3.  **Strict Mode:** The commit will **fail** if there are *any* ESLint warnings (e.g., unused variables).

> **Note:** If your commit fails, check the terminal output. You likely need to remove an unused variable or fix a logic error before committing again. Formatting issues are fixed automatically.

### Manual Commands

You can run checks manually at any time:

```bash
# Run ESLint on the whole project (Strict mode)
npm run lint
```

### Configuration Details

  - **ESLint:** configured via `eslint.config.js` (extends Expo config).
  - **Prettier:** configured via `.prettierrc`.
  - **Conflict Resolution:** `eslint-config-prettier` is used to ensure ESLint doesn't conflict with Prettier's formatting rules.

## 📂 Project Structure

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

### Get a fresh project

When you're ready to remove the demo code, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## 📚 Learn more

To learn more about developing your project with Expo, look at the following resources:

  - [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
  - [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## 🌍 Join the community

Join our community of developers creating universal apps.

  - [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
  - [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.