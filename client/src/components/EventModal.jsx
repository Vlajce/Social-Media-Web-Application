import { useState, useEffect } from "react";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import {
  Button,
  Modal,
  Avatar,
  TextInput,
  Tooltip,
  Badge,
} from "flowbite-react";
import {
  HiSearch,
  HiPlus,
  HiUsers,
  HiQuestionMarkCircle,
} from "react-icons/hi";
import { MdSpeaker } from "react-icons/md";
import { FaGuitar } from "react-icons/fa";
import useDebounce from "../hooks/useDebounce";
import useAuth from "../hooks/useAuth";
import { useLocation, useNavigate } from "react-router-dom";

export default function EventModal({
  openEventModal,
  setOpenEventModal,
  currentEvent,
  setCurrentEvent,
}) {
  const axiosPrivate = useAxiosPrivate();
  const [isCallFriendsClicked, setIsCallFriendsClicked] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const debouncedSearchValue = useDebounce(searchValue, 500);
  const [isLoading, setIsLoading] = useState(false);
  const { auth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleCallFriends = () => {
    console.log(currentEvent);
    const getFriends = async () => {
      try {
        const response = await axiosPrivate.get("/user/friend");
        console.log(response.data);
        setCurrentEvent((prev) => ({
          ...prev,
          ["friends"]: response.data,
        }));
        setIsCallFriendsClicked(true);
        setIsLoading(false);
      } catch (error) {
        console.log(error);
      }
    };
    getFriends();
  };

  useEffect(() => {
    const getSearchedFriends = async () => {
      try {
        const response = await axiosPrivate.get(
          `/user/searchFriends/${debouncedSearchValue}`
        );
        setCurrentEvent((prev) => ({ ...prev, friends: response.data }));
        console.log(response.data);

        setIsLoading(false);
      } catch (err) {
        navigate("/logIn", { state: { from: location }, replace: true });
      }
    };

    debouncedSearchValue && getSearchedFriends();
  }, [debouncedSearchValue]);

  const sendNotification = async (userName) => {
    try {
      const response = await axiosPrivate.post(
        "/notification",
        JSON.stringify({
          type: "eventInvite",
          text: `${auth.userName} invited you to `,
          eventId: currentEvent.id,
          userNames: [userName],
        }),
        {
          headers: { "Content-Type": "application/json" },
        }
      );

      await auth.connection.invoke("SendNotificationToUsers", {
        notification: response.data,
        userNames: [userName],
      });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <Modal
      className="pt-32 md:pt-0"
      dismissible
      show={openEventModal}
      onClose={() => {
        setIsCallFriendsClicked(false);
        setOpenEventModal(false);
        setSearchValue("");
      }}
      size="lg"
    >
      <Modal.Header className="border-0 pt-3 pb-2">
        <div className="flex flex-row items-center gap-1 mt-1">
          <HiUsers className="w-5 h-5" />
          <Avatar
            img={currentEvent.image}
            alt=""
            rounded
            size="xl"
            className="absolute cursor-pointer -top-20 left-1/3"
            onClick={() =>
              !auth.roles.includes("Manager") &&
              location.pathname !== `/place/${currentEvent.placeId}` &&
              navigate(`place/${currentEvent.placeId}`)
            }
          />
          <p className="text-md">{currentEvent.interestedCount}</p>
        </div>
      </Modal.Header>
      <Modal.Body>
        <h5 className="text-2xl mb-2 font-bold tracking-tight">
          {currentEvent.name}
        </h5>
        <div className="flex flex-row gap-10 items-center justify-between">
          <p className="text-base leading-relaxed text-gray-500 dark:text-gray-400">
            {currentEvent.description}
          </p>
          <Tooltip content={currentEvent.eventType} animation="duration-300">
            <Badge
              icon={
                currentEvent.eventType == "Band"
                  ? FaGuitar
                  : currentEvent.eventType == "Dj"
                  ? MdSpeaker
                  : HiQuestionMarkCircle
              }
              color={
                currentEvent.eventType == "Band"
                  ? "failure"
                  : currentEvent.eventType == "Dj"
                  ? "warning"
                  : "cyan"
              }
              size="lg"
              className="mr-2 p-3"
            />
          </Tooltip>
        </div>
        <div className="mt-7 flex flex-row justify-between items-center">
          <div className="flex flex-row items-center mb-2 gap-2">
            <Avatar.Group>
              {currentEvent.interestedFriends
                .slice(0, 2)
                .map((interestedFriend) => (
                  <Avatar
                    key={interestedFriend.userName}
                    img={interestedFriend.imageUrl}
                    size="sm"
                    rounded
                    stacked
                  />
                ))}
              {currentEvent.interestedFriends.length - 2 > 0 && (
                <Avatar.Counter
                  as="div"
                  className="size-8"
                  total={currentEvent.interestedFriends.length - 2}
                  href="#"
                />
              )}
            </Avatar.Group>
            {currentEvent.interestedFriends.length != 0 && (
              <div className="text-sm font-thin">
                {new String(currentEvent.interestedFriends[0].userName).concat(
                  currentEvent.interestedFriends.length - 1
                    ? ` and ${
                        currentEvent.interestedFriends.length - 1
                      } others are interested`
                    : " is intereseted"
                )}
              </div>
            )}
          </div>
          <Button
            size="sm"
            onClick={() =>
              !isCallFriendsClicked
                ? handleCallFriends()
                : (setIsCallFriendsClicked(false), setSearchValue(""))
            }
          >
            {isCallFriendsClicked ? "Close" : "Call friends"}
          </Button>
        </div>
        {isCallFriendsClicked && (
          <div>
            <TextInput
              type="search"
              id="search"
              className="mt-5 mb-3 block w-64 text-gray-900 bg-gray-50 rounded-lg  border-gray-300 focus:ring-cyan-500 focus:border-cyan-500 dark:bg-gray-700  dark:placeholder-gray-400 dark:text-white dark:focus:border-cyan-500"
              placeholder="Search for friends..."
              icon={HiSearch}
              onChange={(e) => {
                console.log(e.target.value.trim().length);
                if (e.target.value.trim().length != 0)
                  setSearchValue(e.target.value.trim());
                else handleCallFriends();
                setIsLoading(true);
              }}
            />
            {console.log(currentEvent.friends)}
            {!isLoading ? (
              currentEvent.friends.length != 0 ? (
                <div className="max-w-lg space-y-3 max-h-56 overflow-scroll">
                  {currentEvent.friends.map((user, index) => (
                    <div
                      className="flex items-center justify-between pt-4"
                      key={index}
                    >
                      <Avatar
                        img={user.imageUrl}
                        className="justify-start"
                        rounded
                      >
                        <div className="font-medium dark:text-white">
                          <div>{user.userName}</div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {user.name} {user.lastName}
                          </div>
                        </div>
                      </Avatar>
                      <Button
                        size="xs"
                        disabled={false}
                        onClick={(e) => {
                          sendNotification(user.userName);
                          e.currentTarget.disabled = true;
                          e.currentTarget.classList.add("opacity-50");
                        }}
                      >
                        <div className="flex justify-center gap-1 items-center">
                          <HiPlus className="w-4 h-4" />
                          <p>invite</p>
                        </div>
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="m-6">No matching results</div>
              )
            ) : (
              <div className="max-w-lg space-y-3  animate-pulse">
                {[...Array(4)].map((_, index) => (
                  <div
                    className="flex items-center justify-between pt-4"
                    key={index}
                  >
                    <div className="flex items-center ">
                      <svg
                        className="w-10 h-10 text-gray-300 dark:text-gray-600 me-4"
                        aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M10 0a10 10 0 1 0 10 10A10.011 10.011 0 0 0 10 0Zm0 5a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm0 13a8.949 8.949 0 0 1-4.951-1.488A3.987 3.987 0 0 1 9 13h2a3.987 3.987 0 0 1 3.951 3.512A8.949 8.949 0 0 1 10 18Z" />
                      </svg>
                      <div>
                        <div className="h-2.5 bg-gray-300 rounded-full dark:bg-gray-600 w-24 mb-2.5"></div>
                        <div className="w-32 h-2 bg-gray-200 rounded-full dark:bg-gray-600"></div>
                      </div>
                    </div>
                    <div className="h-2.5 bg-gray-300 rounded-full dark:bg-gray-600 w-12"></div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
}
