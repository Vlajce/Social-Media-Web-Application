import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Button, Carousel, TextInput, Textarea } from "flowbite-react";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import { HiClock, HiStar, HiHeart, HiOutlineHeart } from "react-icons/hi";
import { FaComments } from "react-icons/fa";
import EventList from "../components/EventList";
import EventModal from "../components/EventModal";
import RatingStars from "../components/RatingStars";
import axios from "../api/axios";
import PlaceFooter from "../components/PlaceFooter";
import CommentList from "../components/CommentList";
import useAuth from "../hooks/useAuth";

export default function Place() {
  const params = useParams();
  const axiosPrivate = useAxiosPrivate();
  const [placeData, setPlaceData] = useState({});
  const [formData, setFormData] = useState();
  const [rating, setRating] = useState();
  const [events, setEvents] = useState([]);
  const [comments, setComments] = useState([]);
  const [isFlaged, setIsFlaged] = useState(false);
  const { auth } = useAuth();

  const [openEventModal, setOpenEventModal] = useState(false);
  const [currentEvent, setCurrentEvent] = useState({
    interestedFriends: [],
    friends: [],
  });

  useEffect(() => {
    const getPlace = async () => {
      try {
        const response = await axios.get(`/place/${params.id}`);
        console.log(response.data);
        setPlaceData(response.data);
      } catch (error) {
        console.log(error);
      }
    };
    const getComments = async () => {
      try {
        const response = await axios.get(`/comment/placeId/${params.id}`);
        console.log(response.data);
        setComments(response.data);
      } catch (error) {
        console.log(error);
      }
    };
    const getEvents = async () => {
      try {
        const response = await axios.get(
          `/event?PlaceId=${params.id}&PageSize=999`
        );
        setEvents(response.data.events);
        console.log(response.data.events);
      } catch (error) {
        console.log(error);
      }
    };

    const getMyGrade = async () => {
      try {
        const response = await axiosPrivate.get(`/place/myGrade/${params.id}`);
        console.log(response.data);
        setRating(response.data);
      } catch (error) {
        console.log(error);
      }
    };

    const isFavoritePlace = async () => {
      try {
        const response = await axiosPrivate.get(
          `/user/isFavoritePlace/${params.id}`
        );
        console.log(response.data);
        setIsFlaged(response.data);
      } catch (error) {
        console.log(error);
      }
    };
    if (auth.roles.includes("User")) isFavoritePlace();
    getEvents();
    getPlace();
    getComments();
    getMyGrade();
  }, []);

  const handleStarClick = async (e) => {
    e.preventDefault();
    setRating(e.target.value);
    try {
      const response = await axiosPrivate.put(
        `/place/rate/${placeData.id}/${e.target.value}`
      );
      console.log(response.data);
      setRating(e.target.value);
      setPlaceData({ ...placeData, ["averageRating"]: response.data });
    } catch (error) {
      console.log(error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
    console.log(formData);
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axiosPrivate.post(
        `/comment/${params.id}`,
        JSON.stringify(formData),
        {
          headers: { "Content-Type": "application/json" },
        }
      );
      console.log(response.data);
      setComments([...comments, response.data]);
    } catch (error) {
      console.log(error);
    }
  };

  const handleCardClick = (event) => {
    const getInterestedFriends = async () => {
      try {
        const response = await axiosPrivate.get(
          `/event/interestedFriends/${event.id}`
        );
        setCurrentEvent(() => ({
          ...event,
          interestedFriends: response.data,
        }));
      } catch (error) {
        console.log(error);
      }
    };
    getInterestedFriends();
    setOpenEventModal(true);
  };

  const handleDeleteComment = async (id) => {
    try {
      await axiosPrivate.delete(`/comment/${id}`);
      setComments(comments.filter((e) => e.id !== id));
    } catch (error) {
      console.log(error);
    }
  };

  const handleFlagCheck = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const response = await axiosPrivate.post(
        `/place/addFavoriteUser/${params.id}`
      );
      console.log(response.data);
      setIsFlaged(!isFlaged);
    } catch (error) {
      console.log(error);
    }
  };

  const handleFlagUncheck = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const response = await axiosPrivate.delete(
        `/place/deleteFavoriteUser/${params.id}`
      );
      console.log(response.data);
      setIsFlaged(!isFlaged);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="relative h-96">
      <Carousel className="bg-slate-800 rounded-none">
        {placeData?.images
          ?.filter((image) => !image.isLogo)
          .map((image) => (
            <img
              src={image.url}
              alt={image.savedname}
              key={image.id}
              loading="lazy"
              className="object-cover opacity-70 h-96"
            />
          ))}
      </Carousel>
      <div className=" text-white absolute bottom-5 left-5 sm:left-10 max-w-xs md:max-w-md">
        <h1 className="heading-font text-3xl sm:text-4xl lg:text-5xl 2xl:text-6xl">
          {placeData?.name}
        </h1>
        <p className="font-semibold text-md md:text-lg leading-tight">
          {placeData?.description}
        </p>
      </div>
      <div className="absolute bottom-4 right-4 sm:bottom-8 sm:right-10 bg-slate-800 bg-opacity-35 p-2 rounded-lg">
        <RatingStars handleStarClick={handleStarClick} rating={rating} />
      </div>
      <div className="shadow-md text-slate-700 dark:text-slate-300 dark:shadow-slate-950 dark:bg-slate-800 dark:shadow-lg px-5 sm:px-10 py-3 flex flex-col sm:flex-row justify-between">
        <div className="flex gap-2 font-semibold items-center w-full justify-between sm:justify-start">
          {auth.roles.includes("User") &&
            (isFlaged ? (
              <HiHeart
                className="box-content pr-2 cursor-pointer w-9 h-9 order-4 sm:order-1 "
                onClick={handleFlagUncheck}
              />
            ) : (
              <HiOutlineHeart
                className="box-content pr-2 cursor-pointer w-9 h-9 order-4 sm:order-1"
                onClick={handleFlagCheck}
              />
            ))}
          <div className="flex flex-row order-2">
            {placeData.averageRating} out of 5
            <HiStar size={25} color="#ffc107" />
          </div>
        </div>
        <div className="flex items-center gap-2 w-3/4 justify-start sm:justify-end">
          <HiClock className="text-slate-700 dark:text-slate-300"></HiClock>
          <p>
            <span className="font-semibold">Working time: </span>
            {`${placeData?.openingTime}h - ${placeData?.closingTime}h`}
          </p>
        </div>
      </div>
      <h3 className="text-3xl font-bold mx-6 sm:mx-10 mt-6">Events</h3>
      <EventList events={events} onCardClick={handleCardClick} />
      <div className="flex flex-col w-full md:flex-row gap-4 md:gap-6 lg:gap-16 xl:gap-20 2xl:gap-40 items-start md:justify-center pb-7 relative px-5 2xl:pr-40">
        <div className="flex flex-col w-72 sm:w-96 self-center items-center md:self-start md:items-start min-w-64 mx-6 sm:mx-10 md:mb-10">
          <h3 className="text-3xl font-bold ml-1 mb-6">Comments</h3>
          <form
            onSubmit={handleCommentSubmit}
            className="flex flex-col w-full gap-3 pb-4"
          >
            <TextInput
              placeholder="Enter title"
              id="title"
              required
              onChange={handleChange}
            />
            <Textarea
              placeholder="Enter comment"
              id="content"
              required
              onChange={handleChange}
            />
            <Button type="submit" size="sm">
              Add comment
            </Button>
          </form>
        </div>
        <div className="md:mt-9 overflow-scroll max-h-96 w-full ">
          <CommentList
            deleteComment={handleDeleteComment}
            comments={comments}
          />
        </div>
        <div className="absolute origin-top-right top-2 md:right-14 2xl:right-56 hidden md:block">
          <div className="flex justify-center gap-2 items-center">
            <p>{comments == undefined ? 0 : comments.length}</p>
            <FaComments className="w-6 h-6" />
          </div>
        </div>
      </div>

      <PlaceFooter
        instagramUrl={placeData?.instagramURL}
        address={placeData?.address}
        phoneNumber={placeData?.phoneNumber}
        email={placeData?.email}
      />
      <EventModal
        openEventModal={openEventModal}
        setOpenEventModal={setOpenEventModal}
        currentEvent={currentEvent}
        setCurrentEvent={setCurrentEvent}
      />
    </div>
  );
}
