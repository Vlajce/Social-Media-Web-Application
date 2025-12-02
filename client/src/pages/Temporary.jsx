import { useState, useEffect } from "react";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import { useNavigate, useLocation } from "react-router-dom";
import { Button, Checkbox, Label } from "flowbite-react";
import useAuth from "../hooks/useAuth";

export default function Home() {
  const [users, setUsers] = useState();
  const [receivers, setReceivers] = useState([]);
  const { auth } = useAuth();
  const axiosPrivate = useAxiosPrivate();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    const getUsers = async () => {
      try {
        const response = await axiosPrivate.get("/user", {
          signal: controller.signal,
        });
        isMounted && setUsers(response.data);
      } catch (err) {
        console.error(err);
        navigate("/logIn", { state: { from: location }, replace: true });
      }
    };

    getUsers();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, []);

  const handleChange = (e) => {
    if (e.target.checked == true) {
      setReceivers((prev) => [...prev, e.target.value]);
    } else {
      setReceivers((prev) => prev.filter((r) => r != e.target.value));
    }
  };

  const sendNotification = async () => {
    try {
      const response = await axiosPrivate.post(
        "/notification",
        JSON.stringify({
          type: "friendRequest",
          text: `${auth.userName} sent you friend request`,
          userNames: receivers,
        }),
        {
          headers: { "Content-Type": "application/json" },
        }
      );

      await auth.connection.invoke("SendNotificationToUsers", {
        notification: response.data,
        userNames: receivers,
      });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <article className="flex dark:text-white justify-center items-center m-40">
      <h2>Users List</h2>
      {users?.length ? (
        <ul>
          {users
            .filter((u) => u.userName != auth.userName)
            .map((user, index) => (
              <li key={index}>
                <Checkbox
                  id={index}
                  className="m-2"
                  value={user?.userName}
                  onChange={handleChange}
                ></Checkbox>
                <Label htmlFor={index}>{user?.userName}</Label>
              </li>
            ))}
        </ul>
      ) : (
        <p>No users to display</p>
      )}
      <Button className="flex" onClick={sendNotification}>
        Send Notification
      </Button>
    </article>
  );
}
