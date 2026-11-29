import app from "./app";
import config from "./config";
import { initDB } from "./db";

// Connection to DB
initDB();

// listen on a port locally
if (!process.env.VERCEL) {
  app.listen(config.port, () => {
    console.log(`Server is running on port ${config.port}`);
  });
}

export default app;
