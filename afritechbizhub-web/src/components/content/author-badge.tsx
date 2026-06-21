import Image from "next/image";

import type { Author } from "@/types/content";

export function AuthorBadge({
  author,
  publishedAt,
}: {
  author: Author;
  publishedAt?: string;
}) {
  return (
    <div className="flex items-center gap-3">
      {author.avatar ? (
        <Image
          src={author.avatar}
          alt={author.name}
          width={40}
          height={40}
          sizes="40px"
          className="size-10 rounded-full object-cover"
        />
      ) : (
        <div className="grid size-10 place-items-center rounded-full bg-[#0B0B0B] text-xs font-black text-white">
          {author.name.slice(0, 2).toUpperCase()}
        </div>
      )}
      <div className="min-w-0">
        <p className="truncate text-sm font-black text-[#0B0B0B]">{author.name}</p>
        <p className="truncate text-xs font-medium text-[#6B7280]">
          {publishedAt ?? author.role}
        </p>
      </div>
    </div>
  );
}
