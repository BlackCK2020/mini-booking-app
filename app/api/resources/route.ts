import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { handleError } from "@/lib/api";

export async function GET() {
  try {
    const resources = await prisma.resource.findMany({
      orderBy: { name: "asc" },
    });
    return NextResponse.json(resources);
  } catch (err) {
    return handleError(err);
  }
}
