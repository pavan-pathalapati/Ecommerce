import { promises as fs } from "fs";
import path from "path";

const waitlistPath = path.join(process.cwd(), "data", "waitlist.json");

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

async function readWaitlist() {
  try {
    const raw = await fs.readFile(waitlistPath, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if (error.code === "ENOENT") {
      return [];
    }

    throw error;
  }
}

export async function POST(request) {
  try {
    const payload = await request.json();
    const name = String(payload.name ?? "").trim();
    const email = String(payload.email ?? "").trim().toLowerCase();
    const phone = String(payload.phone ?? "").trim();
    const city = String(payload.city ?? "").trim();
    const notes = String(payload.notes ?? "").trim();
    const selection = payload.selection ?? {};

    if (!name || !isEmail(email)) {
      return Response.json(
        { error: "Please provide a valid name and email address." },
        { status: 400 }
      );
    }

    const existing = await readWaitlist();
    const duplicateIndex = existing.findIndex((entry) => entry.email === email);

    if (duplicateIndex >= 0) {
      const updatedEntries = [...existing];
      updatedEntries[duplicateIndex] = {
        ...updatedEntries[duplicateIndex],
        name,
        phone,
        city,
        notes,
        selection,
        updatedAt: new Date().toISOString()
      };

      await fs.mkdir(path.dirname(waitlistPath), { recursive: true });
      await fs.writeFile(waitlistPath, JSON.stringify(updatedEntries, null, 2), "utf8");

      return Response.json(
        {
          success: true,
          duplicate: true,
          message: "You are already on the waitlist. We saved your latest plan interest."
        },
        { status: 200 }
      );
    }

    const entry = {
      id: crypto.randomUUID(),
      name,
      email,
      phone,
      city,
      notes,
      selection,
      submittedAt: new Date().toISOString()
    };

    await fs.mkdir(path.dirname(waitlistPath), { recursive: true });
    await fs.writeFile(
      waitlistPath,
      JSON.stringify([...existing, entry], null, 2),
      "utf8"
    );

    return Response.json({
      success: true,
      message: "You are on the waitlist. We saved your preferred plan."
    });
  } catch (error) {
    return Response.json(
      {
        error: "Unable to save your waitlist entry right now."
      },
      { status: 500 }
    );
  }
}
