import { notFound } from "next/navigation";
import { findRoom, rooms } from "@/domain/catalog";
import { RoomDetail } from "@/features/RoomDetail";
export function generateStaticParams() {
  return rooms.map((r) => ({ slug: r.id }));
}
export const dynamicParams = false;
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return { title: findRoom(slug)?.name || "Room not found" };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const room = findRoom(slug);
  if (!room) notFound();
  return <RoomDetail room={room} />;
}
