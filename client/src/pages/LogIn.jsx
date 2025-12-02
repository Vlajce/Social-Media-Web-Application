import { useState, useEffect } from "react";
import {
  Alert,
  Button,
  Checkbox,
  Label,
  Spinner,
  TextInput,
} from "flowbite-react";
import useAuth from "../hooks/useAuth";
import { Link, useNavigate, useLocation, resolvePath } from "react-router-dom";
import axios from "../api/axios";
import { HiInformationCircle } from "react-icons/hi";
import logInImage from "../assets/logInImage.jpg";
import {
  HubConnectionBuilder,
  HttpTransportType,
  LogLevel,
} from "@microsoft/signalr";

const NOTIFICATION_HUB_URL = "http://localhost:5168/notificationHub";
const LOGIN_URL = "/user/login";

export default function LogIn() {
  const { setAuth, persist, setPersist } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname;

  const [formData, setFormData] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessege, setErrorMessege] = useState(null);

  useEffect(() => {
    localStorage.setItem("persist", persist);
  }, [persist]);

  const togglePersist = () => {
    setPersist((prev) => !prev);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value.trim() });
    setErrorMessege(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await axios.post(LOGIN_URL, JSON.stringify(formData), {
        headers: { "Content-Type": "application/json" },
        withCredentials: true,
      });
      setAuth(() => response.data);
      console.log(response.data);

      const connection = new HubConnectionBuilder()
        .withUrl(NOTIFICATION_HUB_URL, {
          withCredentials: true,
          skipNegotiation: true,
          transport: HttpTransportType.WebSockets,
        })
        .configureLogging(LogLevel.Information)
        .build();

      console.log(connection);
      await connection.start();
      await connection.invoke("CreateOwnGroup", response.data.userName);
      setAuth((prev) => ({ ...prev, connection }));

      navigate(from, { replace: true });
      const roleDefaultRoute = response.data.roles.includes("User")
        ? "/"
        : response.data.roles.includes("Manager")
        ? "/managerDashboard"
        : "/adminDashboard";
      navigate(from || roleDefaultRoute, { replace: true });
    } catch (error) {
      setErrorMessege(error?.response?.data);
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="flex justify-center items-center gap-40 m-14 mt-28 2xl:m-28 2xl:mt-40 bg-cover">
      <img
        src={logInImage}
        alt="sign up image"
        className="rounded-lg max-w-lg shadow-lg  shadow-slate-700 dark:shadow-slate-800 hidden xl:block mb-10"
      />
      <div>
        <h1 className="self-center whitespace-nowrap text-3xl font-bold text-slate-700 dark:text-white text-center">
          <span className="text-white bg-cyan-600 rounded-md px-2 py-1 mr-0.5">
            Grad
          </span>
          Nocu
        </h1>
        <p className="text-slate-500  dark:text-slate-400 text-center mt-4">
          Log in to see events in your city <br />
          and connect with your friends
        </p>
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 py-3 sm:min-w-96"
        >
          <div>
            <div className="mb-2 block">
              <Label htmlFor="userName" value="Your username" />
            </div>
            <TextInput
              onChange={handleChange}
              id="userName"
              type="text"
              placeholder="Enter your username"
              required
              shadow
            />
          </div>
          <div>
            <div className="mb-2 block">
              <Label htmlFor="password" value="Your password" />
            </div>
            <TextInput
              onChange={handleChange}
              id="password"
              type="password"
              placeholder="Enter your password"
              required
              shadow
            />
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="remember"
              onChange={togglePersist}
              checked={persist}
            />
            <Label htmlFor="remember">Remember me</Label>
          </div>
          <Button type="submit" className="mt-2" disabled={isLoading}>
            {isLoading && (
              <Spinner aria-label="Spinner button example" size="sm" />
            )}
            <span className={isLoading ? "pl-3" : ""}>
              {isLoading ? "Loading..." : "Log in"}
            </span>
          </Button>
          <div className="mt-1 flex gap-2">
            <span className="dark:text-white">Don't have an account?</span>
            <Link
              to="/signUpUser"
              className="text-cyan-600 hover:underline dark:text-cyan-500"
            >
              Sign up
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
