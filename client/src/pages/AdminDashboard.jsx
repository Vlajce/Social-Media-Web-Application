import React, { useEffect, useState } from "react";
import {
  Table,
  Modal,
  Button,
  Avatar,
  Tooltip,
  Rating,
  Badge,
  Alert,
  Toast,
} from "flowbite-react";
import { HiX, HiOutlineExclamationCircle, HiCheck } from "react-icons/hi";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import useScreenSize from "../hooks/useScreenSize";
import { Link } from "react-router-dom";

export default function AdminDashboard() {
  const [places, setPlaces] = useState([]);
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [itemTypeToDelete, setItemTypeToDelete] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [showAlert, setShowAlert] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [approvedPlaces, setApprovedPlaces] = useState([]);

  const screenSize = useScreenSize();
  const axiosPrivate = useAxiosPrivate();

  useEffect(() => {
    const getUsers = async () => {
      try {
        const userInfo = await axiosPrivate.get(`/user`);
        console.log(userInfo.data);
        setUsers(userInfo.data);
      } catch (error) {
        console.log(error);
      }
    };
    const getPlaces = async () => {
      try {
        const placeInfo = await axiosPrivate.get(`/place`);
        console.log(placeInfo.data);
        setPlaces(placeInfo.data);
        const approved = placeInfo.data
          .filter((place) => place.approved)
          .map((place) => place.id);
        setApprovedPlaces(approved);
      } catch (error) {
        console.log(error);
      }
    };
    getUsers();
    getPlaces();
  }, []);

  const deleteItem = async () => {
    try {
      console.log(itemToDelete);
      console.log(itemTypeToDelete);
      if (itemTypeToDelete === "user") {
        await axiosPrivate.delete(`/user/${itemToDelete}`);
        setUsers(users.filter((u) => u.userName !== itemToDelete));
      } else if (itemTypeToDelete === "place") {
        await axiosPrivate.delete(`/place/${itemToDelete}`);
        setPlaces(places.filter((p) => p.id !== itemToDelete));
      }
      setShowModal(false);
    } catch (error) {
      console.log(error.response?.data || error.message);
    }
  };

  const handleApprove = async (place) => {
    try {
      setApprovedPlaces([...approvedPlaces, place.id]);
      await axiosPrivate.put(`place/approve/${place.id}`);
      await axiosPrivate.post(`user/sendEmail/${place.id}/${true}`);
    } catch (error) {
      console.log(error.response?.data || error.message);
    }
  };

  const handleDismiss = async (place) => {
    try {
      const placeId = place.id;
      setPlaces(places.filter((p) => p.id !== placeId));
      await axiosPrivate.post(`user/sendEmail/${place.id}/${false}`);
      await axiosPrivate.delete(`/place/${place.id}`);
    } catch (error) {
      console.log(error.response?.data || error.message);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen py-14">
      {users.length > 0 ? (
        <div className="w-full lg:w-1/3 flex flex-col items-center justify-start p-4">
          <h1 className="text-center mb-4 font-semibold text-4xl">Users</h1>
          <div className="overflow-x-auto">
            <Table hoverable>
              <Table.Head className="text-center">
                <Table.HeadCell>User</Table.HeadCell>
                <Table.HeadCell>UserName</Table.HeadCell>
                <Table.HeadCell>Delete</Table.HeadCell>
              </Table.Head>
              {users.map((user) => (
                <Table.Body className="divide-y" key={user.userName}>
                  <Table.Row className="bg-white dark:border-gray-700 dark:bg-gray-900   text-center">
                    <Table.Cell className="whitespace-nowrap font-medium text-gray-900 dark:text-white">
                      <Link to={`/profile`}>
                        <Avatar alt="User image" img={user.imageUrl} rounded />
                      </Link>
                    </Table.Cell>
                    <Table.Cell className="text-center text-gray-700 dark:text-slate-300">
                      {user.userName}
                    </Table.Cell>
                    <Table.Cell className="flex justify-center">
                      <HiX
                        className="box-content p-2 hover:cursor-pointer w-6 h-6 lg:w-7 lg:h-7 text-red-500"
                        onClick={() => {
                          setItemToDelete(user.userName);
                          setItemTypeToDelete("user");
                          setShowModal(true);
                        }}
                      />
                    </Table.Cell>
                  </Table.Row>
                </Table.Body>
              ))}
            </Table>
          </div>
        </div>
      ) : (
        <div className="w-full lg:w-1/2 flex flex-col items-center justify-start p-4">
          <p className="text-3xl font-semibold py-10">
            No users to display at the moment.
          </p>
        </div>
      )}
      {places.length > 0 ? (
        <div className="w-full lg:w-2/3 flex flex-col items-center justify-start p-4 lg:pl-0 relative">
          <h1 className="text-center mb-4 font-semibold text-4xl">Places</h1>
          <div className="overflow-x-auto">
            <Table hoverable>
              <Table.Head className="text-center">
                <Table.HeadCell>Logo</Table.HeadCell>
                <Table.HeadCell>Name</Table.HeadCell>
                <Table.HeadCell>Type</Table.HeadCell>
                <Table.HeadCell>Rating</Table.HeadCell>
                <Table.HeadCell>Approved</Table.HeadCell>
                <Table.HeadCell>Delete</Table.HeadCell>
              </Table.Head>
              {places.map((place) => (
                <Table.Body className="divide-y" key={place.id}>
                  <Table.Row className="bg-white dark:border-gray-700 dark:bg-gray-900">
                    <Table.Cell className="whitespace-nowrap font-medium text-gray-900 dark:text-white">
                      {place.images
                        .filter((image) => image.isLogo)
                        .map((image) => (
                          <Avatar
                            img={image.url}
                            alt="Place image"
                            rounded
                            key={image.id}
                          />
                        ))}
                    </Table.Cell>
                    <Table.Cell className="text-center text-gray-700 dark:text-slate-300">
                      {place.name}
                    </Table.Cell>
                    <Table.Cell className="text-center text-gray-700 dark:text-slate-300">
                      {place.type}
                    </Table.Cell>
                    <Table.Cell>
                      <Tooltip
                        content={place.averageRating}
                        className="text-sm"
                        animation="duration-300"
                      >
                        <Rating
                          className="bg-slate-800 bg-opacity-35 p-2 rounded-lg"
                          size={screenSize.width > 800 ? "sm" : "xs"}
                        >
                          <Rating.Star filled={place.averageRating > 0} />
                          <Rating.Star filled={place.averageRating > 1} />
                          <Rating.Star filled={place.averageRating > 2} />
                          <Rating.Star filled={place.averageRating > 3} />
                          <Rating.Star filled={place.averageRating > 4} />
                        </Rating>
                      </Tooltip>
                    </Table.Cell>
                    <Table.Cell>
                      <div className="flex flex-wrap gap-2 justify-center">
                        {approvedPlaces.includes(place.id) ? (
                          <Badge
                            className="w-5 h-5 md:w-6 md:h-6 lg:w-7 lg:h-7 flex items-center justify-center"
                            color="info"
                            size="sm"
                            icon={HiCheck}
                            onClick={() => {
                              setShowAlert(true);
                              setTimeout(() => {
                                setShowAlert(false);
                              }, 3000);
                            }}
                          />
                        ) : (
                          <div className="flex items-center justify-center space-x-2">
                            <Badge
                              className="cursor-pointer w-5 h-5 md:w-6 md:h-6 lg:w-7 lg:h-7 flex items-center justify-center"
                              color="gray"
                              size="sm"
                              icon={HiCheck}
                              onClick={() => {
                                handleApprove(place);
                                setShowToast(true);
                                setTimeout(() => {
                                  setShowToast(false);
                                }, 3000);
                              }}
                            />
                            <svg
                              onClick={() => {
                                handleDismiss(place);
                              }}
                              className="w-5 h-5 md:w-6 md:h-6 lg:w-7 lg:h-7 text-red-500 dark:text-red-500 cursor-pointer"
                              aria-hidden="true"
                              xmlns="http://www.w3.org/2000/svg"
                              width="24"
                              height="24"
                              fill="none"
                              viewBox="0 0 24 24"
                            >
                              <path
                                stroke="currentColor"
                                strokeLinecap="round"
                                strokeWidth="2"
                                d="m6 6 12 12m3-6a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                              />
                            </svg>
                          </div>
                        )}
                      </div>
                    </Table.Cell>

                    <Table.Cell>
                      <HiX
                        className="box-content p-2 cursor-pointer w-5 h-5 md:w-6 md:h-6 lg:w-7 lg:h-7 text-red-500"
                        onClick={() => {
                          setItemTypeToDelete("place");
                          setItemToDelete(place.id);
                          setShowModal(true);
                        }}
                      />
                    </Table.Cell>
                  </Table.Row>
                </Table.Body>
              ))}
            </Table>
            {showAlert && (
              <Alert
                className="absolute top-2 left-1/2 transform -translate-x-1/2 z-10 w-4/5 max-w-xs p-4"
                color="info"
                onDismiss={() => setShowAlert(false)}
              >
                <span className="font-medium">Info alert!</span> Place is
                already approved.
              </Alert>
            )}
            {showToast && (
              <Toast className="absolute top-2 left-1/3 z-10 w-4/5 max-w-xs p-4">
                <div
                  onDismiss={() => setShowToast(false)}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-green-100 text-green-500 dark:bg-green-800 dark:text-green-200"
                >
                  <HiCheck className="h-5 w-5" />
                </div>
                <div className="ml-3 text-sm font-normal">Place approved!</div>
                <Toast.Toggle />
              </Toast>
            )}
          </div>
        </div>
      ) : (
        <div className="w-full lg:w-1/2 flex flex-col items-center justify-start p-4">
          <p className="text-3xl font-semibold py-10">
            No places to display at the moment.
          </p>
        </div>
      )}
      <Modal
        show={showModal}
        onClose={() => setShowModal(false)}
        popup
        size="md"
      >
        <Modal.Header />
        <Modal.Body>
          <div className="text-center">
            <HiOutlineExclamationCircle className="h-14 w-14 text-gray-400 dark:text-gray-200 mb-4 mx-auto" />
            <h3 className="mb-5 text-lg text-gray-500 dark:text-gray-400">
              {itemTypeToDelete === "user"
                ? "Are you sure you want to delete this user?"
                : "Are you sure you want to delete this place?"}
            </h3>
            <div className="flex justify-center gap-4">
              <Button color="failure" onClick={deleteItem}>
                Yes, I'm sure
              </Button>
              <Button color="gray" onClick={() => setShowModal(false)}>
                No, cancel
              </Button>
            </div>
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
}
