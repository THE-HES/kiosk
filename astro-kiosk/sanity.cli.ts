import { defineCliConfig } from "sanity/cli";

// Read project ID from .env so `sanity dev` and `sanity deploy` work
// without hardcoding it here. Set PUBLIC_SANITY_PROJECT_ID in .env.
export default defineCliConfig({
  api: {
    projectId: process.env.PUBLIC_SANITY_PROJECT_ID,
    dataset: process.env.PUBLIC_SANITY_DATASET || "production",
  },
});
