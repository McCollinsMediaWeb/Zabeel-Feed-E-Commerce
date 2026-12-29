import config from "../payload.config";
import { getPayload } from "payload";
const payload = await getPayload({ config: await config });
await payload.db.createMigration({ migrationName: process.argv[3] || "initial", payload, forceAcceptWarning: true });
process.exit(0);
