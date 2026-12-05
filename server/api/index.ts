/**
 * Vercel Serverless Function entry point for the ACTICOS API.
 *
 * Deploy this `server/` directory as the Vercel project root. `vercel.json`
 * forwards every `/api/*` request to this function, and Hono performs the
 * internal routing (including nested paths).
 */
export { default } from "../src/vercel.js";
