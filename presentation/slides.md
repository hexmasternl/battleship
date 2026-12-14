---
theme: default
title: 'Mastering Aspire in the Agentic Engineering Era'
titleTemplate: '%s'
info: |
  Mastering Aspire in the Agentic Engineering Era.
  Eduard Keilholz and Sander Molenkamp · hands-on workshop, two-hour and four-hour versions.
  This deck is the 30-minute introduction before the labs.
layout: none
colorSchema: dark
aspectRatio: 16/9
transition: none
fonts:
  sans: Courier Prime
  mono: JetBrains Mono
  provider: none
---

<TitleSlide>
  <p class="eyebrow">Hands-on workshop</p>
  <h1>Hands-on <span>Aspire</span></h1>
  <p class="lead">Run, extend and test Battleship with a coding agent.</p>
  <p class="speakers"><b>Eduard Keilholz</b> · <b>Sander Molenkamp</b></p>
</TitleSlide>

<!--
Pacing: 0:00 to 0:30.
The whole introduction is 30 minutes; after that the room is theirs.

Hi everybody, welcome.

Today you learn Aspire by running, extending and testing a real application.
We'll introduce the tools, then show the dev container and preflight before you take over.
A coding agent helps, but every lab also has a manual route.

TODO: set the eyebrow to the event name if wanted.
-->

---

# Hands-on with Aspire

<div class="outcomes">
  <div class="card"><span>01</span><h2>Run and inspect</h2><p>AppHost and dashboard.</p></div>
  <div class="card"><span>02</span><h2>Extend</h2><p>Integrations and startup order.</p></div>
  <div class="card"><span>03</span><h2>Verify</h2><p>Telemetry and integration tests.</p></div>
</div>

<p class="small muted">Work with a coding agent, or follow the manual route.</p>

<!--
Pacing: 0:30 to 1:30.

The goal is hands-on experience with Aspire.
Run Battleship and inspect its AppHost and dashboard.
Extend it with integrations and reliable startup order, then prove the result with telemetry and tests.
You can direct a coding agent or use the manual route.
Start with the core labs; choose extensions if you have time, here or at home.
-->

---

# Aspire in practice: Admitto

<div class="columns">
<div class="panel">
  <h2>Bitbash ticketing</h2>
  <p>Admitto is the Bitbash ticketing system.</p>
  <p>It uses Aspire.</p>
</div>
<div class="panel dim">
  <h2>TODO: screenshot</h2>
  <p>Add a screenshot of Admitto before presenting.</p>
</div>
</div>

<!--
Pacing: 1:30 to 2:30.

Before the workshop project, one example from practice.
Admitto, the Bitbash ticketing system, uses Aspire.
We aren't reviewing its architecture today; Battleship is the repository you'll work in.

TODO: supply an approved Admitto screenshot and a brief explanation of what it shows.
Do not infer services, infrastructure or deployment choices from this placeholder.
-->

---

# Today's project: Battleship

<div class="battleship-intro">
<img src="/battleship-banner.png" alt="Battleship: command the fleet, hunt the enemy, sink them all" />
<div>

- Two players, five ships each, a 12&nbsp;x&nbsp;12 grid
- No registration: create a game and share the code
- Every shot reaches the opponent in real time
- A dev bot joins when nobody else does

</div>
</div>

<p class="small muted">Your workshop repository. Keep the game playable as you extend it.</p>

<!--
Pacing: 2:30 to 3:30.

Eduard built this, and yes, it's a complete game.
Two players, five ships each, and you take turns firing until one fleet is gone.
There's no sign-up: create a game, share the code, and your opponent joins.
When you fire, the other screen updates right away.

The earlier game demo showed the result; we won't repeat it later in this introduction.
In lab 01 you'll run it yourself and follow a request through the dashboard.
If nobody joins within ten seconds, the dev bot joins and gives you real requests and traces to inspect.
Whatever you change in the labs, keep the game working.
-->

---
layout: none
---

<SectionSlide number="01" title="Why Aspire" brief="What a distributed application needs before it handles its first request." />

<!--
Pacing: 3:30 to 3:40.

Let's start with why we'd want Aspire at all.
-->

---

# One game, eight things to run

<div class="columns">
<div>
<p class="column-title">What Battleship needs</p>
<ul class="parts">
  <li><code>frontend</code><span>Angular dev server</span></li>
  <li><code>gateway</code><span>YARP reverse proxy</span></li>
  <li><code>users-api</code><span>ASP.NET Core</span></li>
  <li><code>games-api</code><span>ASP.NET Core</span></li>
  <li><code>events-api</code><span>ASP.NET Core</span></li>
  <li><code>storage</code><span>Azure Storage emulator</span></li>
  <li><code>messaging</code><span>RabbitMQ</span></li>
  <li><code>devbot</code><span>A bot opponent</span></li>
</ul>
</div>
<div>
<p class="column-title">What you'd maintain by hand</p>
<ul class="chores">
  <li>A README with startup steps</li>
  <li>A compose file next to the code</li>
  <li>Ports and URLs, copied between services</li>
  <li>Connection strings and secrets</li>
  <li>The order in which things start</li>
  <li>A separate setup for logs and traces</li>
</ul>
</div>
</div>

<!--
Pacing: 3:40 to 5:00.

This is the application you'll work on.
It's Battleship, the game you played as a kid, and it's really not a big system.

But count with me.
A front end, a gateway, three APIs, a storage emulator, a message broker, and a bot to play against.
That's eight main parts, plus the Dapr sidecars we'll explain shortly.
The bot is a development helper, not a requirement for two humans to play.

So how do we normally deal with that?
We write a README.
We add a compose file.
We copy a port number from one config file to another, and then we change it in one place.
And there's usually one colleague who knows the right startup order.

That works, more or less.
Until somebody new joins the team.

And today the new team member is a coding agent.
It can't walk over to that colleague, so it does the next best thing: it guesses.
-->

---

# What Aspire gives you

<div class="panel-grid">
  <div class="panel"><h2>AppHost</h2><p>The application described in code: services, containers and how they connect.</p></div>
  <div class="panel"><h2>Integrations</h2><p>Packages that add a database, cache or broker, with health checks and telemetry.</p></div>
  <div class="panel"><h2>Dashboard</h2><p>Resources, logs, traces and metrics of the whole application.</p></div>
  <div class="panel"><h2>CLI and MCP server</h2><p>The same model and telemetry on the command line, for you and for a coding agent.</p></div>
</div>

<p class="small muted">Aspire can also deploy this model. Deployment isn't part of today.</p>

<!--
Pacing: 5:00 to 6:30.

So what is Aspire?
For today, four things.

The AppHost.
That's a small program that describes your application: which services there are, which containers they need, and how they're connected.
We'll look at the one for Battleship in a minute.

Integrations.
If you need PostgreSQL or Redis, you add a package and a couple of lines.
You'll do that in lab 2.

The dashboard.
It shows what's running, with the logs and traces of all services in one place.
I didn't set up an observability stack for that, it's just there.

And the CLI and MCP server.
Everything the dashboard knows is also available outside the browser.
That's the part that makes this interesting for agents, so we'll come back to it.

Aspire can also deploy all of this, to Azure or Kubernetes.
That's a different workshop.
-->

---
layout: none
---

<SectionSlide number="02" title="The sample" brief="Battleship: the game, its running parts and how they talk to each other." />

<!--
Pacing: 6:30 to 6:40.

So, the application.
-->

---
clicks: 3
---

# Battleship: the running parts

<BattleshipArchitecture :clicks="$clicks" />

<!--
Pacing: 6:40 to 8:00.
One or two sentences per reveal.

Here are those eight things as a picture.
The names are the resource names from the AppHost, so this is what you'll see in the dashboard.

The browser only talks to the gateway.
The gateway routes each request to one of three APIs: Users, Games and Events.

[click]
Users and Games keep their data in table storage.
On your laptop that's the Azure Storage emulator in a container.
You don't need an Azure subscription today.

[click]
The Games API publishes integration events, and those go through RabbitMQ.
The Events API pushes them to the browser, and that's how your shot shows up on your opponent's screen.

The publishing and delivery use Dapr sidecars, which also appear in the dashboard.
The Users API loads the pub/sub component but doesn't publish events today.

[click]
And the bot is just another player.
It goes through the gateway like everybody else.

Let's separate that runtime messaging from what Aspire does.
-->

---

# Dapr: runtime messaging

<p class="lead">A helper process beside a service: the sidecar.</p>

<div class="panel-grid">
  <div class="panel"><h2>Dapr</h2><p>Runtime building blocks over local HTTP or gRPC.</p><p>Battleship uses pub/sub over RabbitMQ to deliver game events to the Events API and dev bot.</p></div>
  <div class="panel secondary"><h2>Aspire</h2><p>Development orchestration, configuration and observability.</p><p>The AppHost starts the sidecars and wires their components, broker settings and telemetry.</p></div>
</div>

<p class="small muted">Aspire wires Dapr; it does not replace it. Dapr handles event delivery while the game runs.</p>

<!--
Pacing: 8:00 to 9:30.

Dapr is a runtime with building blocks for distributed applications.
Each participating service talks to its own sidecar over local HTTP or gRPC.
That sidecar talks to RabbitMQ through the named pubsub component, so the game code doesn't need a RabbitMQ client or broker address.

Games publishes on integration-events; Events and the dev bot subscribe.
Events then pushes updates to browsers over server-sent events.
Battleship also uses a Dapr cron input binding for daily game cleanup, but that isn't today's focus.

Aspire solves a different problem: starting the development application, passing configuration and showing its health and telemetry.
The Community Toolkit integration lets the AppHost start Dapr sidecars and wire their components and tracing.
It isn't an alternative pub/sub runtime and doesn't replace Dapr.
No messaging knowledge is needed for labs 01 to 07; lab 08 explores it.

Source: docs/dapr.md, AppHost.cs, DaprIntegrationEventSender and the Events/DevBot subscriptions.
Now let's see how the AppHost describes those running parts.
-->

---
layout: none
---

<SectionSlide number="03" title="Aspire fundamentals" brief="The AppHost, integrations, startup order, service defaults and tests." />

<!--
Pacing: 9:30 to 9:40.

Five concepts, and each of them comes back in a lab.
-->

---
clicks: 3
---

# The AppHost describes the application

<div class="code-explained dense">
<div>

```csharp {3-7|9-12|14-16|18-20}
var builder = DistributedApplication.CreateBuilder(args);

var messaging = builder.AddRabbitMQ("messaging");

var tables = builder.AddAzureStorage("storage")
    .RunAsEmulator()
    .AddTables("tables");

var gamesApi = builder.AddProject<Projects.HexMaster_Battleship_Games_Api>("games-api")
    .WithReference(tables)
    .WaitFor(tables)
    .WaitFor(messaging);

var gateway = builder.AddYarp("gateway")
    .WithConfiguration(yarp => yarp.AddRoute("/games/{**catch-all}", gamesApi))
    .WaitFor(gamesApi);

builder.AddJavaScriptApp("frontend", "../../../Frontend", "start:aspire")
    .WithEnvironment("BACKEND_GATEWAY_URL", gateway.GetEndpoint("http"))
    .WaitFor(gateway);

builder.Build().Run();
```

</div>
<div class="code-notes">
  <div class="aspire-brand"><img src="/brand/aspire.svg" alt="" /><span>AppHost</span></div>
  <p v-if="$clicks === 0"><b>Infrastructure</b>A RabbitMQ broker and the storage emulator, as containers.</p>
  <p v-if="$clicks === 1"><b>A service</b>The Games API gets the storage connection and starts after its dependencies.</p>
  <p v-if="$clicks === 2"><b>The gateway</b>The route points at a resource. There's no port or URL in this file.</p>
  <p v-if="$clicks === 3"><b>The front end</b>The Angular app is a resource too, and receives the gateway address.</p>
</div>
</div>

<p class="source">Simplified from <code>src/Aspire/HexMaster.Battleship.Aspire/HexMaster.Battleship.Aspire.AppHost/AppHost.cs</code></p>

<!--
Pacing: 9:40 to 11:40.

This is the AppHost.
It's a normal C# program, and this is a simplified piece of the one in Battleship.
The boxes from the diagram are now resources in code.

We start with the infrastructure.
A RabbitMQ broker, and Azure Storage running as an emulator.
Aspire pulls those images and starts the containers.

[click]
Then the Games API.
AddProject adds it by its project.
WithReference gives it the connection information for table storage.
And WaitFor says: don't start this until that dependency is ready.

Those two look similar, but they're different things.
Knowing the address of a database doesn't mean the database is ready.
We'll get to that.

[click]
The gateway is a YARP resource.
And look at the route.
It doesn't say localhost and a port number, it says gamesApi.
Aspire fills in the address when the application runs.
So if a port changes, nothing in here changes.

[click]
And it's not only .NET.
The Angular app is a resource as well, and it gets the gateway address as an environment variable.

The real file is longer.
It has the Dapr sidecars, the bot and a few parameters in it.
You'll read it in lab 1, or rather, your agent will.
-->

---

# Hosting and client integrations

<div class="two-sides">
<div>
<h2>In the AppHost: hosting integration</h2>

```csharp
// Aspire.Hosting.Azure.Storage
var tables = builder.AddAzureStorage("storage")
    .RunAsEmulator()
    .AddTables("tables");

gamesApi.WithReference(tables);
```

<p>Starts the resource and passes its connection information to the services that reference it.</p>
</div>
<div>
<h2>In the service: client integration</h2>

```csharp
// Aspire.Azure.Data.Tables
builder.AddAzureTableServiceClient("tables");

public sealed class GameTableRepository(
    TableServiceClient service)
```

<p>Registers the client under the same name, with health checks, telemetry and retries.</p>
</div>
</div>

<p class="small muted">Both sides use the name <code>tables</code>. The connection string travels as configuration.</p>

<!--
Pacing: 11:40 to 13:00.

So the AppHost knows about table storage.
But how does the Games API actually use it?

An integration usually comes in two halves.

On the left is the hosting integration.
It lives in the AppHost, and it knows how to run the thing and how to describe its connection.

On the right is the client integration.
That one lives in the service.
It registers the SDK client in dependency injection, and it adds what I'd normally forget: a health check, tracing, retries.

What connects the two is the name.
The AppHost calls it tables, and the service asks for tables.
In between, the connection string is passed as configuration.
I never see it, and I certainly don't paste it into appsettings.

The client half is optional, by the way.
If you already have your own registration code, you can read the connection string yourself and keep what you have.

In lab 2 you'll do exactly this with PostgreSQL.
And you don't have to know the package names, `aspire add` finds them.
-->

---

# References and waits

<table>
  <thead><tr><th>In the AppHost</th><th>What the service gets</th></tr></thead>
  <tbody>
    <tr><td><code>.WithReference(db)</code></td><td>The connection information of the dependency. Nothing about readiness.</td></tr>
    <tr><td><code>.WaitForStart(db)</code></td><td>It starts once the dependency is running.</td></tr>
    <tr><td><code>.WaitFor(db)</code></td><td>It starts once the dependency is running and healthy.</td></tr>
    <tr><td><code>.WaitForCompletion(init)</code></td><td>It starts after a one-shot resource has finished, such as a migration or a seeder.</td></tr>
  </tbody>
</table>

<p class="small muted">When a dependency fails, its dependents keep waiting, and the dashboard shows what they're waiting for.</p>

<!--
Pacing: 13:00 to 14:30.

This is the one to remember for lab 2.

WithReference is about where.
The service knows the address.
It says nothing about whether the database accepts connections yet.

WaitFor is about when.
Aspire doesn't start the service until the dependency is running and its health checks pass.
So no more retry loop in Program.cs, and no "sleep ten seconds and hope the database was quick today".

But is healthy always enough?
A database can be perfectly healthy and completely empty.
If something has to create the schema first, you model that as its own resource: a small program that does its job and exits.
And then WaitForCompletion waits until it has finished successfully.

What I like most is what happens when it goes wrong.
The service doesn't start half-configured and then fail on the first request.
It just waits, and the dashboard tells you what it's waiting for.

You'll break this on purpose in lab 2, so you can see it for yourself.
-->

---

# Service defaults

<div class="columns">
<div>

```csharp
var builder = WebApplication.CreateBuilder(args);

builder.AddServiceDefaults();

// the service's own registrations

var app = builder.Build();

app.MapDefaultEndpoints();
```

<p class="source">A project in the solution: <code>HexMaster.Battleship.Aspire.ServiceDefaults</code></p>
</div>
<div class="panel-grid">
  <div class="card"><h2>Telemetry</h2><p>Logs, traces and metrics through OpenTelemetry.</p></div>
  <div class="card"><h2>Health</h2><p>Health and liveness endpoints.</p></div>
  <div class="card"><h2>Discovery</h2><p>Call a service by its resource name.</p></div>
  <div class="card"><h2>Resilience</h2><p>Retries and timeouts on HTTP clients.</p></div>
</div>
</div>

<!--
Pacing: 14:30 to 15:30.

One more thing on the service side, before extension points and tests.

Every .NET service in Battleship calls AddServiceDefaults.
It's a method in a shared project, right there in the solution.

It sets up OpenTelemetry, so logs, traces and metrics leave the service in a standard format.
It adds health endpoints, and those are what WaitFor looks at.
It adds service discovery and sensible retries on HTTP clients.

This is why the dashboard has something to show for every service, without any setup per service.

And it's not a black box.
The template gives you a starting point, and from then on it's your code.
Battleship added its own things to it, like authentication and CORS for the gateway.

Lab 01 is where you inspect this telemetry in the running application.
-->

---
clicks: 1
---

# Extending the AppHost

<div class="code-explained">
<div>

```csharp {1-4|6-14}
builder.AddBattleshipBot("devbot", gateway, pubsub)
    .WithIntelligence("HuntAndTarget")
    .WithJoinGracePeriod(TimeSpan.FromSeconds(10))
    .WithShotDelay(TimeSpan.FromSeconds(1));

// Inside the extension
builder.WithCommand("join-game", "Join game",
    context => client.JoinGameAsync(
        context.Arguments.GetString("code"), context.CancellationToken),
    new CommandOptions
    {
        Description = "Send the bot to a game by its code.",
        IconName = "Play",
    });
```

</div>
<div class="code-notes">
  <p v-if="$clicks === 0"><b>A custom resource</b>The dev bot has its own <code>Add...</code> and <code>With...</code> methods.</p>
  <p v-if="$clicks === 1"><b>A custom command</b>An action on a resource, available in the dashboard and in the CLI.</p>
</div>
</div>

<p class="source">Simplified from <code>AppHost/DevBot/</code> · <code>aspire resource devbot join-game</code></p>

<!--
Pacing: 15:30 to 16:30.

The dev bot's resource commands aren't built into Aspire.
They are extensions in this repository, which you'll try in lab 01.

The AppHost is code, so you can extend it.
The dev bot is a custom resource, with its own methods: AddBattleshipBot, WithIntelligence, WithShotDelay.

[click]
And a resource can have commands.
This one sends the bot to a specific game.
It shows up as a button in the dashboard.

But it's also available from the CLI, with `aspire resource`.
And if it's in the CLI, your agent can run it.
So a command is a nice way to hand a small, safe piece of automation to everybody who works on the application, people and agents.

You'll write one yourself in lab 6.
-->

---

# Testing the composed application

<div class="code-explained">
<div>

```csharp
var appHost = await DistributedApplicationTestingBuilder
    .CreateAsync<Projects.HexMaster_Battleship_Aspire_AppHost>();

await using var app = await appHost.BuildAsync();
await app.StartAsync();

await app.ResourceNotifications
    .WaitForResourceHealthyAsync("gateway");

using var client = app.CreateHttpClient("gateway");
var response = await client.GetAsync("/games/stats");

response.EnsureSuccessStatusCode();
```

</div>
<div class="code-notes">
  <p><b>The same AppHost</b>The test starts its own copy of the application, with real dependencies.</p>
  <p><b>No fixed ports</b>The endpoint and the readiness check come from the model.</p>
</div>
</div>

<p class="small muted">Starting containers takes time, so these tests are slower than unit tests.</p>

<!--
Pacing: 16:30 to 17:30.

Last one for this part.

Because the application is described in code, a test can start it.

DistributedApplicationTestingBuilder takes the AppHost project.
The test builds it, starts it, and waits until the gateway is healthy.
Then it asks for an HTTP client to the gateway and makes a call.

There's no mock in here.
That's the real API, a real database in a container and the real gateway in front of it.
And the test doesn't know a single port number.

Is that free?
No.
Starting containers takes a while, so you won't write hundreds of these.
You pick a few that prove the parts work together.

That's lab 3: two tests for the feature you build in lab 2.
-->

---
layout: none
---

<SectionSlide number="04" title="Aspire and agents" brief="Give your agent the running model and evidence, through the CLI and MCP." />

<!--
Pacing: 17:30 to 17:40.

So far this was Aspire for people.
Now the agent.
-->

---

# The Aspire CLI

<div class="cli-overview">
<pre class="terminal"><span class="group">Lifecycle</span><span class="prompt">$</span> aspire run                        <span class="comment"># interactive, for you</span>
<span class="prompt">$</span> aspire start --isolated           <span class="comment"># background, random ports</span>
<span class="prompt">$</span> aspire wait games-api             <span class="comment"># until it is healthy</span>
<span class="prompt">$</span> aspire stop
<span class="group">Evidence</span><span class="prompt">$</span> aspire describe --format mermaid  <span class="comment"># the running graph</span>
<span class="prompt">$</span> aspire logs games-api
<span class="prompt">$</span> aspire otel traces games-api
<span class="group">Change</span><span class="prompt">$</span> aspire add                        <span class="comment"># find an integration</span>
<span class="prompt">$</span> aspire resource devbot join-game
<span class="prompt">$</span> aspire docs search "wait for"     <span class="comment"># current docs</span></pre>
<div>

## What an agent can read

- The source code
- The README, if it's still true
- Whatever it remembers from training

## What it gets from the CLI

- What is running, and where
- What happened on the last request

</div>
</div>

<!--
Pacing: 17:40 to 19:40.

Think about what an agent can see when it opens this repository.

It can read the code, and it's very good at that.
It'll read the README.
And it knows a lot about Aspire from its training data, some of it two versions old.

But it doesn't know what's running on your machine.
It doesn't know which port the gateway got this time.
And it can't see that the request it just made failed two services further down.

So what does it do?
It guesses.
It assumes port 5000, or it runs one API on its own without the broker, and then it tells you everything works.

That's where the CLI comes in.
The resource state and telemetry you inspect in the dashboard are also available as commands.

`aspire run` is the interactive one, for us.
An agent uses `aspire start`, which runs the application in the background and gives the terminal back.
With `--isolated` it gets random ports, so it can run a second copy next to yours.
And `aspire wait` blocks until a resource is healthy.

Then the evidence.
`aspire describe` says what's running, as a table, as JSON or as a Mermaid diagram.
And the logs and traces are the same ones as in the dashboard, as text.

And the last group changes things.
`aspire add` finds integrations, and `aspire resource` runs the commands we just looked at.
`aspire docs search` looks in the current documentation.
Aspire moves fast, so I'd rather have the agent look something up than remember it.

None of this was built only for agents.
It's just very convenient that the commands finish, and that their output can be read by a program.
-->

---

# Setting up the agent

<div class="columns">
<div>
<pre class="terminal"><span class="prompt">$</span> aspire agent init</pre>

<div class="panel" style="margin-top: 1rem"><h2>Skills</h2><p>Instructions the agent loads when it works with Aspire: how to start, inspect and change the application.</p></div>
<div class="panel secondary" style="margin-top: 1rem"><h2>MCP server</h2><p>Resources, logs, traces and commands, as tools the agent can call.</p></div>
</div>
<div>

- For GitHub Copilot, Claude Code and OpenCode
- It writes configuration into the repository, so review the diff
- Afterwards, ask the agent which Aspire tools it has
- Every lab also has a manual route, without an agent

</div>
</div>

<!--
Pacing: 19:40 to 21:00.

How does the agent learn about all those commands?
There's a command for that as well: `aspire agent init`.

It asks which agent you use, and what you want to set up.

Skills are instructions.
If you haven't seen them: they're documents the agent loads when they're relevant.
They explain how to start an Aspire application, how to check its state and how to read its logs.

The MCP server offers the same information as tools.
List the resources, read the logs, list the traces, run a resource command.

Two things I'd do every time.
The command writes files into your repository, so read the diff before you accept it.
And afterwards, ask the agent which Aspire tools it has.
If it can't name them, it isn't connected, and whatever it tells you about the running application is made up.

And if you don't have an agent, or no subscription, or you just don't feel like it?
That's fine.
Every lab can be done by hand, with the editor, the CLI and the dashboard.
You'll learn the same Aspire, you'll just type more.
-->

---
layout: none
routeAlias: labs
---

<SectionSlide number="05" title="The labs" brief="Guided core labs, independent extensions and optional challenges." />

<!--
Pacing: 21:00 to 21:10.

Here's how to choose your lab work.
We'll finish with a short setup demo, then you take over.

This slide is the target of the L shortcut.
-->

---

# Choose your level

<div class="panel-grid three">
  <div class="panel"><h2>01 · Guided core</h2><p>Labs 01-03, in order.</p><p>Inspect Battleship, wire player stats with PostgreSQL, then test the composed app.</p></div>
  <div class="panel secondary"><h2>02 · Extensions</h2><p>Labs 04-09, each from its own checkpoint.</p><p>Pick infrastructure, commands, diagnosis, messaging or ship-sunk notifications.</p></div>
  <div class="panel dim"><h2>03 · Challenges</h2><p>Optional, unguided ideas.</p><p>Add a stats screen, a database admin UI or a stats export to blob storage.</p></div>
</div>

<!--
Pacing: 21:10 to 22:40.

There are three levels, not one feature repeated in every lab.
Start with the guided core: run and inspect, add a database, then test the composed application.
Player stats is the context for labs 02 and 03: shots, hits, hit rate, wins and a leaderboard at GET /games/stats.
The workshop checkpoint is intended to supply the recorder, repository, SQL, seeding and endpoint; your part is Aspire composition, client registration, readiness and tests.
Stats should change per shot, and startup seeding should give you data immediately.
These are lab outlines: verify the required scaffolds and checkpoint branches before promising that code is available.
If you're debugging SQL or game logic, ask for the prepared checkpoint rather than losing the session there.

Next are extension labs 04 to 09, chosen by interest and started from their respective checkpoints rather than from the previous extension's changes.
Choices include infrastructure, commands, diagnosis, messaging and ship-sunk player notifications.
Lab 09 uses OpenSpec to guide the change and Aspire to verify the running result.
Verify the required scaffolds, checkpoint branches and linked specs before offering any extension as runnable.

Finally, optional unguided challenges let you choose your own approach.
The stats screen, database admin UI and blob export are ideas in lab/backlog.md, not finished instructions.
You can continue any of this at home.
-->

---

# Core labs

<table class="lab-table">
  <thead><tr><th>Lab</th><th>You change</th><th>Aspire focus</th><th>Time</th></tr></thead>
  <tbody>
    <tr><td>00</td><td><b>Preflight</b></td><td><code>aspire doctor</code>, a machine that runs the app</td><td>10-30 min</td></tr>
    <tr><td>01</td><td><b>Run and inspect</b> with an agent</td><td>AppHost model, dashboard, <code>aspire agent init</code>, traces</td><td>20 min</td></tr>
    <tr><td>02</td><td><b>Add a stats database</b>, then break its startup on purpose</td><td>Hosting and client integration, <code>WaitFor</code>, <code>WaitForCompletion</code></td><td>35 min</td></tr>
    <tr><td>03</td><td><b>Test the distributed app</b></td><td><code>DistributedApplicationTestingBuilder</code>, real dependencies</td><td>25 min</td></tr>
  </tbody>
</table>

<p class="small muted">Do labs 01 to 03 in order. The instructions are in the <code>lab/</code> folder, one file per lab.</p>

<!--
Pacing: 22:40 to 24:00.

There are three core labs, and the preflight.

The preflight checks your machine.
We'll show its real command in the final setup demo.

Lab 1 is your hands-on inspection, not another facilitator game demo.
Run the app, set up the agent, and let it describe the system and follow one request.

Lab 2 is the big one.
You add PostgreSQL, you wire it into the Games API, and you make sure the API doesn't start before the schema and the seed data are there.
And then you break it, to see what Aspire does.

Lab 3 adds two integration tests that start the whole application.

Do these in order.
Together they're about eighty minutes.

Two-hour version: that's the rest of the session, so the core labs are the goal for today.
Four-hour version: finish the core before the break, and pick extensions after it.
-->

---

# Extension labs

<table class="lab-table extensions">
  <thead><tr><th>Lab</th><th>You change</th><th>Focus</th><th>Time</th></tr></thead>
  <tbody>
    <tr><td>04</td><td><b>Configure without hardcoding</b></td><td>Parameters, secrets, references and configuration</td><td>20 min</td></tr>
    <tr><td>05</td><td><b>Cache with Redis</b></td><td>A second integration, cache evidence in traces</td><td>25 min</td></tr>
    <tr><td>06</td><td><b>A custom resource command</b></td><td>Resource commands an agent can run</td><td>25 min</td></tr>
    <tr><td>07</td><td><b>Agent diagnoses a broken system</b></td><td>Evidence-first diagnosis, <code>aspire start --isolated</code></td><td>30 min</td></tr>
    <tr><td>08</td><td><b>Advanced: stats through messaging</b></td><td>Messaging resources, eventual consistency</td><td>40 min</td></tr>
    <tr><td>09</td><td><b>Ship-sunk player notifications</b></td><td>Spec-driven change (OpenSpec), verified with Aspire</td><td>45-60 min</td></tr>
  </tbody>
</table>

<p class="small muted">Pick any extension from its own checkpoint, in the room or at home.</p>

<!--
Pacing: 24:00 to 25:00.

There are six extensions to choose from.

They don't require the previous extension's changes; use each lab's own checkpoint and prerequisites.
Configuration, a Redis cache, your own resource command.
Lab 7 is a fun one: we break the system, and your agent has to find out what's wrong.
And lab 8 moves the stats to an event consumer, for the people who do want to touch the messaging.
Lab 09 adds ship-sunk player notifications through an OpenSpec change and verifies them in the app with Aspire.
Confirm every extension's checkpoint before attendees attempt it, including lab-09-start with its linked change intact.

Two-hour version: these are for the fast ones, and for at home. The repository isn't going anywhere.
Four-hour version: there's time for two or three of these in the room.
-->

---
layout: none
---

<TitleSlide>
  <p class="eyebrow">Getting started</p>
  <h1>Open the<br><span>dev container</span></h1>
  <ol class="steps">
    <li><span>01</span><span>Open the cloned repo in VS Code.</span></li>
    <li><span>02</span><span>Dev Containers: Reopen in Container.</span></li>
    <li><span>03</span><span>From the repo root:<br><code>bash lab/preflight/preflight.sh</code></span></li>
    <li><span>04</span><span>All PASS? Open lab 01.</span></li>
  </ol>
  <p class="speakers">Host: <b>Docker</b>, Git, VS Code + Dev Containers.</p>
</TitleSlide>

<!--
Pacing: 25:00 to 30:00, including the facilitator setup demo.
Leave this slide up while people work.

25:00 to 26:00: explain the dev container.
The editor stays on your machine; the terminal, SDKs and tools run inside the repository-defined development environment.
The host still needs Docker running, Git and VS Code with the Dev Containers extension.
The container supplies .NET, Aspire, Node/npm and Dapr, plus an inner Docker engine for the app's containers.
This is not a workaround for a host that cannot run Docker; any remote fallback needs separate verification.

26:00 to 27:30: open the cloned repository in VS Code and reopen it in the container.
Clone URL, if needed: https://github.com/hexmasternl/battleship.git.
From the clone's root run `code .`, then use the Command Palette command `Dev Containers: Reopen in Container`.
Show `.devcontainer/devcontainer.json` briefly and the bottom-left `Dev Container: Battleship` indicator.
Use a prepared, warm container for this demo; a first build takes five to ten minutes and is not part of this five-minute budget.

27:30 to 29:30: open a container terminal at `/workspaces/battleship` and run `bash lab/preflight/preflight.sh`.
Use the full command, without check-only or skip options.
It checks the tools and Aspire health, prepares packages and images, then starts a temporary app session, verifies a game through the gateway and stops that session.
Explain PASS, FAIL and SKIP: completion requires every check to pass with nothing skipped.
Don't promise the full preflight finishes in two minutes; rehearse with caches warm and keep a previous full summary available if it is still running.
Show the actual command running, and label any earlier summary as earlier output.
For native Windows outside the Linux container, the equivalent from the repository root is `& .\lab\preflight\preflight.ps1` in PowerShell.

29:30 to 30:00: hand over to attendees.
Repeat the setup, rerun preflight until the full summary passes, then open lab/01-run-and-inspect.md.
Lab 01 starts the app with `aspire run` from `src/Aspire/HexMaster.Battleship.Aspire`; the attendees do the dashboard, game and trace inspection there.
No second facilitator game demo here.
If you already passed preflight, go straight to lab 01.
Ask us for help if setup blocks you.

TODO: confirm the branch attendees check out, and add it to step 1.
-->
