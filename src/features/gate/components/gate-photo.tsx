import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { gatePhotoQuery } from "../queries";
import type { GatePhotoProps } from "../types";

export const GatePhoto = ({ permitId, attachmentId, name }: GatePhotoProps) => {
  const { data } = useQuery(gatePhotoQuery(permitId, attachmentId));
  const [url, setUrl] = useState<string>();

  useEffect(() => {
    if (!data) return;

    const objectUrl = URL.createObjectURL(data);
    setUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [data]);

  if (!url) return <div className="aspect-square animate-pulse rounded-md bg-muted" />;

  return (
    <a href={url} target="_blank" rel="noreferrer">
      <img src={url} alt={name} className="aspect-square w-full rounded-md object-cover" />
    </a>
  );
};
