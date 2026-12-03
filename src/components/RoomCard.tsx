import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BedDouble, Maximize, UsersRound } from "lucide-react";
import type { RoomType } from "@/domain/catalog";
import { money, stayQuery, type Criteria } from "@/domain/model";
export const photo = (n: number) => "/images/room-" + n + ".webp";
export function RoomCard({
  room,
  criteria,
  rate,
  units,
}: {
  room: RoomType;
  criteria?: Criteria;
  rate?: number;
  units?: number;
}) {
  return (
    <article className="room-card">
      <Link
        href={
          "/rooms/" +
          room.id +
          "/" +
          (criteria ? "?" + stayQuery(criteria) : "")
        }
        className="room-photo"
        aria-label={"Explore " + room.name}
      >
        <Image
          src={photo(room.photos[0])}
          alt={room.name + " styled interior"}
          fill
          sizes="(max-width:650px) 94vw, (max-width:1050px) 45vw, 375px"
        />
        <span>{room.category}</span>
      </Link>
      <div className="room-copy">
        <div className="room-name">
          <h2>{room.name}</h2>
          <span>
            <b>{money(rate ?? room.nightly)}</b>
            <small> / night</small>
          </span>
        </div>
        <p>{room.description}</p>
        <div className="icons-line">
          <span>
            <UsersRound size={15} /> {room.capacity} guests
          </span>
          <span>
            <BedDouble size={15} /> {room.bed}
          </span>
          <span>
            <Maximize size={14} /> {room.size} m²
          </span>
        </div>
        <div className="room-tags">
          {room.amenities.slice(0, 3).map((a) => (
            <small key={a}>{a}</small>
          ))}
        </div>
        <footer>
          <span>
            {units === undefined ? "StayEase collection" : units + " available"}
          </span>
          <Link
            className="text-button"
            href={
              "/rooms/" +
              room.id +
              "/" +
              (criteria ? "?" + stayQuery(criteria) : "")
            }
          >
            View details <ArrowUpRight size={15} />
          </Link>
        </footer>
      </div>
    </article>
  );
}
