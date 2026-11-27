import app from "./app";
import config from "./config";

const server = async () => {
  app.listen(config.port, () => {
    console.log(`Server is running on port ${config.port}`);
  });
};

server();
