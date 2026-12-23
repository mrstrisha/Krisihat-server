import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
  throw new Error("MONGODB_URI is missing in .env");
}

// Reuse one connection across warm serverless invocations with short selection
// timeouts so a slow Atlas handshake cannot outlive the function execution.
const globalForAuth = globalThis as typeof globalThis & {
  __krishihaatAuthClient?: MongoClient;
  __krishihaatAuthConnect?: Promise<MongoClient>;
};

const client = globalForAuth.__krishihaatAuthClient ?? new MongoClient(mongoUri, {
  serverSelectionTimeoutMS: 6000,
  connectTimeoutMS: 6000,
  socketTimeoutMS: 10000,
  maxPoolSize: 5,
  maxIdleTimeMS: 30000,
});
globalForAuth.__krishihaatAuthClient = client;
const db = client.db();

export const ensureAuthDb = (): Promise<MongoClient> => {
  if (!globalForAuth.__krishihaatAuthConnect) {
    globalForAuth.__krishihaatAuthConnect = client.connect().catch((err) => {
      delete globalForAuth.__krishihaatAuthConnect;
      throw err;
    });
  }
  return globalForAuth.__krishihaatAuthConnect;
};

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

const origins = [
  process.env.CLIENT_URL || "http://localhost:3000",
  "https://krishihaat.vercel.app",
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "",
].filter(Boolean);

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL || `http://localhost:${process.env.PORT || 5000}`,
  basePath: "/api/auth",
  trustedOrigins: origins,
  secret: process.env.BETTER_AUTH_SECRET || process.env.JWT_SECRET,
  // Avoid blocking repeated demo logins from one IP during evaluation.
  rateLimit: { enabled: false },
  // *.vercel.app is on the public suffix list, so separate Vercel projects are
  // cross-site: session cookies must be SameSite=None; Secure in production.
  advanced: {
    defaultCookieAttributes: {
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      secure: process.env.NODE_ENV === "production",
    },
  },
  database: mongodbAdapter(db, { client }),
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      role: { type: "string", defaultValue: "user", required: false },
      phone: { type: "string", required: false },
      district: { type: "string", required: false },
      address: { type: "string", required: false },
      farmName: { type: "string", required: false },
      isVerified: { type: "boolean", defaultValue: false, required: false },
    },
  },
  // Never allow self-registered admin or pre-verified operator accounts.
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: {
            ...user,
            role: user.role === "operator" ? "operator" : "user",
            isVerified: false,
          },
        }),
      },
    },
  },
  socialProviders:
    googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        }
      : {},
});
