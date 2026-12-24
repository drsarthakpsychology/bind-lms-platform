// Makes the one key that phone browser notices need. Run it once:
//   node scripts/web-push-key.mjs
// Put the line it prints into Vercel, Settings, Environment Variables, as
// WEB_PUSH_PRIVATE_KEY (Production), then deploy again. Keep it private. A new
// key later means every student switches notices on again.
import { createECDH } from "node:crypto";
const k = createECDH("prime256v1");
k.generateKeys();
// Always 32 bytes, also when the number starts with a zero.
console.log(Buffer.from(k.getPrivateKey("hex").padStart(64, "0"), "hex").toString("base64url"));
