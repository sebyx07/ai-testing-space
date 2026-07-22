import { app } from "./app";
import { env } from "./config/env";

const port = env.PORT;

console.log(`Todone listening on http://localhost:${port}`);

export default {
  port,
  fetch: app.fetch,
};
