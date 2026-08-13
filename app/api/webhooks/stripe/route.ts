import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { message: "Subscription payments are disabled; Lawyer Diary is free." },
    { status: 410 },
  );
}
