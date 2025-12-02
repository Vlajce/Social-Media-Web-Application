using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Models;

namespace api.Interfaces
{
    public interface ICloudService
    {
        public Task<string> UploadImageAsync(IFormFile file, string fileNameToSave);   
        public string GetFileNameToSave(string fileName); 

        public void DeleteImageAsync(string fileId);

    }
}