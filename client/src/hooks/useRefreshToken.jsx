import axios from "../api/axios";
import useAuth from "./useAuth";
import {
  HubConnectionBuilder,
  HttpTransportType,
  LogLevel,
} from "@microsoft/signalr";

const NOTIFICATION_HUB_URL = "http://localhost:5168/notificationHub";

const useRefreshToken = () => {
  const { setAuth } = useAuth();

  const refresh = async () => {
    const response = await axios.get("/user/refresh", {
      withCredentials: true,
    });
    setAuth(() => response.data);

    try {
      const connection = new HubConnectionBuilder()
        .withUrl(NOTIFICATION_HUB_URL, {
          withCredentials: true,
          skipNegotiation: true,
          transport: HttpTransportType.WebSockets,
        })
        .configureLogging(LogLevel.Information)
        .build();

      await connection.start();
      await connection.invoke("CreateOwnGroup", response.data.userName);
      setAuth((prev) => ({ ...prev, connection }));
    } catch (error) {
      console.log(error);
    }

    return response.data.accessToken;
  };
  return refresh;
};

export default useRefreshToken;
