import { Alert, Button, Label, Spinner, TextInput } from "flowbite-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "../api/axios";
import { HiInformationCircle } from "react-icons/hi";
import signUpImage from "../assets/signUpImage.jpg";

const SIGN_UP_URL = "/user/registerUser";

export default function SignUpUser() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessege, setErrorMessege] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value.trim() });
    setErrorMessege(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await axios.post(SIGN_UP_URL, JSON.stringify(formData), {
        headers: { "Content-Type": "application/json" },
      });
      navigate("/logIn");
    } catch (error) {
      setErrorMessege(error.response.data[0].description);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center gap-40 m-14 mt-28 2xl:m-28 2xl:mt-36">
      <img
        src={signUpImage}
        alt="sign up image"
        className="rounded-lg max-w-md shadow-lg shadow-slate-700 dark:shadow-slate-800 hidden lg:block mb-10"
      />
      <div>
        <h1 className="self-center whitespace-nowrap text-3xl font-bold text-slate-700 dark:text-white text-center">
          <span className="text-white bg-cyan-600 rounded-md px-2 py-1 mr-0.5">
            Grad
          </span>
          Nocu
        </h1>
        <p className="text-slate-500  dark:text-slate-400 text-center mt-4">
          Sign up to see events in your city <br />
          and connect with your friends
        </p>
        <form
          className="flex flex-col gap-3 py-3 sm:min-w-96 "
          onSubmit={handleSubmit}
        >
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
              id="name"
              type="text"
              placeholder="Enter your name"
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
              id="lastName"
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
          <Button type="submit" className="mt-2" disabled={isLoading}>
            {isLoading && (
              <Spinner aria-label="Spinner button example" size="sm" />
            )}
            <span className={isLoading ? "pl-3" : ""}>
              {isLoading ? "Loading..." : "Register new account"}
            </span>
          </Button>
          <div className="mt-1 flex gap-2">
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
