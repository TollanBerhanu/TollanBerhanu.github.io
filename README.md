## Welcome to my Portfolio!

If you want to work locally using your own IDE, you can clone this repo and run it.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps to clone and run this repo:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone https://github.com/TollanBerhanu/TollanBerhanu.github.io.git

# Step 2: Navigate to the project directory.
cd TollanBerhanu.github.io

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

### Changing it

- The text lives in `src/content/profile.ts`, the road trip's stops in `roadTrip.ts`, and each page's title and description in `pages.ts`.
- `npm run build` saves every address as its own HTML file in `dist`, with its text already in it (`scripts/prerender.mjs`). A new page needs an entry in `pages.ts` to get one.
