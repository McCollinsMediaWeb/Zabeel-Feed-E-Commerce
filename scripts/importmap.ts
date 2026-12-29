import config from "../payload.config";
import { generateImportMap } from "payload";
const c = await config;
await generateImportMap(c, { force: true, log: true });
process.exit(0);
