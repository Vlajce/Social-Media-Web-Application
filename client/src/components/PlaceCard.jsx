import { Card, Rating, Button, Badge, Tooltip, Radio } from "flowbite-react";
import React, { useState } from "react";
import useScreenSize from "../hooks/useScreenSize";
import { IoIosBeer } from "react-icons/io";
import { FaCoffee } from "react-icons/fa";
import { FaCocktail } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

export default function PlaceCard({ id, name, type, averageRating, image }) {
  const navigate = useNavigate();

  return (
    <div
      className="w-56 shadow-lg dark:shadow-md dark:shadow-slate-950 rounded-md dark:bg-slate-800 cursor-pointer transform transition duration-500 hover:scale-105 "
      onClick={() => navigate(`/place/${id}`)}
    >
      <img
        src={image}
        alt={`${name} image`}
        className="object-cover rounded-t-md h-40"
      />
      <div className="flex justify-between px-4 py-4 ">
        <div className="flex flex-col gap-2">
          <h5 className="text-lg font-bold">{name}</h5>
          <Rating className="" size="xs">
            <Rating.Star filled={averageRating > 0} />
            <Rating.Star filled={averageRating > 1} />
            <Rating.Star filled={averageRating > 2} />
            <Rating.Star filled={averageRating > 3} />
            <Rating.Star filled={averageRating > 4} />
          </Rating>
        </div>
        <div className="self-center">
          <Tooltip content={type} animation="duration-300">
            <Badge
              icon={
                type == "Club"
                  ? FaCocktail
                  : type == "Pub"
                  ? IoIosBeer
                  : FaCoffee
              }
              color={
                type == "Club" ? "failure" : type == "Pub" ? "warning" : "cyan"
              }
              size="lg"
            />
          </Tooltip>
        </div>
      </div>
    </div>
  );
}
