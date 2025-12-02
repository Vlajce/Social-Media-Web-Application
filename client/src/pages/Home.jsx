import { useState, useEffect } from "react";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import EventList from "../components/EventList";
import PlaceList from "../components/PlaceList";
import { HiSearch } from "react-icons/hi";
import {
  Pagination,
  Dropdown,
  Label,
  Radio,
  Button,
  Select,
  TextInput,
} from "flowbite-react";
import homeImage from "../assets/homeImage.jpg";
import axios from "../api/axios";
import PlaceFooter from "../components/PlaceFooter";
import EventModal from "../components/EventModal";
import useDebounce from "../hooks/useDebounce";
import useAuth from "../hooks/useAuth";

export default function Home() {
  const axiosPrivate = useAxiosPrivate();
  const [events, setEvents] = useState([]);
  const [places, setPLaces] = useState([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sortType, setSortType] = useState(1);
  const [searchValue, setSearchValue] = useState("");
  const debouncedSearchValue = useDebounce(searchValue, 500);

  const [filters, setFilters] = useState({ type: null });
  const [appliedFilters, setAppliedFilters] = useState({
    type: null,
  });

  const [openEventModal, setOpenEventModal] = useState(false);
  const [currentEvent, setCurrentEvent] = useState({
    interestedFriends: [],
    friends: [],
  });

  useEffect(() => {
    const getEvents = async () => {
      try {
        const response = await axios.get("/event");
        //console.log(response.data);
        console.log(response.data);
        setEvents(response.data.events);
        setTotalPages(response.data.pageCount);
      } catch (error) {
        console.log(error);
      }
    };
    const getPlaces = async () => {
      try {
        const response = await axios.get("/place");
        //console.log(response.data);
        console.log(response.data);
        setPLaces(response.data);
      } catch (error) {
        console.log(error);
      }
    };
    getPlaces();
    getEvents();
  }, []);

  useEffect(() => {
    const getEvents = async () => {
      try {
        const response = await axios.get(
          `/place?SearchInput=${debouncedSearchValue}`
        );
        console.log(response.data);
        setPLaces(response.data);
      } catch (error) {
        console.log(error);
      }
    };
    getEvents();
  }, [debouncedSearchValue]);

  const onPageChange = async (page) => {
    let eventQuery = "";
    if (appliedFilters.type !== null)
      eventQuery += `EventType=${appliedFilters.type}&`;
    if (sortType !== 1) eventQuery += `SortType=${sortType}`;

    try {
      const response = await axios.get(
        `/event?${eventQuery}&PageNumber=${page}`
      );
      //console.log(response.data);
      console.log(response.data);
      setEvents(response.data.events);
      setTotalPages(response.data.pageCount);
    } catch (error) {
      console.log(error);
    }
    setCurrentPage(page);
  };

  const handleCheckChange = (e) => {
    console.log(e.target.value);
    setFilters({ ...filters, ["type"]: e.target.value });
  };

  const handleCardClick = (event) => {
    const getInterestedFriends = async () => {
      try {
        const response = await axiosPrivate.get(
          `/event/interestedFriends/${event.id}`
        );
        setCurrentEvent(() => ({
          ...event,
          interestedFriends: response.data,
        }));
      } catch (error) {
        console.log(error);
      }
    };
    getInterestedFriends();
    setOpenEventModal(true);
  };

  const handleTypeClear = () => {
    setFilters({ ...filters, ["type"]: null });
  };

  const handleApplyFilters = async (e) => {
    e.preventDefault();
    let eventQuery = "";
    if (filters.type !== null) eventQuery = `EventType=${filters.type}&`;
    if (sortType !== 1) eventQuery += `SortType=${sortType}`;

    try {
      const response = await axios.get(`/event?${eventQuery}&PageNumber=1`);
      //console.log(response.data);
      console.log(response.data);
      setEvents(response.data.events);
      setTotalPages(response.data.pageCount);
      setCurrentPage(1);
    } catch (error) {
      console.log(error);
    }
    setAppliedFilters({ ...appliedFilters, ...filters });
  };

  const handleSortChange = async (e) => {
    e.preventDefault();
    console.log(e.target.value);
    let eventQuery = "";
    if (appliedFilters.type !== null)
      eventQuery += `EventType=${appliedFilters.type}&`;
    if (e.target.value !== 1) eventQuery += `SortType=${e.target.value}`;
    console.log(eventQuery);
    try {
      const response = await axios.get(
        `/event?${eventQuery}&PageNumber=${currentPage}`
      );
      //console.log(response.data);
      console.log(response.data);
      setEvents(response.data.events);
    } catch (error) {
      console.log(error);
    }
    setSortType(e.target.value);
  };

  const handleSearchChange = async (e) => {
    setSearchValue(e.target.value);
  };

  return (
    <div>
      <div className="bg-slate-800 relative">
        <div
          className="h-[75vh] opacity-60 bg-cover bg-bottom bg-no-repeat bg-fixed"
          style={{
            backgroundImage: `url(${homeImage})`,
          }}
        ></div>
        <h2 className="absolute top-24 left-0 right-0 font-thin text-center text-2xl sm:text-3xl text-white">
          Explore your city with us <br /> and find new places to go out
        </h2>
      </div>
      <div className="my-10 px-10">
        <div className="flex justify-start gap-10">
          <h2 className="text-2xl sm:text-3xl font-bold">Top Rated Places</h2>
          <TextInput
            value={searchValue}
            onChange={handleSearchChange}
            placeholder="Search Place"
            icon={HiSearch}
            className="w-64 self-center"
          />
        </div>
        <PlaceList places={places} />
        <div className="flex justify-between gap-3 mt-5">
          <h2 className="text-2xl sm:text-3xl font-bold">Events</h2>
          <div className="flex gap-3 flex-wrap justify-end">
            <Select
              onChange={handleSortChange}
              className="w-44 self-center bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-cyan-600 focus:border-cyan-600 block dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-cyan-600 dark:focus:border-cyan-600"
            >
              <option value={1}>Date increasing</option>
              <option value={2}>Date decreasing</option>
              <option value={3}>Most popular</option>
              <option value={4}>Least popular</option>
            </Select>
            <Dropdown
              label="Filter Events"
              dismissOnClick={false}
              theme={{ floating: { target: "w-40" } }}
            >
              <div className="flex flex-col items-start gap-2 px-4 py-2">
                <p className="font-bold">Type</p>
                <div className="flex flex-col gap-1">
                  <div className="flex justify-start gap-2">
                    <Radio
                      value="Band"
                      id="bandCheckbox"
                      name="type"
                      onChange={handleCheckChange}
                      checked={filters.type == "Band"}
                      className="cursor-pointer"
                    />
                    <Label htmlFor="bandCheckbox">Band</Label>
                  </div>
                  <div className="flex justify-start gap-2">
                    <Radio
                      value="Dj"
                      id="djCheckbox"
                      name="type"
                      onChange={handleCheckChange}
                      checked={filters.type == "Dj"}
                      className="cursor-pointer"
                    />
                    <Label htmlFor="djCheckbox">Dj</Label>
                  </div>
                  <div className="flex justify-start gap-2">
                    <Radio
                      value="Other"
                      id="otherCheckbox"
                      name="type"
                      onChange={handleCheckChange}
                      checked={filters.type == "Other"}
                      className="cursor-pointer"
                    />
                    <Label htmlFor="otherCheckbox">Other</Label>
                  </div>
                  <Button
                    size="xs"
                    outline
                    className="mt-2"
                    onClick={handleTypeClear}
                  >
                    Clear
                  </Button>
                </div>
              </div>
              <Dropdown.Divider />
              <Button
                className="w-4/5 mx-auto"
                size="xs"
                onClick={handleApplyFilters}
              >
                Apply Filters
              </Button>
            </Dropdown>
          </div>
        </div>
        <EventList events={events} onCardClick={handleCardClick} />
        <div className="flex overflow-x-auto justify-center">
          <Pagination
            previousLabel=""
            nextLabel=""
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={onPageChange}
            showIcons
          />
        </div>
        <EventModal
          openEventModal={openEventModal}
          setOpenEventModal={setOpenEventModal}
          currentEvent={currentEvent}
          setCurrentEvent={setCurrentEvent}
        />
      </div>
    </div>
  );
}
