namespace Fledge.Domain.Interfaces.Helpers.Claude
{
    public interface IClaudeClient
    {
        /// <summary>Whether this server has been given a key for it</summary>
        bool IsSetUp { get; }

        /// <summary>
        /// Asks about a JPEG and gives the answer as JSON in the shape of the schema, which has to be an object with
        /// additionalProperties false. Null when it can't be reached, is over its limit or won't answer
        /// </summary>
        Task<string?> AskAboutPhoto(string instructions, string question, byte[] photo, object answerSchema);
    }
}
