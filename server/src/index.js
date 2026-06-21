import { app } from "./app.js";
import { config } from "./config.js";

app.listen(config.port, () => {
  console.log(`ACP API listening on http://localhost:${config.port}`);
  console.log(`Arc integration mode: ${config.arc.mode}`);
});

