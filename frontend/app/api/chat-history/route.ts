import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const HISTORY_DIR = path.join(process.cwd(), "chat_history");

// Ensure directory exists
async function ensureDir() {
  try {
    await fs.access(HISTORY_DIR);
  } catch {
    await fs.mkdir(HISTORY_DIR, { recursive: true });
    console.log("Created chat_history directory at:", HISTORY_DIR);
  }
}

// Helper to get full URL for server-side
function getFullUrl(req: NextRequest) {
  const protocol = process.env.NODE_ENV === "development" ? "http" : "https";
  const host = req.headers.get("host");
  return `${protocol}://${host}`;
}

export async function GET(req: NextRequest) {
  try {
    await ensureDir();
    const files = await fs.readdir(HISTORY_DIR);
    const conversations = await Promise.all(
      files
        .filter((f) => f.endsWith(".json"))
        .map(async (file) => {
          const filePath = path.join(HISTORY_DIR, file);
          const content = await fs.readFile(filePath, "utf-8");
          const conversation = JSON.parse(content);
          return {
            id: file.replace(".json", ""),
            ...conversation,
          };
        }),
    );

    conversations.sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );

    return NextResponse.json({ success: true, conversations });
  } catch (error) {
    console.error("Failed to read conversations:", error);
    return NextResponse.json(
      { success: false, error: "Failed to read conversations" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureDir();
    const data = await req.json();
    const { id, messages, title, createdAt, updatedAt } = data;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Conversation ID is required" },
        { status: 400 },
      );
    }

    const conversationData = {
      id,
      title: title || "New Conversation",
      messages,
      createdAt: createdAt || new Date().toISOString(),
      updatedAt: updatedAt || new Date().toISOString(),
      lastMessage: messages[messages.length - 1]?.content?.slice(0, 100) || "",
    };

    const filePath = path.join(HISTORY_DIR, `${id}.json`);
    await fs.writeFile(filePath, JSON.stringify(conversationData, null, 2));

    return NextResponse.json({ success: true, conversation: conversationData });
  } catch (error) {
    console.error("Failed to save conversation:", error);
    return NextResponse.json(
      { success: false, error: "Failed to save conversation" },
      { status: 500 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "No ID provided" },
        { status: 400 },
      );
    }

    const filePath = path.join(HISTORY_DIR, `${id}.json`);
    await fs.unlink(filePath);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete conversation:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete conversation" },
      { status: 500 },
    );
  }
}
