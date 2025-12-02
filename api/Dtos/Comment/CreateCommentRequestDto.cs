using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;

namespace api.Dtos.Comment
{
    public class CreateCommentRequestDto
    {
        [Required]
        [MaxLength(200, ErrorMessage = "Title cannot be over 200 characters!")]
        public string Title { get; set; } = string.Empty;
        [Required]
        [MaxLength(200, ErrorMessage = "Content cannot be over 200 characters!")]
        public string Content { get; set; } = string.Empty;
    }
}