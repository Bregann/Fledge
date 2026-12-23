namespace Fledge.Core
{
    public static class RateLimitPolicies
    {
        public const string Login = "Login";

        /// <summary>By account. Each one costs money, and anyone can make an account</summary>
        public const string SuggestBirds = "SuggestBirds";
    }
}
