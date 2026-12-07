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
  <h1>Mastering Aspire in the <span>Agentic Engineering</span> Era</h1>
  <p class="lead">Build, extend and test a distributed application, together with a coding agent.</p>
  <p class="speakers"><b>Eduard Keilholz</b> · <b>Sander Molenkamp</b></p>
</TitleSlide>

<!--
Pacing: 0:00 to 1:00.
The whole introduction is 30 minutes; after that the room is theirs.

Hi everybody, welcome.

Quick question before we start: who has the repository cloned and the preflight green?
If that's not you, start it now, while we talk.
It pulls a few container images, and the conference wifi is not going to get faster.

We're going to talk for half an hour, and then you do the work.
You'll get a running application, a Battleship game, and you'll extend it.

And you won't be typing most of that yourself.
You'll be directing a coding agent.
So today is as much about that way of working as it is about Aspire.

TODO: set the eyebrow to the event name if wanted.
-->

---

# What you'll do today

<div class="outcomes">
  <div class="card"><span>01</span><h2>Build and run</h2><p>A distributed application, started with one command.</p></div>
  <div class="card"><span>02</span><h2>Add infrastructure</h2><p>Databases, caches and messaging, as integrations.</p></div>
  <div class="card"><span>03</span><h2>Orchestrate</h2><p>Startup order with references, waits and health checks.</p></div>
  <div class="card"><span>04</span><h2>Extend the AppHost</h2><p>Custom resources and commands.</p></div>
  <div class="card"><span>05</span><h2>Test</h2><p>Integration tests that start the application.</p></div>
  <div class="card"><span>06</span><h2>Automate</h2><p>The Aspire CLI and MCP server, used by a coding agent.</p></div>
</div>

<!--
Pacing: 1:00 to 2:00.

This is what we promised in the abstract, so this is what you get.

You run a distributed application, and you add infrastructure to it.
You make sure things start in the right order.
You extend the AppHost with your own commands, and you test the whole thing.

And number six runs through all of it.
The Aspire CLI and the MCP server are how your agent finds out what's going on.

One honest remark.
You won't finish all six in the room, and that's fine.
The first three labs cover most of this list, and the rest is there for when you're fast, or for at home.
-->

---
layout: none
---

<SectionSlide number="01" title="Why Aspire" brief="What a distributed application needs before it handles its first request." />

<!--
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
Pacing: 2:00 to 3:30.

This is the application you'll work on.
It's Battleship, the game you played as a kid, and it's really not a big system.

But count with me.
A front end, a gateway, three APIs, a storage emulator, a message broker, and a bot to play against.
That's eight things that have to be up before you can fire a single shot.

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
Pacing: 3:30 to 5:00.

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
So, the application.
-->

---

# Battleship

<div class="battleship-intro">
<img src="/battleship-banner.png" alt="Battleship: command the fleet, hunt the enemy, sink them all" />
<div>

- Two players, five ships each, a 12&nbsp;x&nbsp;12 grid
- No registration: create a game and share the code
- Every shot reaches the opponent in real time
- A dev bot joins when nobody else does

</div>
</div>

<p class="small muted">Every lab ends with the same check: the game still works.</p>

<!--
Pacing: 5:00 to 6:00.

Eduard built this, and yes, it's a complete game.
Two players, five ships each, and you take turns firing until one fleet is gone.

There's no sign-up.
You create a game, you share the code, and your opponent joins.
And when you fire, the other screen updates right away.

Now, for a workshop there's one problem with a two-player game.
You need a second player.
So there's a dev bot.
If nobody joins your game within ten seconds, the bot does.
It's not a great player, but it never gets bored, and every shot you fire at it produces real requests and real traces.

You'll see it running in a couple of minutes.

One rule for all the labs: whatever you change, the game keeps working.
-->

---
clicks: 3
---

# Battleship: the running parts

<BattleshipArchitecture :clicks="$clicks" />

<!--
Pacing: 6:00 to 7:30.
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
The APIs don't call each other.
They publish events, and those go through RabbitMQ.
The Events API pushes them to the browser, and that's how your shot shows up on your opponent's screen.

The publishing is done by Dapr sidecars, and you'll see those in the dashboard too.
You don't need to know Dapr for this workshop.
Until the last lab, think of the sidecars as the plumbing that gets events onto RabbitMQ.

[click]
And the bot is just another player.
It goes through the gateway like everybody else.

So how do we get all of this running with one command?
-->

---
layout: none
---

<SectionSlide number="03" title="Aspire fundamentals" brief="The AppHost, integrations, startup order, service defaults and tests." />

<!--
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
Pacing: 7:30 to 9:30.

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
Pacing: 9:30 to 11:00.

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
Pacing: 11:00 to 12:30.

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
Pacing: 12:30 to 13:30.

One more thing on the service side, and then we'll run it.

Every .NET service in Battleship calls AddServiceDefaults.
It's a method in a shared project, right there in the solution.

It sets up OpenTelemetry, so logs, traces and metrics leave the service in a standard format.
It adds health endpoints, and those are what WaitFor looks at.
It adds service discovery and sensible retries on HTTP clients.

This is why the dashboard has something to show for every service, without any setup per service.

And it's not a black box.
The template gives you a starting point, and from then on it's your code.
Battleship added its own things to it, like authentication and CORS for the gateway.

Right, enough slides.
Let's see it run.
-->

---

# Demo: run Battleship and look around

<ol class="demo-steps">
  <li><span>Start the application with <code>aspire run</code> and open the dashboard.</span></li>
  <li><span>Resources: state, health, endpoints and the graph.</span></li>
  <li><span>Create a game and fire a few shots at the dev bot.</span></li>
  <li><span>Traces: one shot, from the gateway to storage and the published event.</span></li>
  <li><span>Structured logs: the log lines of that trace.</span></li>
  <li><span>Resource commands: change how well the dev bot plays.</span></li>
</ol>

<!--
Pacing: 13:30 to 18:00, including switching to the terminal and back.
This is lab 1, shown once, so everybody knows what a good result looks like.
Start-time: 13:30

1. In src/Aspire/HexMaster.Battleship.Aspire, run `aspire run`. Open the dashboard link.
2. Resources page: states and health, then the graph view.
   Open games-api and show the environment variables: the storage connection is there, and nobody typed it.
3. Open the frontend from the dashboard. Create a game, wait ten seconds for the bot, fire three or four shots.
4. Traces: pick a fire-shot trace. Walk it: gateway, games-api, the table storage call, the publish, events-api.
5. From a span, jump to the structured logs of that trace.
6. On the devbot resource, run "Set intelligence" and choose ProbabilityDensity. Fire a few more shots and lose.

So that's one command.
I didn't look up a port, and I didn't configure logging or tracing anywhere.

And look at that trace again.
One click on the board went through the gateway, an API, storage and a message broker, and it's all in one picture.
Keep that in mind, because in a minute we'll hand the same information to an agent.

If we're past 18:30 here: take "Extending the AppHost" and "Testing" at one sentence each.

Preparation: images pulled, Dapr initialized, one full run done beforehand so the build is warm, browser zoom readable.
Backup: screenshots of the resource graph and of one fire-shot trace.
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
Pacing: 18:00 to 19:00.

That button I just used to make the bot smarter isn't built into Aspire.
Somebody wrote it.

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
Pacing: 19:00 to 20:00.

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

<SectionSlide number="04" title="Aspire and agents" brief="The CLI, the agent setup and the way of working in every lab." />

<!--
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
Pacing: 20:00 to 22:00.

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
Everything you just saw in the dashboard is also available as commands.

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
Pacing: 22:00 to 23:30.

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
clicks: 4
---

# The loop in every lab

<div class="loop">
  <div class="panel" :class="{ current: $clicks === 1 }"><span>01</span><h2>Inspect</h2><p>The agent looks up resources, health, logs and traces through Aspire.</p></div>
  <span class="arrow">→</span>
  <div class="panel" :class="{ current: $clicks === 2 }"><span>02</span><h2>Propose</h2><p>It proposes the change and how to check it. You review before any edit.</p></div>
  <span class="arrow">→</span>
  <div class="panel" :class="{ current: $clicks === 3 }"><span>03</span><h2>Implement</h2><p>A small change to the AppHost or the configuration. You read the diff.</p></div>
  <span class="arrow">→</span>
  <div class="panel" :class="{ current: $clicks === 4 }"><span>04</span><h2>Verify</h2><p>It restarts, waits for readiness and shows the result in telemetry and tests.</p></div>
</div>

<p class="small muted">Ask for evidence before you accept a result: a log line, a trace or a passing test.</p>

<!--
Pacing: 23:30 to 25:30.

Every lab uses the same four steps.

[click]
Inspect.
The agent first looks at the running system.
Which resources are there, are they healthy, what do the traces say?
And it gets that from Aspire, not from grepping for port numbers.

[click]
Propose.
Before it edits anything, it tells you what it wants to change, and how it's going to check that it worked.
This is where you do your job.
You don't have to type the code, but you do have to understand the proposal.
If you can't explain why the API waits for the initializer, ask the agent, or ask us.

[click]
Implement.
A small change, and you read the diff.

[click]
Verify.
It restarts what's needed, waits until everything is healthy, and then it shows you.

And that last word is the important one.
Agents are very confident.
"I've added the database and everything works" is something they say a lot, and sometimes it's even true.

So ask for evidence.
Show me the trace with the database call in it.
Show me the exit code of the initializer.
With Aspire that's one command, so there's no reason to take its word for it.
You'll also notice it when the agent invents a resource name that doesn't exist.
-->

---
layout: none
routeAlias: labs
---

<SectionSlide number="05" title="The labs" brief="One feature, three core labs and five extensions." />

<!--
That's it from us.
Now your part.

This slide is the target of the L shortcut.
-->

---

# The feature: player stats

<p class="lead">Shots fired, hits, hit rate and wins per player, plus a leaderboard.</p>

<div class="panel-grid">
  <div class="panel dim"><h2>Supplied</h2><p>The application code: the recorder, the repository, the SQL, the seeding and the <code>GET /games/stats</code> endpoint.</p></div>
  <div class="panel"><h2>Yours, with the agent</h2><p>The Aspire side: composition, client registration, readiness, configuration, telemetry and tests.</p></div>
  <div class="card"><h2>Data on every action</h2><p>Every shot is recorded, so the numbers change right away.</p></div>
  <div class="card"><h2>Data at startup</h2><p>The database is seeded, so the leaderboard is full when the app starts.</p></div>
</div>

<p class="small muted">You don't write SQL or game logic today. If you end up debugging that, take the checkpoint.</p>

<!--
Pacing: 25:30 to 27:00.

All the labs work on one feature: player stats.
How many shots did you fire, how many hit, how often do you win.
And a leaderboard, because it's a game.

We've split the work on purpose.

The application code is supplied.
The code that records a shot, the queries, the endpoint.
It's all there, switched off, because it has nowhere to store anything yet.

Your part is the Aspire side.
Add the database, connect it, get the startup order right, and prove that it works.

We made two choices so you're not waiting for data.
Stats are recorded per shot, so one click on the board changes the numbers.
And the database is seeded at startup, with a history of players who never existed.
So you don't have to play twenty games before the leaderboard shows anything.

And if you find yourself debugging SQL or the Angular app, stop.
That's not what today is about.
Take the checkpoint and move on.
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
Pacing: 27:00 to 28:00.

There are three core labs, and the preflight.

The preflight checks your machine.
If it's still running, let it run.

Lab 1 is what we just showed you.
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
  <thead><tr><th>Lab</th><th>You change</th><th>Aspire focus</th><th>Time</th></tr></thead>
  <tbody>
    <tr><td>04</td><td><b>Configure without hardcoding</b></td><td>Parameters, secrets, references and configuration</td><td>20 min</td></tr>
    <tr><td>05</td><td><b>Cache with Redis</b></td><td>A second integration, cache evidence in traces</td><td>25 min</td></tr>
    <tr><td>06</td><td><b>A custom resource command</b></td><td>Resource commands an agent can run</td><td>25 min</td></tr>
    <tr><td>07</td><td><b>Agent diagnoses a broken system</b></td><td>Evidence-first diagnosis, <code>aspire start --isolated</code></td><td>30 min</td></tr>
    <tr><td>08</td><td><b>Advanced: stats through messaging</b></td><td>Messaging resources, eventual consistency</td><td>40 min</td></tr>
  </tbody>
</table>

<p class="small muted">Independent of each other: pick what interests you, in the room or at home. Only lab 08 needs messaging knowledge.</p>

<!--
Pacing: 28:00 to 28:30.

And when you're done with those, there are five more.

They don't depend on each other, so pick what you like.
Configuration, a Redis cache, your own resource command.
Lab 7 is a fun one: we break the system, and your agent has to find out what's wrong.
And lab 8 moves the stats to an event consumer, for the people who do want to touch the messaging.

Two-hour version: these are for the fast ones, and for at home. The repository isn't going anywhere.
Four-hour version: there's time for two or three of these in the room.
-->

---

# How a lab works

<div class="panel-grid">
  <div class="panel"><h2>Goal and steps</h2><p>What you build, and the Aspire concept behind it.</p></div>
  <div class="panel"><h2>Agent prompt</h2><p>A prompt to start from. Change it, and push back on the answer.</p></div>
  <div class="panel"><h2>Evidence of completion</h2><p>What has to be true before you move on.</p></div>
  <div class="panel"><h2>Checkpoint branch</h2><p>Every lab starts from a branch. Stuck or behind? Check it out and continue.</p></div>
</div>

<p class="small muted">Stuck for more than five minutes? Ask one of us.</p>

<!--
Pacing: 28:30 to 29:30.

Every lab file looks the same.

There's a goal, and there are steps.
The steps say what to achieve, not which keys to press.

There's an agent prompt.
That's a starting point.
Change it, ask follow-up questions, and don't accept an answer that doesn't convince you.

There's a list called evidence of completion.
Those are the things that have to be true before you go on.
"It compiles" is never on that list.
"The game still works" always is.

And there's a checkpoint.
Every lab starts from a branch.
So if your lab 2 ends in a state that nobody can explain anymore, check out the start of lab 3 and carry on.

And please use us.
If you've been staring at the same error for five minutes, call one of us over.
That's a lot more fun for us than walking around watching progress bars.

TODO: confirm the checkpoint branch names (lab-02-start, lab-03-start, ...) once they exist.
-->

---
layout: none
---

<TitleSlide>
  <p class="eyebrow">Getting started</p>
  <h1>Start with<br><span>lab 01</span></h1>
  <ol class="steps">
    <li><span>01</span><span>Clone <code>github.com/hexmasternl/battleship</code></span></li>
    <li><span>02</span><span>Run the preflight: <code>lab/00-preflight.md</code></span></li>
    <li><span>03</span><span><code>aspire run</code> in <code>src/Aspire/HexMaster.Battleship.Aspire</code></span></li>
    <li><span>04</span><span>Open <code>lab/01-run-and-inspect.md</code></span></li>
  </ol>
  <p class="speakers">No Docker or Dapr on your laptop? Use the <b>dev container</b>.</p>
</TitleSlide>

<!--
Pacing: 29:30 to 30:00.
Leave this slide up while people work.

So, four steps.
Clone the repository, if you haven't.
Run the preflight and check that everything is green.
Start the app with `aspire run` from the Aspire folder.
And then open lab 1.

If your laptop doesn't let you run Docker or Dapr, use the dev container.
It has every tool in it.

We'll walk around.
Have fun, and go sink some ships.

TODO: confirm the branch attendees check out, and add it to step 1.
-->
