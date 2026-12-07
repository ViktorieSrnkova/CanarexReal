import bcrypt from "bcrypt";
import { BCRYPT_SALT_ROUNDS } from "./constants";

async function main() {
  const password = "";
  const hashed = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
  console.log("BCRYPT HASH:", hashed);
}

main().catch(console.error);
