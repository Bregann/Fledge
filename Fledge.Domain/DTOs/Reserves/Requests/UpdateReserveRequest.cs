using System.ComponentModel.DataAnnotations;

namespace Fledge.Domain.DTOs.Reserves.Requests
{
    public class UpdateReserveRequest
    {
        public required int Id { get; set; }

        // The lengths here only bound the request; ReserveEditService checks the real ones, with a message for each
        [MaxLength(200)]
        public required string Name { get; set; }

        [MaxLength(200)]
        public required string County { get; set; }

        [MaxLength(400)]
        public string? Operator { get; set; }
    }
}
