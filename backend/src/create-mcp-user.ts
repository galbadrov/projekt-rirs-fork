import bcrypt from "bcryptjs";
import { prisma } from "./db.js";

async function createMcpUser() {
  const email = process.env.FIXDESK_MCP_EMAIL?.trim();
  const password = process.env.FIXDESK_MCP_SECRET;

  if (!email || email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Nastavite veljaven FIXDESK_MCP_EMAIL.");
  }
  if (!password || password.length < 12 || Buffer.byteLength(password) > 72) {
    throw new Error("FIXDESK_MCP_SECRET mora imeti vsaj 12 znakov in največ 72 bajtov.");
  }

  try {
    await prisma.user.create({
      data: {
        fullName: "FixDesk MCP",
        email,
        passwordHash: await bcrypt.hash(password, 12),
        role: "EMPLOYEE",
      },
    });
  } catch {
    throw new Error("Računa MCP ni bilo mogoče ustvariti. Preverite povezavo z bazo in uporabite nov e-poštni naslov.");
  }

  console.log("Ustvarjen je račun FixDesk MCP z vlogo EMPLOYEE.");
}

try {
  await createMcpUser();
} catch (error) {
  console.error(error instanceof Error ? error.message : "Ustvarjanje računa MCP ni uspelo.");
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
