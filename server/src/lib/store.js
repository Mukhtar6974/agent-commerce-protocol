import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const directory = path.dirname(fileURLToPath(import.meta.url));
const databasePath = path.resolve(directory, "../../data/db.json");

class JsonStore {
  constructor(filePath) {
    this.filePath = filePath;
    this.state = JSON.parse(fs.readFileSync(filePath, "utf8"));
  }

  read() {
    return structuredClone(this.state);
  }

  async mutate(mutator) {
    const result = await mutator(this.state);
    const temporaryPath = `${this.filePath}.tmp`;
    fs.writeFileSync(temporaryPath, JSON.stringify(this.state, null, 2));
    fs.renameSync(temporaryPath, this.filePath);
    return structuredClone(result);
  }
}

export const store = new JsonStore(databasePath);
