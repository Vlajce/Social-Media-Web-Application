import {
  Avatar,
  Button,
  DarkThemeToggle,
  Dropdown,
  Navbar,
} from "flowbite-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import useLogout from "../hooks/useLogout";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import notificationSound from "../assets/iphone_sound.mp3";
import useSound from "use-sound";
import EventModal from "./EventModal";
import {
  HiX,
  HiCheck,
  HiBell,
  HiUserGroup,
  HiUser,
  HiLogout,
  HiHome,
} from "react-icons/hi";

export default function Header() {
  const path = useLocation().pathname;
  const location = useLocation();
  const navigate = useNavigate();
  const axiosPrivate = useAxiosPrivate();
  const [playSound] = useSound(notificationSound);
  const { auth } = useAuth();
  const logout = useLogout();
  const [notifications, setNotifications] = useState([]);

  const [openEventModal, setOpenEventModal] = useState(false);
  const [currentEvent, setCurrentEvent] = useState({
    interestedFriends: [],
    friends: [],
  });

  useEffect(() => {
    if (auth.connection != undefined) {
      let isMounted = true;
      let icon = document.getElementById("notificationIcon");
      const controller = new AbortController();
      const getNotifications = async () => {
        try {
          const response = await axiosPrivate.get("/notification", {
            signal: controller.signal,
          });
          isMounted && setNotifications(() => response.data);
        } catch (err) {
          console.error(err);
          navigate("/logIn", { state: { from: location }, replace: true });
        }
      };

      getNotifications();
      auth.connection.on("ReceiveNotification", (notification) => {
        if (notification.createdBy.userName != auth.userName) {
          console.log(notification);
          setNotifications((prev) => [...prev, notification]);
          icon.replaceWith(icon);
          playSound();
        }
      });

      return () => {
        isMounted = false;
        auth.connection.off("ReceiveNotification");
        controller.abort();
      };
    }
  }, [auth]);

  const handleResponse = async (receiver, type, isAccepted) => {
    console.log(receiver, type);
    let text = `${auth.userName} ${isAccepted} your `;
    if (type == "eventInvite") text += "invitation";
    else {
      text += "friend request";
      try {
        const response = await axiosPrivate.put(`user/addFriend/${receiver}`);
        console.log(response.data);
      } catch (err) {
        console.error(err);
      }
    }
    try {
      const response = await axiosPrivate.post(
        "/notification",
        JSON.stringify({
          type: "response",
          text: text,
          userNames: [receiver],
        }),
        {
          headers: { "Content-Type": "application/json" },
        }
      );

      await auth.connection.invoke("SendNotificationToUsers", {
        notification: response.data,
        userNames: [receiver],
      });
    } catch (err) {
      console.error(err);
      navigate("/logIn", { state: { from: location }, replace: true });
    }
  };

  const handleReadNotification = async (id) => {
    try {
      const response = await axiosPrivate.put(`/notification/${id}`);
      setNotifications((prev) => prev.filter((n) => n.id != id));
    } catch (err) {
      console.error(err);
      navigate("/logIn", { state: { from: location }, replace: true });
    }
  };
  //console.log(auth.image?.url);
  const roleDefaultRoute = auth.roles?.includes("User")
    ? "/"
    : auth.roles?.includes("Manager")
    ? "/managerDashboard"
    : "/adminDashboard";

  const handleLogout = async (e) => {
    await logout();
    navigate("/logIn");
  };

  const handleOpenModal = (event) => {
    console.log(event.place);
    const getInterestedFriends = async () => {
      try {
        const response = await axiosPrivate.get(
          `/event/interestedFriends/${event.id}`
        );
        setCurrentEvent(() => ({
          ...event,
          placeId: event.place.id,
          image: event.place.logoUrl,
          interestedCount: event.interestedUsers,
          interestedFriends: response.data,
        }));
      } catch (error) {
        console.log(error);
      }
    };
    getInterestedFriends();
    setOpenEventModal(true);
  };

  return (
    <div>
      <Navbar fluid rounded className="header">
        <Link
          to={roleDefaultRoute}
          className="self-center whitespace-nowrap text-xl font-bold dark:text-white text-slate-700 "
        >
          <span className="text-white bg-cyan-600 rounded-md px-2 py-1 mr-0.5">
            Grad
          </span>
          Nocu
        </Link>
        <div className="flex md:order-2 gap-2">
          {!auth.userName ? (
            <div className="flex gap-2">
              <Link to="/logIn">
                <Button outline>Log In</Button>
              </Link>
              <Dropdown label="Sign Up" arrowIcon={false}>
                <Dropdown.Item icon={HiUser} as={Link} to="/signUpUser">
                  User
                </Dropdown.Item>
                <Dropdown.Item icon={HiHome} as={Link} to="/signUpMenager">
                  Manager
                </Dropdown.Item>
              </Dropdown>
            </div>
          ) : (
            <Dropdown
              arrowIcon={false}
              inline
              label={
                <div className="flex gap-2">
                  <div className=" text-right font-medium dark:text-white hidden sm:block">
                    <div>{`${auth.name} ${auth.lastName}`}</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {auth.email}
                    </div>
                  </div>
                  <Avatar alt="User settings" img={auth.image?.url} rounded />
                </div>
              }
            >
              <Dropdown.Header className="sm:hidden">
                <span className="block text-sm">{`${auth.name} ${auth.lastName}`}</span>
                <span className="block truncate text-sm font-medium">
                  {auth.email}
                </span>
              </Dropdown.Header>
              <Dropdown.Item icon={HiUser} as={Link} to="/profile">
                Profile
              </Dropdown.Item>
              {auth.roles?.includes("User") && (
                <Dropdown.Item icon={HiUserGroup} as={Link} to="/friends">
                  Friends
                </Dropdown.Item>
              )}
              <Dropdown.Divider />
              <Dropdown.Item icon={HiLogout} onClick={handleLogout}>
                Log out
              </Dropdown.Item>
            </Dropdown>
          )}

          <DarkThemeToggle />
          {auth.userName && (
            <Dropdown
              dismissOnClick={false}
              arrowIcon={false}
              inline
              label={
                <button className="relative w-10 h-11 flex justify-center items-center hover:bg-gray-100 dark:hover:bg-gray-700 hover:rounded-lg focus:outline-none focus:ring-4 focus:ring-gray-200 focus:rounded-lg dark:focus:ring-gray-700">
                  <HiBell
                    id="notificationIcon"
                    className="animate-wiggle size-5 text-gray-500 dark:text-gray-400 "
                  ></HiBell>
                  {notifications.length != 0 && (
                    <div className=" size-2 rounded-3xl absolute top-2 left-6 bg-cyan-500">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 right-px opacity-75"></span>
                    </div>
                  )}
                </button>
              }
            >
              {notifications.map((notification, index) => {
                return (
                  <Dropdown.Item
                    as="div"
                    key={index}
                    className="gap-2 flex justify-between"
                    onClick={() =>
                      notification.type == "response" ||
                      notification.type == "eventNotification"
                        ? handleReadNotification(notification.id)
                        : null
                    }
                  >
                    <div className="flex flex-row items-center gap-2">
                      <Avatar
                        size="sm"
                        alt="User settings"
                        img={
                          notification.type == "eventNotification"
                            ? notification.event.place.logoUrl
                            : notification.createdBy.imageUrl
                        }
                        rounded
                      />
                      <p>
                        {notification.text}
                        {notification.type == "eventInvite" ||
                        notification.type == "eventNotification" ? (
                          <span
                            className="text-cyan-600 hover:cursor-pointer hover:underline"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenModal(notification.event);
                            }}
                          >
                            {notification.event.name}
                          </span>
                        ) : null}
                      </p>
                    </div>
                    {(notification.type == "eventInvite" ||
                      notification.type == "friendRequest") && (
                      <div className="flex flex-row ">
                        <Button
                          className="mr-2"
                          size="xs"
                          onClick={() => {
                            handleResponse(
                              notification.createdBy.userName,
                              notification.type,
                              "accepted"
                            );
                            handleReadNotification(notification.id);
                          }}
                        >
                          <HiCheck />
                        </Button>
                        <Button
                          val
                          size="xs"
                          onClick={() => {
                            handleResponse(
                              notification.createdBy.userName,
                              notification.type,
                              "rejected"
                            );
                            handleReadNotification(notification.id);
                          }}
                        >
                          <HiX />
                        </Button>
                      </div>
                    )}
                  </Dropdown.Item>
                );
              })}
            </Dropdown>
          )}
          <Navbar.Toggle />
        </div>
        <Navbar.Collapse>
          {auth.roles?.includes("User") && (
            <Navbar.Link active={path === "/"} as="div">
              <Link to="/">Home</Link>
            </Navbar.Link>
          )}
          {(auth.roles?.includes("Manager") ||
            auth.roles?.includes("Admin")) && (
            <Navbar.Link
              active={
                path === "/managerDashboard" || path === "/adminDashboard"
              }
              as="div"
            >
              <Link
                to={
                  auth.roles?.includes("Manager")
                    ? "/managerDashboard"
                    : "/adminDashboard"
                }
              >
                Dashboard
              </Link>
            </Navbar.Link>
          )}
        </Navbar.Collapse>
      </Navbar>
      <EventModal
        openEventModal={openEventModal}
        setOpenEventModal={setOpenEventModal}
        currentEvent={currentEvent}
        setCurrentEvent={setCurrentEvent}
      />
    </div>
  );
}
