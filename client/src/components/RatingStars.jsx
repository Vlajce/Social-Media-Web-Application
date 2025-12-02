import React, { useState } from "react";
import { HiStar } from "react-icons/hi";

export default function RatingStars({ handleStarClick, rating }) {
  const [hover, setHover] = useState();
  return (
    <div className="flex gap-1">
      {[...Array(5)].map((stars, index) => {
        const currentRating = index + 1;
        return (
          <label key={index}>
            <input
              type="radio"
              name="rating"
              className="hidden"
              value={currentRating}
              onClick={handleStarClick}
            />
            <HiStar
              className="cursor-pointer box-content"
              size={20}
              color={currentRating <= (hover || rating) ? "#ffc107" : "#e4e5e9"}
              onMouseEnter={(e) => setHover(currentRating)}
              onMouseLeave={() => setHover(null)}
            />
          </label>
        );
      })}
    </div>
  );
}
