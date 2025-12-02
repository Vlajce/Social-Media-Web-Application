import { Card, Avatar, Badge, Tooltip } from "flowbite-react";
import { BsFlag, BsFlagFill } from "react-icons/bs";
import { FaGuitar } from "react-icons/fa";
import {
  HiX,
  HiPencilAlt,
  HiUsers,
  HiQuestionMarkCircle,
} from "react-icons/hi";
import { MdSpeaker } from "react-icons/md";
import React, { useEffect, useState } from "react";
import useAuth from "../hooks/useAuth";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "../api/axios";

export default function Event({
  id,
  name,
  description,
  date,
  eventType,
  image,
  deleteEvent,
  editClick,
  onCardClick,
  interestedUsers,
  placeId,
}) {
  const navigate = useNavigate();
  const { auth } = useAuth();
  const axiosPrivate = useAxiosPrivate();
  const [isFlaged, setIsFlaged] = useState(false);
  const [interestedCount, setInterestedCount] = useState(interestedUsers);
  const location = useLocation();

  useEffect(() => {
    const isInterested = async () => {
      try {
        const response = await axios.get(
          `/user/isInterested1/${id}/${auth.userName}`
        );
        console.log(response.data);
        setIsFlaged(response.data);
      } catch (error) {
        console.log(error);
      }
    };
    if (auth.roles.includes("User")) isInterested();
  }, []);

  const handleFlagCheck = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const response = await axiosPrivate.post(
        `/event/addInterestedUser/${id}`
      );
      console.log(response.data);
      setIsFlaged(!isFlaged);
      setInterestedCount(interestedCount + 1);
    } catch (error) {
      console.log(error);
    }
  };

  const handleFlagUncheck = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const response = await axiosPrivate.delete(
        `/event/deleteInterestedUser/${id}`
      );
      console.log(response.data);
      setIsFlaged(!isFlaged);
      setInterestedCount(interestedCount - 1);
    } catch (error) {
      console.log(error);
    }
  };

  console.log(location);
  return (
    <Card
      className="relative w-80 min-w-72 mt-6"
      onClick={() => {
        auth.roles.includes("User")
          ? onCardClick({
              id,
              name,
              description,
              date,
              eventType,
              image,
              interestedCount,
              placeId,
            })
          : null;
      }}
    >
      <div className="flex justify-between items-center">
        <h5 className="text-2xl font-bold tracking-tight">{name}</h5>
        <Avatar
          size="lg"
          className="cursor-pointer absolute -top-8 left-2/3"
          img={image}
          alt=""
          rounded
          onClick={() =>
            !auth.roles.includes("Manager") &&
            location.pathname !== `/place/${placeId}` &&
            navigate(`place/${placeId}`)
          }
        />
      </div>
      <p className="font-normal text-gray-700 dark:text-gray-400">
        {description}
      </p>
      <div className="absolute -top-2 -left-2">
        <Tooltip content={eventType} animation="duration-300">
          <Badge
            icon={
              eventType == "Band"
                ? FaGuitar
                : eventType == "Dj"
                ? MdSpeaker
                : HiQuestionMarkCircle
            }
            color={
              eventType == "Band"
                ? "failure"
                : eventType == "Dj"
                ? "warning"
                : "cyan"
            }
            size="lg"
          />
        </Tooltip>
      </div>
      <div className="flex justify-between items-center">
        <p className="font-medium">{new Date(date).toDateString()}</p>
        {auth.roles?.includes("User") ? (
          <div className="flex items-center font-semibold justify-around gap-4">
            <div className="flex items-center justify-center gap-2">
              <p className="text-lg">{interestedCount}</p>
              <HiUsers className="w-6 h-6" />
            </div>
            {isFlaged ? (
              <BsFlagFill
                className="box-content p-2 cursor-pointer w-5 h-5"
                onClick={handleFlagUncheck}
              />
            ) : (
              <BsFlag
                className="box-content p-2 cursor-pointer w-5 h-5"
                onClick={handleFlagCheck}
              />
            )}
          </div>
        ) : (
          <div className="flex">
            <Tooltip content="Edit" animation="duration-300">
              <HiPencilAlt
                className="box-content p-2 cursor-pointer w-7 h-7"
                onClick={() =>
                  editClick(id, name, description, date, eventType)
                }
              />
            </Tooltip>
            <Tooltip content="Delete" animation="duration-300">
              <HiX
                className="box-content p-2 cursor-pointer w-7 h-7"
                onClick={() => deleteEvent(id)}
              />
            </Tooltip>
          </div>
        )}
      </div>
    </Card>
  );
}
