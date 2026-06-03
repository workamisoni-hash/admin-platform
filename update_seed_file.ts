import * as fs from "fs";
import * as path from "path";

const seedFilePath = path.join(__dirname, "prisma", "seed-premium.ts");
let content = fs.readFileSync(seedFilePath, "utf8");

// Perform replacements
content = content
  .replace(/croydex-energy/g, "crudex-controls")
  .replace(/Croydex Energy/g, "Crudex Controls")
  .replace(/CROYDEX ENERGY/g, "CRUDEX CONTROLS")
  .replace(/Croydex/g, "Crudex")
  .replace(/CROYDEX/g, "CRUDEX");

fs.writeFileSync(seedFilePath, content, "utf8");
console.log("Successfully updated prisma/seed-premium.ts!");
