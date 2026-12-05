import app from "./app";
import config from "./config";
import { ConnectDB } from "./config/db";

// Connection to DB
ConnectDB();

// listen on a port locally
if (!process.env.VERCEL) {
  app.listen(config.port, () => {
    console.log(`Server is running on port ${config.port}`);
  });
}

export default app;
