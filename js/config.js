// Project configuration central source-of-truth.
// Replace placeholder values with live-api responses at launch.

const PROJECT_CONFIG = {
  tokenName: "MOM BULL",
  contractAddress: "0x0000000000000000000000000000000000000000",
  explorer: "#",
  twitter: "https://x.com/1bull_mama",
  telegram: "#",
  discord: "#",
  website: "#",
  buy: "#",
  dexscreener: "#",
  dextools: "#",
  coinmarketcap: "#",
  coingecko: "#",

  // Live values (placeholders until API integration)
  price: "COMING SOON", // Replace PROJECT_CONFIG.price with API response
  marketCap: "COMING SOON", // Replace PROJECT_CONFIG.marketCap with API response
  holders: "COMING SOON", // Replace PROJECT_CONFIG.holders with API response
  liquidity: "LOCKED AFTER LAUNCH",
  volume24h: "COMING SOON", // Replace PROJECT_CONFIG.volume24h with API response

  // Mission progress
  moonProgress: 0, // percentage 0-100
  // Replace with live telemetry when available
  currentMission: "BUILDING THE HERD"
};

// Expose globally for other scripts to consume.
window.PROJECT_CONFIG = PROJECT_CONFIG;
// Note: loaded as a classic script tag, so we expose `PROJECT_CONFIG` on `window`.
