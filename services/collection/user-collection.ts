import { BINDER_SLOTS_PER_PAGE } from "@/constants/series";
import { getAllCharacters, getCharacterById } from "@/lib/cards-loader";
import { prisma } from "@/lib/prisma";
import { generateCardById } from "@/services/pipeline";
import type { BinderPage, BinderSlot, UserCollection } from "@/types/collection";
import type { GeneratedCard } from "@/types/card";

export async function syncCatalogToDatabase(): Promise<void> {
  const characters = getAllCharacters();
  await prisma.$transaction(
    characters.map((character) =>
      prisma.card.upsert({
        where: { id: character.id },
        create: {
          id: character.id,
          name: character.name,
          alignment: character.alignment,
          tier: character.tier,
          homeRegion: character.home_region,
          frontImagePath: `/assets/cards/${character.id}.png`,
        },
        update: {
          name: character.name,
          alignment: character.alignment,
          tier: character.tier,
          homeRegion: character.home_region,
        },
      })
    )
  );
}

export async function addCardsToCollection(
  userId: string,
  cardIds: string[]
): Promise<void> {
  const counts = new Map<string, number>();
  for (const cardId of cardIds) {
    counts.set(cardId, (counts.get(cardId) ?? 0) + 1);
  }

  await syncCatalogToDatabase();

  await prisma.$transaction(
    Array.from(counts.entries()).map(([cardId, delta]) =>
      prisma.userCard.upsert({
        where: { userId_cardId: { userId, cardId } },
        create: { userId, cardId, quantity: delta },
        update: { quantity: { increment: delta } },
      })
    )
  );
}

export async function recordPackOpened(
  userId: string,
  cardIds: string[],
  seriesId: string
): Promise<string> {
  const pack = await prisma.packOpened.create({
    data: {
      userId,
      cardIds: JSON.stringify(cardIds),
      seriesId,
    },
  });
  return pack.id;
}

export async function getUserCollection(userId: string): Promise<UserCollection> {
  const rows = await prisma.userCard.findMany({
    where: { userId },
    include: { card: true },
  });

  const cards = rows.map((row) => {
    const generated = generateCardById(row.cardId);
    return {
      cardId: row.cardId,
      quantity: row.quantity,
      card: generated ?? undefined,
    };
  });

  const totalCards = cards.reduce((sum, c) => sum + c.quantity, 0);

  return {
    userId,
    cards,
    totalUnique: cards.length,
    totalCards,
  };
}

export function buildBinderPages(
  ownedByCardId: Map<string, number>,
  cardsPerPage: number = BINDER_SLOTS_PER_PAGE
): BinderPage[] {
  const catalog = getAllCharacters();
  const slots: BinderSlot[] = catalog.map((character) => {
    const quantity = ownedByCardId.get(character.id) ?? 0;
    const card = quantity > 0 ? generateCardById(character.id) ?? undefined : undefined;
    return {
      cardId: character.id,
      owned: quantity > 0,
      quantity,
      card,
    };
  });

  const pages: BinderPage[] = [];
  for (let i = 0; i < slots.length; i += cardsPerPage) {
    pages.push({
      pageIndex: pages.length,
      slots: slots.slice(i, i + cardsPerPage),
    });
  }
  return pages;
}

export async function getBinderPagesForUser(userId: string): Promise<BinderPage[]> {
  const collection = await getUserCollection(userId);
  const owned = new Map(collection.cards.map((c) => [c.cardId, c.quantity]));
  return buildBinderPages(owned);
}

export function enrichPackCards(cardIds: string[]): GeneratedCard[] {
  return cardIds
    .map((id) => generateCardById(id))
    .filter((c): c is GeneratedCard => Boolean(c));
}

export function getCharacterName(cardId: string): string {
  return getCharacterById(cardId)?.name ?? cardId;
}
