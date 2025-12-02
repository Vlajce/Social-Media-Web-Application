import {
  Alert,
  Button,
  Label,
  Spinner,
  TextInput,
  FileInput,
  Textarea,
  Avatar,
  Select,
} from "flowbite-react";
import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "../api/axios";
import signUpImage from "../assets/signUpImage.jpg";
import { HiInformationCircle } from "react-icons/hi";

const SIGN_UP_MANAGER_URL = "/user/registerManager";

export default function SignUpMenager() {
  const [images, setImages] = useState([]);
  const fileInputRef = useRef(null);

  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    type: "Club",
    openingTime: "00:00",
    closingTime: "00:00",
    phoneNumber: "",
    instagramURL: "",
    logo: null,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessege, setErrorMessege] = useState(null);

  const onFileSelect = (e) => {
    const files = e.target.files;
    if (files.lenght === 0) return;
    for (let i = 0; i < files.length; i++) {
      if (!images.some((img) => img.name === files[i].name)) {
        setImages((prev) => [
          ...prev,
          {
            file: files[i],
            name: files[i].name,
            url: URL.createObjectURL(files[i]),
          },
        ]);
      }
    }
    setErrorMessege(null);
  };

  const deleteImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setErrorMessege(null);
  };

  const onDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  };

  const onDrop = (e) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    console.log(files);
    for (let i = 0; i < files.length; i++) {
      if (!images.some((img) => img.name === files[i].name)) {
        setImages((prev) => [
          ...prev,
          {
            file: files[i],
            name: files[i].name,
            url: URL.createObjectURL(files[i]),
          },
        ]);
      }
    }
    setErrorMessege(null);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value.trim() });
    setErrorMessege(null);
    console.log(formData);
  };

  const handleLogoChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.files[0] });
    setErrorMessege(null);
    console.log(formData);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    const keys = Object.keys(formData);
    keys.forEach((k) => data.set(k, formData[k]));
    images.map((i) => data.append("images", i.file));

    setIsLoading(true);
    try {
      await axios.post(SIGN_UP_MANAGER_URL, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      navigate("/logIn");
    } catch (error) {
      if (error.response.data[0].description)
        setErrorMessege(error.response.data[0].description);
      else setErrorMessege(error.response.data[0]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center gap-24 2xl:gap-40 m-14 mt-28 2xl:m-28 2xl:mt-32">
      <img
        src={signUpImage}
        alt="sign up image"
        className="rounded-lg max-w-md shadow-lg shadow-slate-700 dark:shadow-slate-800 hidden xl:block mb-10"
      />
      <div>
        <h1 className="self-center whitespace-nowrap text-3xl font-bold text-slate-700 dark:text-white text-center">
          <span className="text-white bg-cyan-600 rounded-md px-2 py-1 mr-0.5">
            Grad
          </span>
          Nocu
        </h1>
        <p className="text-slate-500  dark:text-slate-400 text-center mt-4">
          Sign up to post new events in your place <br />
          and connect with new costomers
        </p>
        <form className="py-5 sm:min-w-96" onSubmit={handleSubmit}>
          <div className="flex gap-8 flex-wrap justify-center">
            <div className="flex flex-col gap-3 min-w-52 flex-1">
              <div>
                <div className="mb-2 block">
                  <Label htmlFor="userName" value="Your username" />
                </div>
                <TextInput
                  id="userName"
                  type="text"
                  placeholder="Enter your username"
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
                  id="managerName"
                  type="text"
                  placeholder="Enter your name"
                  onChange={handleChange}
                  required
                  shadow
                />
              </div>
              <div>
                <div className="mb-2 block">
                  <Label htmlFor="managerLastName" value="Your lastname" />
                </div>
                <TextInput
                  id="managerLastName"
                  type="text"
                  placeholder="Enter your lastname"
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
                  id="email"
                  type="email"
                  placeholder="name@mail.com"
                  onChange={handleChange}
                  required
                  shadow
                />
              </div>
              <div>
                <div className="mb-2 block">
                  <Label htmlFor="password" value="Your password" />
                </div>
                <TextInput
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  onChange={handleChange}
                  required
                  shadow
                />
              </div>
              <div>
                <div className="mb-2 block">
                  <Label htmlFor="placeName" value="Place name" />
                </div>
                <TextInput
                  id="placeName"
                  type="text"
                  placeholder="Enter your place name"
                  onChange={handleChange}
                  required
                  shadow
                />
              </div>
              <div>
                <div className="mb-2 block">
                  <Label htmlFor="description" value="Place description" />
                </div>
                <Textarea
                  id="description"
                  type="text"
                  placeholder="Enter your place description"
                  className="h-32"
                  onChange={handleChange}
                  required
                  shadow
                />
              </div>
              <div>
                <div className="mb-2 block">
                  <Label htmlFor="address" value="Place address" />
                </div>
                <TextInput
                  id="address"
                  type="text"
                  placeholder="Enter your place address"
                  onChange={handleChange}
                  required
                  shadow
                />
              </div>
            </div>
            <div className="flex flex-col gap-3 min-w-72 flex-1">
              <div>
                <div className="mb-2 block">
                  <Label htmlFor="type" value="Place type" />
                </div>
                <Select
                  id="type"
                  onChange={handleChange}
                  className="bg-gray-50 border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-cyan-600 focus:border-cyan-600 block w-full dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-cyan-600 dark:focus:border-cyan-600"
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
                      type="time"
                      id="openingTime"
                      className="bg-gray-50 border leading-none border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-cyan-600 focus:border-cyan-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white focus:ring-cyan-600 focus:border-cyan-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-cyan-600 dark:focus:border-cyan-600"
                      defaultValue="00:00"
                      onChange={handleChange}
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
                      type="time"
                      id="closingTime"
                      className="bg-gray-50 border leading-none border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-cyan-600 focus:border-cyan-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white focus:ring-cyan-600 focus:border-cyan-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-cyan-600 dark:focus:border-cyan-600"
                      defaultValue="00:00"
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
              </div>
              <div
                className="flex flex-col w-full items-center justify-center"
                onDragOver={onDragOver}
                onDrop={onDrop}
              >
                <Label className="mb-2" htmlFor="images" value="Place images" />
                <Label
                  htmlFor="images"
                  className="flex h-56 w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100 dark:border-gray-600 dark:bg-gray-700 dark:hover:border-gray-500 dark:hover:bg-gray-600"
                >
                  <div className="flex flex-col items-center justify-center pb-6 pt-5">
                    <svg
                      className="mb-4 h-8 w-8 text-gray-500 dark:text-gray-400"
                      aria-hidden="true"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 20 16"
                    >
                      <path
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"
                      />
                    </svg>
                    <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                      <span className="font-semibold">Click to upload</span> or
                      drag and drop
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      SVG, PNG, JPG or JPEG (MAX 5MB)
                    </p>
                  </div>
                  <FileInput
                    id="images"
                    name="images"
                    className="-z-50"
                    multiple
                    ref={fileInputRef}
                    onChange={onFileSelect}
                    accept="image/*"
                    //required
                  />
                </Label>
              </div>
              <div className="container flex gap-2 flex-wrap justify-center">
                {images.map((image, index) => (
                  <div className="relative" key={index}>
                    <span
                      className="absolute z-10 left-2 text-slate-900 font-black cursor-pointer"
                      onClick={() => deleteImage(index)}
                    >
                      &times;
                    </span>
                    <img
                      className="h-20 w-20 rounded-sm"
                      src={image.url}
                      alt={image.name}
                    />
                  </div>
                ))}
              </div>
              <div>
                <div className="mb-2 block">
                  <Label htmlFor="instagramURL" value="Place instagram" />
                </div>
                <TextInput
                  id="instagramURL"
                  type="text"
                  placeholder="https://www.instagram.com/place-name/"
                  onChange={handleChange}
                  shadow
                />
              </div>
              <div>
                <div className="mb-2 block">
                  <Label htmlFor="phoneNumber" value="Place phone number" />
                </div>
                <TextInput
                  id="phoneNumber"
                  type="text"
                  placeholder="+381-1234567"
                  onChange={handleChange}
                  shadow
                />
              </div>
              <div>
                <div className="mb-0 block">
                  <Label htmlFor="logo" value="Place logo" />
                </div>
                <div className="flex items-center gap-4">
                  <FileInput
                    required
                    className="flex-1"
                    id="logo"
                    name="logo"
                    onChange={handleLogoChange}
                  />
                  <Avatar
                    img={
                      formData.logo == null
                        ? ""
                        : URL.createObjectURL(formData.logo)
                    }
                    alt={formData.logo == null ? "" : formData.logo.name}
                    size="lg"
                    rounded
                  />
                </div>
              </div>
            </div>
          </div>
          <Button
            type="submit"
            className="mt-8 mb-4 w-full"
            disabled={isLoading}
          >
            {isLoading && (
              <Spinner aria-label="Spinner button example" size="sm" />
            )}
            <span className={isLoading ? "pl-3" : ""}>
              {isLoading ? "Loading..." : "Register new account"}
            </span>
          </Button>
          <div className="flex gap-2">
            <span className="dark:text-white">Already have an account?</span>
            <Link
              to="/logIn"
              className="text-cyan-600 hover:underline dark:text-cyan-500"
            >
              Log In
            </Link>
          </div>
          {errorMessege && (
            <Alert color="failure" icon={HiInformationCircle}>
              <span className="font-medium">Info alert!</span> {errorMessege}
            </Alert>
          )}
        </form>
      </div>
    </div>
  );
}
