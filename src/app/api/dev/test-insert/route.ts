import { NextResponse } from "next/server";

// Cleaned up diagnostic route
export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return new NextResponse("Not Found", { status: 404 });
  }
  return new Response("OK");
}

