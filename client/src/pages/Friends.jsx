import {
  Alert,
  Avatar,
  Button,
  FileInput,
  Label,
  Spinner,
  TextInput,
} from "flowbite-react";
import React, { useRef, useState, useEffect } from "react";
import useAuth from "../hooks/useAuth";
import { Link } from "react-router-dom";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import useDebounce from "../hooks/useDebounce";
import { HiSearch, HiBan, HiPlus } from "react-icons/hi";

export default function Profile() {
  const axiosPrivate = useAxiosPrivate();
  const { auth, setAuth } = useAuth();
  const [users, setUsers] = useState([]);
  const [friends, setFriends] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const debouncedSearchValue = useDebounce(searchValue, 500);

  useEffect(() => {
    const getUsers = async () => {
      try {
        const response = await axiosPrivate.get(
          `/user/search/${debouncedSearchValue}`
        );
        setUsers(() => response.data);
        console.log(response.data);

        setIsLoading(false);
      } catch (err) {
        navigate("/logIn", { state: { from: location }, replace: true });
      }
    };

    debouncedSearchValue && getUsers();
  }, [debouncedSearchValue]);

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    const getFriends = async () => {
      try {
        const response = await axiosPrivate.get("/user/friend", {
          signal: controller.signal,
        });
        isMounted && setFriends(response.data);
        console.log(response.data);
      } catch (err) {
        console.error(err);
        navigate("/logIn", { state: { from: location }, replace: true });
      }
    };

    getFriends();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, []);

  const sendNotification = async (userName) => {
    try {
      const response = await axiosPrivate.post(
        "/notification",
        JSON.stringify({
          type: "friendRequest",
          text: `${auth.userName} sent you friend request`,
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
  const handleRemoveFriend = async (userName) => {
    try {
      await axiosPrivate.put(`user/removeFriend/${userName}`);
      setFriends((prev) => prev.filter((f) => f.userName != userName));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="m-3 mr-6 justify-center mt-20 sm:mt-24 sm:m-10 flex flex-col md:mt-28 md:flex-row lg:mx-24 lg:gap-24 xl:mx-36 2xl:mx-56 gap-16 ">
      <div className="flex-1">
        <Label value="Find new friends" className="text-3xl" />
        <TextInput
          type="search"
          id="search"
          className="mt-7 block w-64 text-gray-900 bg-gray-50 rounded-lg  border-gray-300 focus:ring-cyan-500 focus:border-cyan-500 dark:bg-gray-700  dark:placeholder-gray-400 dark:text-white dark:focus:border-cyan-500"
          placeholder="Search for new friends..."
          icon={HiSearch}
          onChange={(e) => {
            setSearchValue(e.target.value.trim());
            setIsLoading(true);
          }}
        />
        {searchValue != "" ? (
          !isLoading ? (
            users.length != 0 ? (
              <div className="max-w-lg space-y-3">
                {users.map((user, index) => (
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
                      size="sm"
                      disabled={false}
                      onClick={(e) => {
                        sendNotification(user.userName);
                        e.currentTarget.disabled = true;
                        e.currentTarget.classList.add("opacity-50");
                      }}
                    >
                      <div className="flex justify-center gap-1 items-center">
                        <HiPlus className="w-4 h-4" />
                        <p>send request</p>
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
                      className="w-10 h-10 text-gray-300 dark:text-gray-700 me-4"
                      aria-hidden="true"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M10 0a10 10 0 1 0 10 10A10.011 10.011 0 0 0 10 0Zm0 5a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm0 13a8.949 8.949 0 0 1-4.951-1.488A3.987 3.987 0 0 1 9 13h2a3.987 3.987 0 0 1 3.951 3.512A8.949 8.949 0 0 1 10 18Z" />
                    </svg>
                    <div>
                      <div className="h-2.5 bg-gray-300 rounded-full dark:bg-gray-600 w-24 mb-2.5"></div>
                      <div className="w-32 h-2 bg-gray-200 rounded-full dark:bg-gray-700"></div>
                    </div>
                  </div>
                  <div className="h-2.5 bg-gray-300 rounded-full dark:bg-gray-700 w-12"></div>
                </div>
              ))}
            </div>
          )
        ) : null}
      </div>
      <div className="max-w-lg space-y-3 flex-1">
        <Label value="Your friends" className="text-3xl" />
        {friends.map((friend, index) => (
          <div className="flex items-center justify-between pt-4" key={index}>
            <Avatar img={friend.imageUrl} className="justify-start" rounded>
              <div className="font-medium dark:text-white">
                <div>{friend.userName}</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  {friend.name} {friend.lastName}
                </div>
              </div>
            </Avatar>
            <Button
              size="sm"
              disabled={false}
              onClick={(e) => {
                handleRemoveFriend(friend.userName);
                e.currentTarget.disabled = true;
                e.currentTarget.classList.add("opacity-50");
              }}
            >
              <div className="flex justify-center gap-1 items-center">
                <HiBan className="w-4 h-4" />
                <p>remove</p>
              </div>
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
