import {
  Alert,
  Avatar,
  Button,
  FileInput,
  Label,
  Spinner,
  TextInput,
} from "flowbite-react";
import React, { useRef, useState } from "react";
import useAuth from "../hooks/useAuth";
import { Link } from "react-router-dom";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import { HiInformationCircle } from "react-icons/hi";
import axios from "../api/axios";

export default function Profile() {
  const axiosPrivate = useAxiosPrivate();
  const { auth, setAuth } = useAuth();
  const imagePickerRef = useRef();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessege, setErrorMessege] = useState(null);
  const [successfullUpdate, setSuccessfullUpdate] = useState(false);
  const [successfullImageUpdate, setSuccessfullImageUpdate] = useState(false);
  const [formData, setFormData] = useState({
    userName: auth.userName,
    name: auth.name,
    lastName: auth.lastName,
    email: auth.email,
  });
  const [imageData, setImageData] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value.trim() });
    setErrorMessege(null);
    setSuccessfullUpdate(false);
  };

  const handleImageChange = (e) => {
    setImageData(e.target.files[0]);
    setSuccessfullImageUpdate(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log(imageData);
    console.log(formData);
    setIsLoading(true);
    try {
      if (imageData !== null) {
        const data = new FormData();
        data.set("image", imageData);

        const imageResponse = await axiosPrivate.put(
          "/image/addUserImage",
          data,
          {
            headers: { "Content-Type": "multipart/form-data" },
          }
        );
        setAuth({ ...auth, ["image"]: imageResponse.data });
        setSuccessfullImageUpdate(true);
      }
      const response = await axiosPrivate.put(
        "/user",
        JSON.stringify(formData),
        {
          headers: { "Content-Type": "application/json" },
        }
      );

      console.log(response);

      setAuth(response.data);
      setSuccessfullUpdate(true);
    } catch (error) {
      if (error.response.data[0].description)
        setErrorMessege(error.response.data[0].description);
      else setErrorMessege(error.response.data[0]);
    } finally {
      setIsLoading(false);
    }
  };

  const removeProfileImage = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await axiosPrivate.delete(`/image/${auth.image?.id}`);
      setAuth({ ...auth, ["image"]: null });
      setImageData(null);
      setSuccessfullImageUpdate(false);
      setSuccessfullUpdate(false);
    } catch (error) {
      setErrorMessege(error.response.data);
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="mx-10 mt-24">
      <div className="max-w-md mx-auto my-10 ">
        <FileInput
          required
          className="hidden"
          id="image"
          name="image"
          onChange={handleImageChange}
          ref={imagePickerRef}
        />
        <div className="flex justify-center">
          <Avatar
            onClick={() => imagePickerRef.current.click()}
            img={
              imageData !== null
                ? URL.createObjectURL(imageData)
                : auth.image?.url
            }
            alt={imageData == null ? "" : ImageData.name}
            size="xl"
            className="cursor-pointer shadow-lg shadow-slate-500 rounded-full dark:shadow-slate-800"
            rounded
          />
        </div>
        {auth.image && (
          <Button
            className="mx-auto mt-5"
            onClick={removeProfileImage}
            disabled={isLoading}
          >
            Remove image
          </Button>
        )}

        <form className="flex flex-col gap-3 py-3" onSubmit={handleSubmit}>
          <div>
            <div className="mb-2 block">
              <Label htmlFor="userName" value="Your username" />
            </div>
            <TextInput
              id="userName"
              defaultValue={auth.userName}
              type="text"
              placeholder="Enter new username"
              onChange={handleChange}
              required
              shadow
            />
          </div>
          <div>
            <div className="mb-2 block">
              <Label htmlFor="name" value="Your name" />
            </div>
            <TextInput
              defaultValue={auth.name}
              id="name"
              type="text"
              placeholder="Enter new name"
              onChange={handleChange}
              required
              shadow
            />
          </div>
          <div>
            <div className="mb-2 block">
              <Label htmlFor="lastName" value="Your lastname" />
            </div>
            <TextInput
              defaultValue={auth.lastName}
              id="lastName"
              type="text"
              placeholder="Enter new lastname"
              onChange={handleChange}
              required
              shadow
            />
          </div>
          <div>
            <div className="mb-2 block">
              <Label htmlFor="email" value="Your email" />
            </div>
            <TextInput
              defaultValue={auth.email}
              id="email"
              type="email"
              placeholder="new.email@mail.com"
              onChange={handleChange}
              required
              shadow
            />
          </div>
          <Button type="submit" className="mt-2" disabled={isLoading}>
            {isLoading && (
              <Spinner aria-label="Spinner button example" size="sm" />
            )}
            <span className={isLoading ? "pl-3" : ""}>
              {isLoading ? "Loading..." : "Update profile"}
            </span>
          </Button>
          {errorMessege && (
            <Alert color="failure" icon={HiInformationCircle}>
              <span className="font-medium">Info alert!</span> {errorMessege}
            </Alert>
          )}
          {successfullUpdate && (
            <Alert color="success" icon={HiInformationCircle}>
              <span className="font-medium">Info alert!</span> Your profile has
              been updated successfully!
            </Alert>
          )}
          {successfullImageUpdate && (
            <Alert color="success" icon={HiInformationCircle}>
              <span className="font-medium">Info alert!</span> Your profile
              image has been updated successfully!
            </Alert>
          )}
        </form>
      </div>
    </div>
  );
}
