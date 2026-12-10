# SEVEN295 Sports Platform --- Design Document

> **Current implementation note:** live scoring, scorer access, scorecards,
> player statistics and leaderboards have been removed from the shipped app.
> This document remains as the original product/design reference.

**File:** `design.md`\
**Status:** Initial product and technical design\
**Purpose:** Build the SEVEN295 Sports tournament and live-scoring platform.

> This document is a proposed design for the platform being developed.
> It does not claim to reproduce or verify any third-party private/internal
> implementation. Confirm exact features and workflows against the
> reference website/app before implementation.

------------------------------------------------------------------------

## 1. Product Overview

The platform will support sports organizations, tournament
administrators, scorers, teams, players, and public users. It will
provide tournament management, match scheduling, live scoring,
scorecards, statistics, points tables, and public tournament
information.

### Main objectives

-   Manage sports organizations, tournaments, teams, players, venues,
    and fixtures.
-   Provide reliable live match scoring and score updates.
-   Display scorecards, player statistics, leaderboards, and points
    tables.
-   Give administrators tools to manage the complete tournament
    lifecycle.
-   Allow users and visitors to follow tournaments and matches.
-   Maintain a reliable audit trail for score changes and administrative
    actions.

## 2. Login Structure

The platform will have **two main login entry points**:

1.  **Admin Login** --- for authorized staff who manage the platform,
    tournaments, teams, fixtures, scoring, and content.
2.  **User Login** --- for registered users such as team managers,
    players, and other account holders.

Both entry points can use the same authentication service and user
database. After login, the system checks the user's role and permissions
and opens the appropriate dashboard.

### Recommended roles and permissions

  -----------------------------------------------------------------------
  Role                                Main permissions
  ----------------------------------- -----------------------------------
  Super Admin                         Full platform access; manage
                                      administrators, settings,
                                      organizations, and all tournaments

  Tournament Admin                    Manage assigned tournaments, teams,
                                      fixtures, venues, and tournament
                                      information

  Scorer                              Enter and update match events and
                                      scores for assigned matches

  Team Manager                        Manage assigned team details and
                                      player roster

  Player                              View own profile, team, match
                                      information, and statistics

  Normal User                         Browse tournaments, fixtures, live
                                      scores, scorecards, and
                                      leaderboards
  -----------------------------------------------------------------------

**Important:** These are proposed platform roles, not verified against any external platform
account roles. Permissions should be configurable and enforced by the
backend, not just hidden in the interface.

## 3. Main Platform Modules

### 3.1 Admin Dashboard

-   Overview of tournaments, teams, players, and matches.
-   Upcoming, live, and completed match summaries.
-   User and role management.
-   Organization and tournament management.
-   Activity logs and operational alerts.

### 3.2 Tournament Management

-   Create, edit, publish, archive, and manage tournaments.
-   Set sport, format, rules, dates, registration period, and venue.
-   Add participating teams.
-   Configure groups, rounds, playoffs, and knockout stages as required.
-   Publish tournament details and fixtures.

### 3.3 Team and Player Management

-   Create and manage teams.
-   Add team logos and team information.
-   Register players and maintain player profiles.
-   Assign players to teams and tournaments.
-   Manage team rosters and eligibility.

### 3.4 Match and Fixture Management

-   Create fixtures and assign teams.
-   Set date, time, venue, and match format.
-   Support scheduled, live, completed, postponed, and cancelled
    statuses.
-   Assign scorers and match officials.
-   Allow authorized administrators to reschedule matches.

### 3.5 Live Scoring

The scoring module must be designed around the selected sport and its
rules. For a cricket-style scoring workflow, it may include:

-   Runs, wickets, overs, extras, and innings.
-   Striker and non-striker selection.
-   Bowler selection and bowling figures.
-   Ball-by-ball event history.
-   Scorecard and innings summary.
-   Match status and result.
-   Undo, correction, and event audit history.

Do not assume cricket is the only supported sport. Keep sport-specific
scoring rules modular so additional sports can be added without
rewriting tournament management.

### 3.6 Live Match Centre

-   Current score and match status.
-   Live scorecard.
-   Recent scoring events or ball-by-ball commentary, where applicable.
-   Team and player details.
-   Match result and summary after completion.

### 3.7 Points Table and Leaderboards

-   Tournament standings.
-   Matches played, wins, losses, ties, points, and applicable
    tie-breakers.
-   Team rankings.
-   Player performance statistics.
-   Top performers and leaderboards.

All calculations must follow the rules configured for the relevant sport
and tournament.

### 3.8 Public Website and User Dashboard

Public-facing pages may include:

-   Home page.
-   Live matches.
-   Upcoming matches.
-   Completed matches and results.
-   Tournament listing and tournament detail pages.
-   Team and player profiles.
-   Scorecards, points tables, and leaderboards.
-   Login and registration.

The user dashboard should show relevant followed tournaments, teams,
matches, and profile information according to the user's permissions.

### 3.9 Notifications

-   Match reminders.
-   Match start and result notifications.
-   Tournament announcements.
-   Schedule changes.
-   Optional push, email, or WhatsApp notifications, subject to provider
    setup and user consent.

### 3.10 Reports and Audit Logs

-   Tournament reports.
-   Match and player statistics.
-   Team performance reports.
-   User activity history.
-   Score correction history.
-   Administrative action logs.

## 4. Recommended Technology Architecture

The following is a proposed architecture, not a confirmed description of
any reference technology stack.

  -----------------------------------------------------------------------
  Layer                   Recommended technology  Responsibility
  ----------------------- ----------------------- -----------------------
  Web frontend            React + Tailwind CSS    Admin dashboard and
                                                  public website

  Mobile app              Flutter                 Android/iOS user
                                                  experience

  Backend API             Node.js + Express       Business logic,
                                                  authentication,
                                                  permissions, and APIs

  Primary database        PostgreSQL              Persistent relational
                                                  data

  Cache / temporary data  Redis                   Caching, rate limits,
                                                  and short-lived data

  Real-time coordination  Cloudflare Durable      Coordinate live match
                          Objects or a suitable   updates
                          WebSocket service       

  Media storage           Cloudflare R2           Logos, profile photos,
                                                  and media

  Edge and security       Cloudflare DNS, CDN,    DNS, delivery, and edge
                          WAF, and SSL            protection
  -----------------------------------------------------------------------

### Database recommendation

Use **PostgreSQL as the primary database** for users, tournaments,
teams, fixtures, scoring events, scorecards, and statistics. It provides
relational integrity and transaction support, which are important for
accurate scoring.

Cloudflare services can complement PostgreSQL:

-   **D1:** SQLite-compatible database for suitable Cloudflare-native
    workloads; not the recommended primary store for this relational
    scoring design.
-   **R2:** Object storage for images and other media.
-   **Workers:** Edge functions and lightweight API tasks.
-   **Durable Objects:** Stateful coordination and WebSocket sessions
    for live match updates.
-   **KV:** Fast key-value storage for suitable cache/configuration use
    cases.
-   **Queues:** Background jobs such as notifications and report
    generation.
-   **Hyperdrive:** Connection pooling/optimization for supported
    external databases such as PostgreSQL.

Choose services based on expected traffic, cost, operational complexity,
and deployment requirements.

## 5. High-Level System Flow

### Standard request flow

1.  User opens the web application or mobile app.
2.  Frontend sends a request to the backend API.
3.  Backend authenticates the user and checks role permissions.
4.  Backend reads or updates PostgreSQL.
5.  Backend returns the response to the frontend.

### Live scoring flow

1.  Authorized scorer submits a scoring event.
2.  Backend validates the match state, scorer permission, and
    sport-specific rules.
3.  Backend stores the event and updates the match state within a
    database transaction.
4.  Backend publishes the committed update to the live-match channel.
5.  Connected viewers receive the update through WebSockets.
6.  The match centre refreshes the score and relevant statistics.

### Scoring reliability requirements

-   Store each scoring event as an immutable or auditable record.
-   Use database transactions for event and score-state updates.
-   Add idempotency protection to prevent duplicate submissions.
-   Support authorized undo and correction workflows.
-   Record who made each change and when.
-   Provide a way to rebuild score summaries from the event history.
-   Reconcile the displayed score with the stored match event history.

## 6. Initial Database Design

The following is a starting point. Final columns, relationships,
constraints, and sport-specific tables should be designed after
confirming tournament formats and scoring rules.

  -----------------------------------------------------------------------
  Table                               Purpose
  ----------------------------------- -----------------------------------
  users                               Login identities and account
                                      details

  roles                               Available platform roles

  user_roles                          Assign one or more roles to users

  organizations                       Clubs, academies, associations, or
                                      organizers

  tournaments                         Tournament information and
                                      configuration

  tournament_teams                    Teams registered in tournaments

  teams                               Team profiles and details

  players                             Player profiles

  team_players                        Player-to-team membership history

  venues                              Match venues

  matches                             Fixtures, match status, and result
                                      references

  match_periods                       Innings, sets, quarters, or other
                                      sport-specific periods

  match_events                        Ball-by-ball or event-by-event
                                      scoring history

  scorecards                          Calculated or stored match
                                      summaries

  points_table                        Tournament standings or calculated
                                      standings

  player_statistics                   Player performance summaries

  notifications                       Notification records and delivery
                                      status

  subscriptions                       User notification/follow
                                      preferences, if required

  audit_logs                          Important user and system actions
  -----------------------------------------------------------------------

### Database design principles

-   Use primary keys and foreign keys.
-   Add indexes for frequently searched fields such as tournament, team,
    match status, and match date.
-   Store timestamps consistently in UTC and display them in the user's
    local timezone.
-   Keep scoring events separate from calculated summaries.
-   Avoid storing the same calculated statistic in multiple places
    unless there is a clear performance reason.
-   Use migrations and maintain backups.

## 7. Security and Access Control

-   Hash passwords using a modern password-hashing algorithm.
-   Use secure session or token handling.
-   Enforce role-based access control on every protected backend
    endpoint.
-   Validate all user input on the server.
-   Apply rate limiting to login and sensitive endpoints.
-   Keep secrets and API keys in environment variables or a secrets
    manager.
-   Use HTTPS in production.
-   Maintain audit logs for administrative and scoring changes.
-   Restrict scorers to matches assigned to them.
-   Back up the database and test restoration procedures.

## 8. Suggested Development Phases

### Phase 1 --- Foundation

-   Confirm product requirements and sport(s).
-   Set up project structure and environments.
-   Design PostgreSQL schema and migrations.
-   Implement authentication and role-based access.
-   Build Admin Login and User Login entry points.

### Phase 2 --- Administration

-   Admin dashboard.
-   User and role management.
-   Organization, team, and player management.
-   Tournament creation and configuration.

### Phase 3 --- Fixtures

-   Venue management.
-   Match scheduling.
-   Fixture listing and match status.
-   Scorer assignment.

### Phase 4 --- Scoring

-   Sport-specific scoring engine.
-   Scoring interface.
-   Event history and score correction.
-   Scorecards and match results.

### Phase 5 --- Live Experience

-   WebSocket updates.
-   Live match centre.
-   Points tables and leaderboards.
-   Notifications.

### Phase 6 --- Public and Mobile Experience

-   Public website pages.
-   User dashboard.
-   Flutter mobile app.
-   Responsive layouts and accessibility improvements.

### Phase 7 --- Testing and Launch

-   Unit, integration, and end-to-end testing.
-   Permission and security testing.
-   Concurrent live-scoring tests.
-   Backup and recovery tests.
-   Production deployment and monitoring.

## 9. Key Decisions to Confirm Before Development

1.  Which sports must be supported at launch?
2.  Is the first release cricket-focused, or should the scoring engine
    support multiple sports from day one?
3.  Which tournament formats are required?
4.  Can one user have multiple roles?
5.  Will team managers and scorers receive separate dashboards?
6.  Is the mobile app required for the first release or a later phase?
7.  Which live features are essential at launch?
8.  Are subscriptions, paid registrations, or online payments required?
9.  Which exact reference screens/workflows should be used
    as the functional reference?

## 10. Initial Recommended Direction

For the first implementation, use:

-   **Two login entry points:** Admin Login and User Login.
-   **One shared authentication and authorization backend.**
-   **Role-based permissions** for Super Admin, Tournament Admin,
    Scorer, Team Manager, Player, and Normal User.
-   **React + Tailwind CSS** for the web platform.
-   **Node.js + Express** for the backend.
-   **PostgreSQL** as the primary database.
-   **Flutter** for the mobile app when the web workflows are stable.
-   **Cloudflare** for DNS, security, edge delivery, media storage, and
    selected real-time infrastructure.

Build the platform in phases. First make tournament setup, team/player
management, fixtures, and accurate scoring reliable. Then add advanced
live features, leaderboards, notifications, and the mobile experience.
