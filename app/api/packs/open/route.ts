import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { DEFAULT_SERIES_ID } from "@/constants/series";
import { authOptions } from "@/services/auth/config";
import { openPack } from "@/services/collection/pack-opener";
import {
  addCardsToCollection,
  recordPackOpened,
} from "@/services/collection/user-collection";

export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { cardIds, cards } = openPack();

  await addCardsToCollection(session.user.id, cardIds);
  const packId = await recordPackOpened(
    session.user.id,
    cardIds,
    DEFAULT_SERIES_ID
  );

  return NextResponse.json({
    packId,
    cardIds,
    cards,
    openedAt: new Date().toISOString(),
  });
}
