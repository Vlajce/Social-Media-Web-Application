using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;

namespace api.Dtos.Image
{
    public class GetImageDto
    {
        public int Id { get; set; }
        public string? ImageId { get; set; }
        public string? Url { get; set; }
        public string? SavedName { get; set; }
        public bool IsLogo { get; set; }


    }
}