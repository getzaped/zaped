import { initializeApp } from "firebase/app";
import { GoogleAIBackend, getAI } from "firebase/ai";
import { ReCaptchaEnterpriseProvider, initializeAppCheck } from "firebase/app-check";

import { ENV } from "@/config/env";

export const firebaseApp = initializeApp({
  apiKey: ENV.VITE_FIREBASE_API_KEY,
  projectId: ENV.VITE_FIREBASE_PROJECT_ID,
  appId: ENV.VITE_FIREBASE_APP_ID,
});

if (import.meta.env.DEV) {
  self.FIREBASE_APPCHECK_DEBUG_TOKEN = ENV.VITE_FIREBASE_APPCHECK_DEBUG_TOKEN ?? true;
}

initializeAppCheck(firebaseApp, {
  provider: new ReCaptchaEnterpriseProvider(ENV.VITE_FIREBASE_APPCHECK_SITE_KEY),
  isTokenAutoRefreshEnabled: true,
});

export const ai = getAI(firebaseApp, { backend: new GoogleAIBackend() });
