import { initializeApp } from "firebase/app";
import { GoogleAIBackend, getAI } from "firebase/ai";

import { ENV } from "@/config/env";

export const firebaseApp = initializeApp({
  apiKey: ENV.VITE_FIREBASE_API_KEY,
  projectId: ENV.VITE_FIREBASE_PROJECT_ID,
  appId: ENV.VITE_FIREBASE_APP_ID,
});

export const ai = getAI(firebaseApp, { backend: new GoogleAIBackend() });
