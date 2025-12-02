using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Dtos.Comment;
using api.Dtos.User;
using api.Extensions;
using api.Interfaces;
using api.Mappers;
using api.Models;
using api.Repositories;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace api.Controllers
{
    [Route("api/comment")]
    [ApiController]
    public class CommentController : ControllerBase
    {
        private readonly IPlaceRepository _placeRepository;
        private readonly ICommentRepository _commentRepository;
        private readonly UserManager<User> _userManager;
        public CommentController(
            IPlaceRepository placeRepository,
            ICommentRepository commentRepository, 
            UserManager<User> userManager)
        {
            _placeRepository = placeRepository;
            _commentRepository = commentRepository;
            _userManager = userManager;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var comments = await _commentRepository.GetAllCommentsAsync();
            return Ok(comments.Select(s => s.ToCommentDto())); 
        }

        [HttpGet("{commentId:int}")]
        public async Task<IActionResult> GetById(int commentId)
        {
            var comment = await _commentRepository.GetCommentByIdAsync(commentId);
            if(comment == null) return NotFound();
            return Ok(comment.ToCommentDto());
        }
        [HttpGet("placeId/{placeId:int}")]
        public async Task<IActionResult> GetByPlaceId(int placeId)
        {
            var comments = await _commentRepository.GetCommentByPlaceIdAsync(placeId);
            return Ok(comments.Select(comment => comment.ToCommentDto()));
        }

        [Authorize(Roles = "User")]
        [HttpPost("{placeId:int}")]
        public async Task<IActionResult> Create([FromRoute] int placeId, [FromBody] CreateCommentRequestDto commentDto)
        {
            if(!ModelState.IsValid)
                return BadRequest(ModelState);

            var place = await _placeRepository.GetPlaceByIdAsync(placeId);
            if(place == null) return NotFound();

            var userName = User.GetUserName();
            var user = await _userManager.Users
                                    .Include(u => u.Image)
                                    .FirstOrDefaultAsync(u => string.Equals(u.UserName, userName));
            if(user == null) return NotFound();

            var comment = commentDto.ToCommentFromCreateDTO(placeId, userName);
            var newComment = await _commentRepository.AddCommentAsync(comment);

            return Ok(newComment!.ToCommentDto());
        }

        [Authorize(Roles = "User")]
        [HttpPut("{commentId:int}")]
        public async Task<IActionResult> Update([FromRoute] int commentId, [FromBody] UpdateCommentRequestDto commentDto)
        {
            if(!ModelState.IsValid)
                return BadRequest(ModelState);

            var userName = User.GetUserName();
            var comment = await _commentRepository.UpdateCommentAsync(commentId, commentDto, userName);
            if(comment == null)
                return NotFound();        

            return Ok(await _commentRepository.GetCommentByIdAsync(comment!.Id));
        }

        [Authorize(Roles = "User")]
        [HttpDelete("{commentId:int}")]
        public async Task<IActionResult> Delete([FromRoute] int commentId)
        {
            var userName = User.GetUserName();
            var comment = await _commentRepository.DeleteCommentAsync(commentId, userName);
            if(comment == null) return NotFound();
            return NoContent();
        }
    }
}