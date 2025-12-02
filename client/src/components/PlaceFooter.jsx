import React from "react";
import { Footer } from "flowbite-react";
import { BsFacebook, BsInstagram, BsTwitter } from "react-icons/bs";
import { HiHome, HiPhone, HiMail } from "react-icons/hi";
import { Link } from "react-router-dom";

export default function PlaceFooter({
  instagramUrl,
  phoneNumber,
  address,
  email,
}) {
  return (
    <>
      <footer className="dark:border-none shadow-2xl">
        <div className=" flex flex-wrap justify-between px-10 sm:px-20 lg:px-32 py-6 gap-10 dark:bg-slate-800">
          <Link
            to={"/"}
            className="self-center whitespace-nowrap text-2xl sm:text-3xl font-bold dark:text-white text-slate-700 "
          >
            <span className="text-white bg-cyan-600 rounded-md px-2 py-1 mr-0.5">
              Grad
            </span>
            Nocu
          </Link>
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <HiHome className="text-slate-700 dark:text-slate-300"></HiHome>
              <p>
                <span className="font-semibold">Address: </span>
                {address}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <HiPhone className="text-slate-700 dark:text-slate-300"></HiPhone>
              <p>
                <span className="font-semibold">Phone: </span>
                {phoneNumber}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <HiMail className="text-slate-700 dark:text-slate-300"></HiMail>
              <p>
                <span className="font-semibold">Email: </span>
                {email}
              </p>
            </div>
          </div>
        </div>
        <Footer.Copyright
          href="#"
          by="GradNocu™"
          year={2024}
          className=" text-slate-400 bg-slate-800 dark:bg-slate-700 py-0.5 px-5"
        />
      </footer>
    </>
  );
}
