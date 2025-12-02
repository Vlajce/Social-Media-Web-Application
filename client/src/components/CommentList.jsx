import React from "react";
import Comment from "./Comment";

export default function CommentList({ comments, deleteComment }) {
  return (
    <div className="flex flex-3 flex-col gap-5 py-5 mx-10">
      {comments.length > 0 ? (
        comments.map((c) => (
          <Comment
            key={c.id}
            id={c.id}
            title={c.title}
            content={c.content}
            createdOn={c.createdOn}
            username={c.createdBy.userName}
            image={c.createdBy.imageUrl}
            deleteComment={deleteComment}
          />
        ))
      ) : (
        <p className="text-lg font-semibold">No comments at the moment</p>
      )}
    </div>
  );
}
