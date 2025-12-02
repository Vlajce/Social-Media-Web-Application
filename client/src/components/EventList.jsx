import Event from "./Event";

export default function EventList({
  events,
  deleteEvent,
  editClick,
  onCardClick,
}) {
  console.log(events);
  return (
    <div className="flex gap-5 flex-wrap justify-center py-10 px-5">
      {events.length > 0 ? (
        events.map((e) => (
          <Event
            key={e.id}
            id={e.id}
            name={e.name}
            description={e.description}
            date={e.date}
            eventType={e.eventType}
            image={e.place.logoUrl}
            interestedUsers={e.interestedUsers}
            deleteEvent={deleteEvent}
            editClick={editClick}
            placeId={e.place.id}
            onCardClick={onCardClick}
          />
        ))
      ) : (
        <p className="text-lg font-semibold">
          You don't have any events at the moment
        </p>
      )}
    </div>
  );
}
