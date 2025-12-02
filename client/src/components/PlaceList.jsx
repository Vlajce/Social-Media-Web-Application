import React, { useEffect, useState } from "react";
import PlaceCard from "./PlaceCard";

export default function PlaceList({ places }) {
  return (
    <div>
      <div className="flex flex-wrap py-7 gap-7 justify-center sm:justify-start">
        {places.length > 0 ? (
          places.map((p) => (
            <PlaceCard
              key={p.id}
              id={p.id}
              name={p.name}
              type={p.type}
              averageRating={p.averageRating}
              image={p.images[0].url}
            ></PlaceCard>
          ))
        ) : (
          <p className="text-lg font-semibold">
            There is no available places to display
          </p>
        )}
      </div>
    </div>
  );
}
