export type Bindings = {
  DB: D1Database;
  AI?: Ai;
  MATCH_ROOM: DurableObjectNamespace;
  JWT_SECRET: string;
  ENVIRONMENT?: string;
  CORS_ORIGIN?: string;
};

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  roles: string[];
};

export type AppEnv = {
  Bindings: Bindings;
  Variables: {
    user: AuthUser;
  };
};
