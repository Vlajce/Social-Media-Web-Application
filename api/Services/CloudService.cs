using api.Interfaces;
using Google.Apis.Auth.OAuth2;
using Google.Apis.Drive.v3;
using Google.Apis.Drive.v3.Data;
using Google.Apis.Services;
using Google.Apis.Upload;
using Microsoft.AspNetCore.Mvc;

namespace api.Services
{
    public class CloudService : ICloudService
    {
        private readonly IConfiguration _config;
        private readonly GoogleCredential _googleCredential;
        private readonly string _directoryId;

        public CloudService(IConfiguration config)
        {
            _config = config;
            _googleCredential = GoogleCredential.FromFile(_config["GCPServiceAuthFile"]!)
                        .CreateScoped(DriveService.ScopeConstants.Drive);
            _directoryId = _config["GCPDirectoryId"]!;
            
        }

        public async void DeleteImageAsync(string fileId)
        {
            var service = new DriveService(new BaseClientService.Initializer()
            {
                HttpClientInitializer = _googleCredential
            });
            await service.Files.Delete(fileId).ExecuteAsync();
        }

        public string GetFileNameToSave(string incomingFileName)
        {
            var fileName = Path.GetFileNameWithoutExtension(incomingFileName);
            var extension = Path.GetExtension(incomingFileName);
            return $"{fileName}-{DateTime.Now.ToUniversalTime().ToString("yyyyMMddHHmmss")}{extension}";
        }

        public async Task<string> UploadImageAsync(IFormFile file, string fileNameToSave)
        {
            var service = new DriveService(new BaseClientService.Initializer()
            {
                HttpClientInitializer = _googleCredential
            });

            var fileMetadata = new Google.Apis.Drive.v3.Data.File()
            {
                Name = fileNameToSave,
                Parents = new List<string>() {_directoryId}
            };

            await using (var memoryStream = new MemoryStream())
            {
                await file.CopyToAsync(memoryStream);
                var request = service.Files.Create(fileMetadata, memoryStream, file.ContentType);
                request.Fields = "*";
                var results = await request.UploadAsync(CancellationToken.None);

                return request.ResponseBody?.Id;
            }
        }
    }
}