# Music Match 🎵

An Expo-based React Native app for music matching and collaboration.

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Set up Git hooks (Husky)

   ```bash
   npx husky install
   ```

   This ensures code quality by automatically running ESLint on staged files before commits.

3. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Code Quality

This project uses **ESLint** with automatic code fixing and **Husky** for pre-commit hooks.

### Manual Linting

Run ESLint manually to check and fix code issues:

```bash
npm run lint
```

### Automatic Linting on Commit

Husky automatically runs ESLint on staged files before each commit. This ensures all committed code meets quality standards.

**First-time setup (after cloning):**
```bash
npm install
npx husky install
```

The pre-commit hook will run automatically on `git commit`. If ESLint finds fixable issues, they'll be auto-fixed. Non-fixable issues will prevent the commit.

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
