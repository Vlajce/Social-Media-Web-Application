using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Dtos.Comment;
using api.Models;

namespace api.Mappers
{
    public static class CommentMapper
    {
        public static GetCommentDto ToCommentDto(this Comment comment)
        {
            return new GetCommentDto
            {
                Id = comment.Id,
                Title = comment.Title,
                Content = comment.Content,
                CreatedOn = comment.CreatedOn,
                CreatedBy = comment.User!.ToUserDto()
            };
        }
        public static Comment ToCommentFromCreateDTO(this CreateCommentRequestDto commentDto, int placeId, string createdBy)
        {
            return new Comment
            {
                Title = commentDto.Title,
                Content = commentDto.Content,
                PlaceId = placeId,
                CreatedBy = createdBy
            };
        }

        public static Comment ToCommentFromUpdateDTO(this UpdateCommentRequestDto commentDto)
        {
            return new Comment
            {
                Title = commentDto.Title,
                Content = commentDto.Content,
            };
        }
    }
}