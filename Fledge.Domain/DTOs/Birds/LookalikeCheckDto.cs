namespace Fledge.Domain.DTOs.Birds
{
    /// <summary>One difference between two birds</summary>
    public class LookalikeCheckDto
    {
        /// <summary>e.g. "The face"</summary>
        public required string What { get; set; }

        public required string First { get; set; }
        public required string Second { get; set; }
    }
}
