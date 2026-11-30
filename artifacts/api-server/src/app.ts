import dotenv from "dotenv";
import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import session from "express-session";
import MySQLStoreFactory from "express-mysql-session";
import cookieParser from "cookie-parser";
import router from "./routes";
import { logger } from "./lib/logger";
import { pool } from "@workspace/db";
import path from "node:path";

dotenv.config({ path: path.resolve(process.cwd(), "../../.env") });

const MySQLStore = MySQLStoreFactory(session);
const isProduction = process.env.NODE_ENV === "production";
const configuredOrigins = [process.env.CORS_ORIGIN, process.env.FRONTEND_URL]
  .flatMap((value) => (value ? value.split(",") : []))
  .map((value) => value.trim())
  .filter(Boolean);
const allowedOrigins = new Set(configuredOrigins);

if (isProduction && allowedOrigins.size === 0) {
  throw new Error("CORS_ORIGIN or FRONTEND_URL must be set in production.");
}

const sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret) {
  throw new Error("SESSION_SECRET must be set in the environment.");
}

if (sessionSecret === "replace-with-a-long-random-value") {
  throw new Error(
    "SESSION_SECRET is still set to the placeholder value; generate a long random secret instead.",
  );
}

if (isProduction && sessionSecret.length < 32) {
  throw new Error("SESSION_SECRET must be at least 32 characters in production.");
}

const sessionCookieSecure =
  process.env.SESSION_COOKIE_SECURE === "true" || isProduction;
const sessionSameSite =
  process.env.SESSION_COOKIE_SAMESITE === "none" || sessionCookieSecure
    ? "none"
    : "lax";

const sessionStore = new MySQLStore(
  {
    createDatabaseTable: true,
    expiration: 1000 * 60 * 60 * 24 * 7,
    checkExpirationInterval: 1000 * 60 * 15,
    schema: {
      tableName: "sessions",
      columnNames: {
        session_id: "session_id",
        expires: "expires",
        data: "data",
      },
    },
  },
  pool as never,
);

const app: Express = express();

app.set("trust proxy", isProduction);

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        callback(null, true);
        return;
      }

      if (!isProduction && allowedOrigins.size === 0) {
        callback(null, true);
        return;
      }

      if (allowedOrigins.has(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`CORS origin not allowed: ${origin}`));
    },
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  store: sessionStore,
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: sessionCookieSecure,
    maxAge: 1000 * 60 * 60 * 24 * 7,
    sameSite: sessionSameSite,
  },
}));

app.use("/api", router);

export default app;
