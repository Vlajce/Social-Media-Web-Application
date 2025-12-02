import { Avatar, Button } from "flowbite-react";
import React from "react";
import useAuth from "../hooks/useAuth";
import { HiX } from "react-icons/hi";

export default function Comment({
  id,
  image,
  username,
  createdOn,
  title,
  content,
  deleteComment,
}) {
  const { auth } = useAuth();
  return (
    <div className="flex gap-3 items-center relative">
      <Avatar img={image} rounded className="mt-1 self-start flex-shrink-0" />
      <div className="flex flex-col rounded-md text-md gap-1 mr-16">
        <div className="flex gap-3 text-sm">
          <p className="font-bold text-cyan-700 dark:text-cyan-500">
            @{username}
          </p>
          <p>{new Date(createdOn).toLocaleDateString()}</p>
        </div>
        <div className="leading-5">
          <p className="font-medium">{title}</p>
          <p className="text-slate-600 dark:text-slate-400">{content}</p>
        </div>
      </div>
      {auth.userName.trim() == username.trim() && (
        <div className="rounded-full w-7 h-7 hover:cursor-pointer hover:opacity-70 bg-slate-200 dark:bg-slate-600 flex items-center justify-center position absolute top-1/3 origin-top-right right-1 2xl:right-7">
          <HiX onClick={() => deleteComment(id)} />
        </div>
      )}
    </div>
  );
}
