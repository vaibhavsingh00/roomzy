import http from "http";
import app from "./app.js";
import { connectDb } from "./config/db.js";
import { env } from "./config/env.js";
import { initSocket } from "./socket/index.js";
import { seedAdmin } from "./controllers/authController.js";
import { seedCityData } from "./data/citySeed.js";
import { indexAllListings } from "./services/ai/embeddingsService.js";

async function main() {
  await connectDb();
  await seedAdmin();
  await seedCityData();
  indexAllListings()
    .then((r) => console.log(`AI embeddings indexed: ${r.indexed} listings`))
    .catch((e) => console.warn("Embedding index skipped:", e.message));

  const server = http.createServer(app);
  initSocket(server);

  server.listen(env.PORT, () => {
    console.log(`API listening on http://localhost:${env.PORT}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
