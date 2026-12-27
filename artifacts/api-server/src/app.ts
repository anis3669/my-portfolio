import express, { type Express } from "express";
import cors from "cors";
import helmet from "helmet";
import pinoHttp from "pino-http";
import session from "express-session";
import MySQLStoreFactory from "express-mysql-session";
import cookieParser from "cookie-parser";
import router from "./routes";
import { logger } from "./lib/logger";
import {
  sessionCookieName,
  sessionCookieSecure,
  sessionSameSite,
} from "./lib/session-config";
import { pool } from "@workspace/db";

const MySQLStore = MySQLStoreFactory(session);
const isProduction = process.env.NODE_ENV === "production";
const configuredOrigins = [process.env.CORS_ORIGIN, process.env.FRONTEND_URL]
  .flatMap((value) => (value ? value.split(",") : []))
  .map((value) => {
    const origin = value.trim();
    try {
      return new URL(origin).origin;
    } catch {
      throw new Error(`Invalid CORS origin: "${origin}"`);
    }
  })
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

const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS ?? (isProduction ? "1" : "0"));
if (!Number.isInteger(trustProxyHops) || trustProxyHops < 0) {
  throw new Error("TRUST_PROXY_HOPS must be a non-negative integer.");
}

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

app.set("trust proxy", trustProxyHops);

app.use(helmet());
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

      callback(null, false);
    },
    credentials: true,
  }),
);
app.use((req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method) || !req.get("origin")) {
    next();
    return;
  }

  const origin = req.get("origin")!;
  if ((!isProduction && allowedOrigins.size === 0) || allowedOrigins.has(origin)) {
    next();
    return;
  }

  res.status(403).json({ error: "Request origin not allowed" });
});
app.use(cookieParser());
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: false, limit: "100kb" }));

app.use(
  session({
    name: sessionCookieName,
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
  }),
);

app.use("/api", router);
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Not found" });
});
app.use((err: unknown, req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const status =
    typeof err === "object" && err !== null && "status" in err && typeof err.status === "number"
      ? err.status
      : 500;
  logger.error({ err, requestId: req.id }, "Request failed");
  res.status(status >= 400 && status < 500 ? status : 500).json({
    error: status >= 500 ? "Internal server error" : "Request rejected",
  });
});

export default app;
