import app from "./app";
import config from "./config";
import { initDB } from "./db";

const server = async () => {
  await initDB();
  app.listen(config.port, () => {
    console.log(`Server is running on port ${config.port}`);
  });
};

server();
