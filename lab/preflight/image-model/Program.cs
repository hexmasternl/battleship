using System.Text.Json;
using System.Reflection;
using Aspire.Hosting.ApplicationModel;
using Aspire.Hosting.Testing;

// Model construction can import legacy user secrets even without starting resources.
// Use a private store, never the attendee's normal AppHost secrets or an inherited custom store.
var identity = Guid.NewGuid().ToString("N");
var temporaryDirectory = Path.Combine(Path.GetTempPath(), "battleship-preflight-images-" + identity);
Directory.CreateDirectory(temporaryDirectory);
Environment.SetEnvironmentVariable("ASPIRE_USER_SECRETS_ID", identity);
Environment.SetEnvironmentVariable("ASPIRE_SECRETS_FILE", Path.Combine(temporaryDirectory, "secrets.json"));
try
{
    // Evaluate the actual run-mode AppHost, including emulator and any lab-added integrations.
    // Never Build(), StartAsync() or run resources. Same model inspection as Aspire.Tests.
    await using var builder = await DistributedApplicationTestingBuilder.CreateAsync(
        Assembly.Load("HexMaster.Battleship.Aspire.AppHost").GetType("HexMaster.Battleship.Aspire.AppHost.GatewayRoutes", throwOnError: true)!,
        ["--AppHostSha=" + identity], (_, _) => { });
    var images = builder.Resources.SelectMany(resource =>
        resource.Annotations.OfType<ContainerImageAnnotation>().Select(image => new
        {
            name = resource.Name,
            image = (string.IsNullOrEmpty(image.Registry) ? "" : image.Registry + "/") + image.Image
                + (string.IsNullOrEmpty(image.SHA256) ? ":" + (image.Tag ?? "latest") : "@sha256:" + image.SHA256),
        })).ToArray();
    Console.WriteLine(JsonSerializer.Serialize(new { images }));
}
finally
{
    Directory.Delete(temporaryDirectory, recursive: true);
}
