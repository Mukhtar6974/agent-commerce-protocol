const env = import.meta.env || {};

export const circleClient = {
  apiKeyConfigured: Boolean(env.VITE_CIRCLE_API_KEY),
  walletSetIdConfigured: Boolean(env.VITE_CIRCLE_WALLET_SET_ID),
  mocksEnabled: String(env.VITE_ENABLE_MOCKS ?? "true") !== "false",

  getStatus() {
    return {
      provider: "Circle USDC",
      status: this.apiKeyConfigured && this.walletSetIdConfigured && !this.mocksEnabled ? "Ready" : "Mock mode",
      apiKeyConfigured: this.apiKeyConfigured,
      walletSetIdConfigured: this.walletSetIdConfigured,
      note: "Client demo never exposes or uses private keys. Production Circle calls should execute server-side or through secure wallet adapters.",
    };
  },
};

