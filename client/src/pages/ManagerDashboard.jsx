import React, { useEffect, useState } from "react";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import axios from "../api/axios";
import useAuth from "../hooks/useAuth";
import {
  Carousel,
  Rating,
  Button,
  Modal,
  TextInput,
  Label,
  Textarea,
  Select,
  Datepicker,
  Tooltip,
} from "flowbite-react";
import useScreenSize from "../hooks/useScreenSize";
import { HiClock, HiHome, HiPhone, HiPlus, HiPencilAlt } from "react-icons/hi";
import { FaComments } from "react-icons/fa";
import PlaceFooter from "../components/PlaceFooter";
import EventList from "../components/EventList";
import CommentList from "../components/CommentList";

export default function ManagerDashboard() {
  const screenSize = useScreenSize();
  const axiosPrivate = useAxiosPrivate();

  const [events, setEvents] = useState([]);
  const [comments, setComments] = useState([]);

  const [editPlaceFormData, setEditPlaceFormData] = useState();
  const [editEventFormData, setEditEventFormData] = useState();
  const [eventId, setEventId] = useState();
  const [addEventFormData, setAddEventFormData] = useState();

  const [openModal1, setOpenModal1] = useState(false);
  const [openModal2, setOpenModal2] = useState(false);
  const [openModal3, setOpenModal3] = useState(false);

  const { auth } = useAuth();
  const [placeData, setPlaceData] = useState();

  useEffect(() => {
    const getPlace = async () => {
      try {
        const placeInfo = await axios.get(`/place/${auth.placeId}`);
        //console.log(placeInfo.data);
        setPlaceData(placeInfo.data);
        setEditPlaceFormData({
          name: placeInfo.data.name,
          description: placeInfo.data.description,
          address: placeInfo.data.address,
          type: placeInfo.data.type,
          openingTime: placeInfo.data.openingTime,
          closingTime: placeInfo.data.closingTime,
          phoneNumber: placeInfo.data.phoneNumber,
          instagramURL: placeInfo.data.instagramURL,
        });
      } catch (error) {
        console.log(error);
      }
    };

    const getComments = async () => {
      try {
        const response = await axios.get(`/comment/placeId/${auth.placeId}`);
        console.log(response.data);
        setComments(response.data);
      } catch (error) {
        console.log(error);
      }
    };

    const getEvents = async () => {
      try {
        const response = await axios.get(
          `/event?PlaceId=${auth.placeId}&PageSize=999`
        );
        //console.log(response.data);
        setEvents(response.data.events);
        console.log(response.data);
      } catch (error) {
        console.log(error);
      }
    };

    getPlace();
    getEvents();
    getComments();
  }, []);

  const handleEditEventClick = (id, name, description, date, eventType) => {
    //console.log(name, description, date, eventType);
    setEditEventFormData({
      ...editEventFormData,
      ["name"]: name,
      ["description"]: description,
      ["date"]: date,
      ["eventType"]: eventType,
    });
    setEventId(id);
    setOpenModal3(true);
  };

  const handleChangePlace = (e) => {
    setEditPlaceFormData({
      ...editPlaceFormData,
      [e.target.id]: e.target.value.trim(),
    });
  };

  const handleChangeAddEvent = (e) => {
    //console.log(e.target.value);
    setAddEventFormData({
      ...addEventFormData,
      [e.target.id]: e.target.value.trim(),
    });
  };

  const handleDatePickerChanged = (date) => {
    setAddEventFormData({
      ...addEventFormData,
      ["date"]: date,
    });
  };

  const handleUpdatePlaceSubmit = async (e) => {
    e.preventDefault();
    //console.log(editPlaceFormData);
    try {
      const response = await axiosPrivate.put(
        "/place",
        JSON.stringify(editPlaceFormData),
        {
          headers: { "Content-Type": "application/json" },
        }
      );
      setPlaceData({
        ...placeData,
        ["name"]: response.data?.name,
        ["description"]: response.data?.description,
        ["address"]: response.data?.address,
        ["type"]: response.data?.type,
        ["openingTime"]: response.data?.openingTime,
        ["closingTime"]: response.data?.closingTime,
        ["instagramURL"]: response.data?.instagramURL,
        ["phoneNumber"]: response.data?.phoneNumber,
      });
      //console.log(response.data);
      setOpenModal1(false);
    } catch (error) {
      console.log(error);
    }
  };

  const handleSubmitAddEvent = async (e) => {
    e.preventDefault();
    //console.log(addEventFormData);
    try {
      const event = await axiosPrivate.post(
        "/event",
        JSON.stringify(addEventFormData),
        {
          headers: { "Content-Type": "application/json" },
        }
      );

      const response2 = await axiosPrivate.post(
        "/notification",
        JSON.stringify({
          type: "eventNotification",
          text: `${placeData.name} announced new event `,
          eventId: event.data.id,
          userNames: placeData.favoriteUsers.map((f) => f.userName),
        }),
        {
          headers: { "Content-Type": "application/json" },
        }
      );

      await auth.connection.invoke("SendNotificationToUsers", {
        notification: response2.data,
        userNames: placeData.favoriteUsers.map((f) => f.userName),
      });
      console.log(response2.data);
      events.push(event.data);
      setOpenModal2(false);
    } catch (error) {
      console.log(error);
    }
  };

  const deleteEvent = async (id) => {
    try {
      await axiosPrivate.delete(`/event/${id}`);
      setEvents(events.filter((e) => e.id !== id));
    } catch (error) {
      console.log(error);
    }
  };

  const handleEditEventChanged = (e) => {
    //console.log(e.target.value);
    setEditEventFormData({
      ...editEventFormData,
      [e.target.id]: e.target.value.trim(),
    });
  };

  const handleDatePickerChanged1 = (date) => {
    setEditEventFormData({
      ...editEventFormData,
      ["date"]: date,
    });
  };

  const handleEditEventSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axiosPrivate.put(
        `/event/${eventId}`,
        JSON.stringify(editEventFormData),
        {
          headers: { "Content-Type": "application/json" },
        }
      );
      console.log(response.data);
      setEvents(
        events.map((event) =>
          event.id === response.data.id
            ? {
                ...event,
                ["name"]: response.data.name,
                ["description"]: response.data.description,
                ["date"]: response.data.date,
                ["eventType"]: response.data.eventType,
              }
            : event
        )
      );

      setOpenModal3(false);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="relative h-96 ">
      <Carousel className="bg-slate-800">
        {placeData?.images
          ?.filter((image) => !image.isLogo)
          .map((image) => (
            <img
              src={image.url}
              alt={image.savedname}
              key={image.id}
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
      <div className="absolute bottom-4 right-4 md:bottom-8 md:right-10">
        <Tooltip
          content={placeData?.averageRating}
          className="text-lg"
          animation="duration-300"
        >
          <Rating
            className=" bg-slate-800 bg-opacity-35 p-2 rounded-lg"
            size={"sm"}
          >
            <Rating.Star filled={placeData?.averageRating > 0} />
            <Rating.Star filled={placeData?.averageRating > 1} />
            <Rating.Star filled={placeData?.averageRating > 2} />
            <Rating.Star filled={placeData?.averageRating > 3} />
            <Rating.Star filled={placeData?.averageRating > 4} />
          </Rating>
        </Tooltip>
      </div>
      <div className="shadow-md text-slate-700 dark:text-slate-300 dark:shadow-slate-950 dark:bg-slate-800 dark:shadow-lg px-5 sm:px-10 py-4 flex flex-col sm:flex-row justify-between">
        <div className=" flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <HiClock className="text-slate-700 dark:text-slate-300"></HiClock>
            <p>
              <span className="font-semibold">Working time: </span>
              {`${placeData?.openingTime}h - ${placeData?.closingTime}h`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <HiHome className="text-slate-700 dark:text-slate-300"></HiHome>
            <p>
              <span className="font-semibold">Address: </span>
              {placeData?.address}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <HiPhone className="text-slate-700 dark:text-slate-300"></HiPhone>
            <p>
              <span className="font-semibold">Phone: </span>
              {placeData?.phoneNumber}
            </p>
          </div>
        </div>
        <Button
          size={screenSize.width > 639 ? "lg" : "md"}
          onClick={() => setOpenModal1(true)}
          className="self-start sm:self-center mt-3 sm:mt-0"
        >
          <div className="flex justify-center gap-2 items-center">
            <p>Update info</p>
            <HiPencilAlt className="w-6 h-6" />
          </div>
        </Button>
        <Modal
          show={openModal1}
          size="3xl"
          onClose={() => setOpenModal1(false)}
          popup
        >
          <Modal.Header className="bg-slate-200 dark:bg-slate-800 px-5 py-3">
            Enter new values
          </Modal.Header>
          <Modal.Body className="bg-white dark:bg-slate-900">
            <form className="px-4 py-5" onSubmit={handleUpdatePlaceSubmit}>
              <div className="flex flex-wrap gap-8 justify-center">
                <div className="flex flex-col gap-3 flex-1 min-w-72 max-w-sm justify-center">
                  <div>
                    <div className="mb-2 block">
                      <Label htmlFor="name" value="Place name" />
                    </div>
                    <TextInput
                      defaultValue={editPlaceFormData?.name}
                      id="name"
                      type="text"
                      placeholder="Enter your place name"
                      onChange={handleChangePlace}
                      required
                      shadow
                    />
                  </div>
                  <div>
                    <div className="mb-2 block">
                      <Label htmlFor="description" value="Place description" />
                    </div>
                    <Textarea
                      defaultValue={editPlaceFormData?.description}
                      id="description"
                      type="text"
                      placeholder="Enter your place description"
                      onChange={handleChangePlace}
                      className="h-32"
                      required
                      shadow
                    />
                  </div>
                  <div>
                    <div className="mb-2 block">
                      <Label htmlFor="address" value="Place address" />
                    </div>
                    <TextInput
                      defaultValue={editPlaceFormData?.address}
                      id="address"
                      type="text"
                      onChange={handleChangePlace}
                      placeholder="Enter your place address"
                      required
                      shadow
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-3 flex-1 min-w-72 max-w-sm">
                  <div>
                    <div className="mb-2 block">
                      <Label htmlFor="type" value="Place type" />
                    </div>
                    <Select
                      onChange={handleChangePlace}
                      defaultValue={editPlaceFormData?.type}
                      id="type"
                      className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-cyan-600 focus:border-cyan-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-cyan-600 dark:focus:border-cyan-600"
                    >
                      <option value="Club">Club</option>
                      <option value="Pub">Pub</option>
                      <option value="Caffe">Caffe</option>
                    </Select>
                  </div>
                  <div className="block sm:flex sm:gap-5">
                    <div className="mb-3 flex-1">
                      <Label htmlFor="openingTime" value="Opening time" />
                      <div className="mt-2 relative">
                        <div className="absolute inset-y-0 end-0 top-0 flex items-center pe-3.5 pointer-events-none">
                          <svg
                            className="w-4 h-4 text-gray-400 dark:text-gray-400"
                            aria-hidden="true"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              fillRule="evenodd"
                              d="M2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10S2 17.523 2 12Zm11-4a1 1 0 1 0-2 0v4a1 1 0 0 0 .293.707l3 3a1 1 0 0 0 1.414-1.414L13 11.586V8Z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                        <input
                          onChange={handleChangePlace}
                          defaultValue={editPlaceFormData?.openingTime}
                          type="time"
                          id="openingTime"
                          className="bg-gray-50 border leading-none border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-cyan-600 focus:border-cyan-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white focus:ring-cyan-600 focus:border-cyan-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-cyan-600 dark:focus:border-cyan-600"
                          required
                        />
                      </div>
                    </div>
                    <div className="flex-1">
                      <Label htmlFor="closingTime" value="Closing time" />
                      <div className="mt-2 relative">
                        <div className="absolute inset-y-0 end-0 top-0 flex items-center pe-3.5 pointer-events-none">
                          <svg
                            className="w-4 h-4 text-gray-400 dark:text-gray-400"
                            aria-hidden="true"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              fillRule="evenodd"
                              d="M2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10S2 17.523 2 12Zm11-4a1 1 0 1 0-2 0v4a1 1 0 0 0 .293.707l3 3a1 1 0 0 0 1.414-1.414L13 11.586V8Z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                        <input
                          onChange={handleChangePlace}
                          defaultValue={editPlaceFormData?.closingTime}
                          type="time"
                          id="closingTime"
                          className="bg-gray-50 border leading-none border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-cyan-600 focus:border-cyan-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white focus:ring-cyan-600 focus:border-cyan-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-cyan-600 dark:focus:border-cyan-600"
                          required
                        />
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="mb-2 block">
                      <Label htmlFor="instagramURL" value="Place instagram" />
                    </div>
                    <TextInput
                      defaultValue={editPlaceFormData?.instagramURL}
                      onChange={handleChangePlace}
                      id="instagramURL"
                      type="text"
                      placeholder="https://www.instagram.com/place-name/"
                      shadow
                    />
                  </div>
                  <div>
                    <div className="mb-2 block">
                      <Label htmlFor="phoneNumber" value="Place phone number" />
                    </div>
                    <TextInput
                      defaultValue={editPlaceFormData?.phoneNumber}
                      onChange={handleChangePlace}
                      id="phoneNumber"
                      type="text"
                      placeholder="+381-1234567"
                      shadow
                    />
                  </div>
                </div>
              </div>
              <Button
                type="submit"
                className="w-full mt-5 max-w-sm md:max-w-none mx-auto"
              >
                Update
              </Button>
            </form>
          </Modal.Body>
        </Modal>
      </div>
      <div className="px-8 py-4">
        <div className="flex justify-between py-4">
          <h1 className="font-bold text-4xl">Events</h1>
          <Button
            onClick={() => {
              setOpenModal2(true),
                setAddEventFormData({
                  eventType: "Band",
                  date: new Date().toISOString(),
                });
            }}
          >
            <div className="flex justify-center gap-2 items-center">
              <p>Add event</p>
              <HiPlus className="w-6 h-6" />
            </div>
          </Button>
          <Modal
            show={openModal2}
            onClose={() => setOpenModal2(false)}
            size="md"
          >
            <Modal.Header className="bg-slate-200 dark:bg-slate-800">
              Add new event
            </Modal.Header>
            <Modal.Body className="bg-white dark:bg-slate-900">
              <form
                className="flex flex-col gap-3"
                onSubmit={handleSubmitAddEvent}
              >
                <div>
                  <div className="mb-2 block">
                    <Label htmlFor="name" value="Event name" />
                  </div>
                  <TextInput
                    id="name"
                    type="text"
                    placeholder="Enter your event name"
                    onChange={handleChangeAddEvent}
                    required
                    shadow
                  />
                </div>
                <div>
                  <div className="mb-2 block">
                    <Label htmlFor="description" value="Event description" />
                  </div>
                  <TextInput
                    id="description"
                    type="text"
                    placeholder="Enter your event description"
                    onChange={handleChangeAddEvent}
                    required
                    shadow
                  />
                </div>
                <div>
                  <div className="mb-2 block">
                    <Label htmlFor="date" value="Event date" />
                  </div>
                  <Datepicker
                    onSelectedDateChanged={handleDatePickerChanged}
                    minDate={new Date()}
                    id="date"
                  />
                </div>
                <div>
                  <div className="mb-2 block">
                    <Label htmlFor="eventType" value="Event type" />
                  </div>
                  <Select
                    onChange={handleChangeAddEvent}
                    id="eventType"
                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-cyan-600 focus:border-cyan-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-cyan-600 dark:focus:border-cyan-600"
                  >
                    <option value="Band">Band</option>
                    <option value="Dj">Dj</option>
                    <option value="Other">Other</option>
                  </Select>
                </div>
                <Button type="submit" className="w-full">
                  Add event
                </Button>
              </form>
            </Modal.Body>
          </Modal>
        </div>
        <EventList
          events={events}
          deleteEvent={deleteEvent}
          editClick={handleEditEventClick}
        />
        <div className="flex flex-row justify-between mb-6">
          <h3 className="text-3xl font-bold">Comments</h3>
          <div className="flex justify-center gap-2 items-center">
            <p>{comments.length}</p>
            <FaComments className="w-6 h-6" />
          </div>
        </div>
        <div className="md:mt-9 overflow-scroll max-h-96">
          <CommentList comments={comments} />
        </div>
        <Modal show={openModal3} onClose={() => setOpenModal3(false)} size="md">
          <Modal.Header className="bg-slate-200 dark:bg-slate-800">
            Edit event details
          </Modal.Header>
          <Modal.Body className="bg-white dark:bg-slate-900">
            <form
              className="flex flex-col gap-3"
              onSubmit={handleEditEventSubmit}
            >
              <div>
                <div className="mb-2 block">
                  <Label htmlFor="name" value="Event name" />
                </div>
                <TextInput
                  id="name"
                  defaultValue={editEventFormData?.name}
                  type="text"
                  placeholder="Enter your event name"
                  onChange={handleEditEventChanged}
                  required
                  shadow
                />
              </div>
              <div>
                <div className="mb-2 block">
                  <Label htmlFor="description" value="Event description" />
                </div>
                <TextInput
                  id="description"
                  defaultValue={editEventFormData?.description}
                  type="text"
                  placeholder="Enter your event description"
                  onChange={handleEditEventChanged}
                  required
                  shadow
                />
              </div>
              <div>
                <div className="mb-2 block">
                  <Label htmlFor="date" value="Event date" />
                </div>
                <Datepicker
                  value={new Date(editEventFormData?.date).toDateString()}
                  minDate={new Date()}
                  onSelectedDateChanged={handleDatePickerChanged1}
                  id="date"
                />
              </div>
              <div>
                <div className="mb-2 block">
                  <Label htmlFor="eventType" value="Event type" />
                </div>
                <Select
                  onChange={handleEditEventChanged}
                  value={editEventFormData?.eventType}
                  id="eventType"
                  className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-cyan-600 focus:border-cyan-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-cyan-600 dark:focus:border-cyan-600"
                >
                  <option value="Band">Band</option>
                  <option value="Dj">Dj</option>
                  <option value="Other">Other</option>
                </Select>
              </div>
              <Button type="submit" className="w-full">
                Edit event
              </Button>
            </form>
          </Modal.Body>
        </Modal>
      </div>
      <PlaceFooter
        instagramUrl={placeData?.instagramURL}
        address={placeData?.address}
        phoneNumber={placeData?.phoneNumber}
        email={placeData?.email}
      />
    </div>
  );
}
