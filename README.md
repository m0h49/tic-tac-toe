# Tic-Tac-Toe REST API (NestJS + TypeScript)

A backend application for playing Tic-Tac-Toe against an unbeatable AI powered by the **Minimax** algorithm. Built with **NestJS** using a **three-layer architecture** (`web`, `domain`, `datasource`) and in-memory storage for concurrent game sessions.

## Table of Contents

- [Project Architecture](#project-architecture)
- [Tech Stack](#tech-stack)
- [Installation and Running](#installation-and-running)
- [REST API Specification](#rest-api-specification)
- [Request Examples](#request-examples)
- [Decision-Making Algorithm (Minimax)](#decision-making-algorithm-minimax)

---

## Project Architecture

The application is divided into three isolated layers, each structured as a dedicated NestJS module:

```text
src/
├── domain/                 # Business logic layer (pure TypeScript with no external dependencies)
│   ├── model/              # Domain models (Board, Game) and cell constants
│   ├── service/            # GameService interface and implementation (validation, Minimax)
│   └── domain.module.ts
├── datasource/             # Data persistence layer
│   ├── model/              # Storage entities (BoardEntity, GameEntity)
│   ├── mapper/             # domain <-> datasource mappers with deep matrix copying
│   ├── storage/            # Singleton in-memory storage based on Map<string, GameEntity>
│   ├── repository/         # GameRepository interface and implementation
│   └── datasource.module.ts
├── web/                    # Presentation layer (HTTP REST API)
│   ├── model/              # Data Transfer Objects (BoardDto, GameDto)
│   ├── mapper/             # web <-> domain mappers
│   ├── controller/         # REST controller (GameController)
│   └── web.module.ts
├── app.module.ts           # Root application module
└── main.ts                 # Entry point (HTTP server, CORS)
```

### Key Architectural Principles

- **Dependency Inversion:** The `domain` layer has zero dependencies on `web` or `datasource`. Cross-layer communication is handled via interfaces (`GameService`, `GameRepository`) and NestJS string DI tokens.

- **Model Isolation:** Each layer operates on its own data structures (`GameDto` -> `Game` -> `GameEntity`), converted through static mappers with deep matrix copying to prevent reference mutation across layers.
- **Concurrent Sessions:** Active games are stored in memory inside a `Map` indexed by unique `UUID`s, allowing an unlimited number of parallel games.

---

## Tech Stack

- **Language:** TypeScript
- **Framework:** NestJS (CommonJS)
- **Runtime:** Node.js
- **Storage:** In-Memory (`Map`)

---

## Installation and Running

1. Clone the repository and navigate to the project directory:

   ```bash
   git clone <YOUR_GITHUB_REPOSITORY_URL>
   cd tic-tac-toe-api
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the server in development mode:

   ```bash
   npm run start:dev
   ```

   The server will start at `http://localhost:3000`.

4. Build and run in production mode:

   ```bash
   npm run build
   npm run start:prod
   ```

---

## REST API Specification

### Make a Move

Accepts the current board state containing the player's new move, validates game rules, computes the AI's counter-move using the Minimax algorithm, and returns the updated board.

- **URL:** `/game/:uuid`
- **Method:** `POST`
- **Content-Type:** `application/json`

#### Path Parameters

| Parameter | Type | Description |
| :--- | :--- | :--- |
| `uuid` | `string` (UUID v4) | Unique identifier of the game session. If no game with this UUID exists in memory, a new session is created automatically. |

#### Request Body

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "board": {
    "grid": [,
 ,
      [0, 0, 0]
    ]
  }
}
```

**Cell values in the 3×3 `grid` matrix:**

- `0` — empty cell;
- `1` — player's mark (X);
- `2` — computer's mark (O).

#### Success Response (`201 Created`)

Returns the updated game state including the computer's move (`2`):

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "board": {
    "grid": [,
 ,
      [0, 0, 0]
    ]
  }
}
```

#### Validation Error (`400 Bad Request`)

Returned whenever game rules or payload constraints are violated:

- Invalid matrix dimensions (not 3×3) or invalid cell values (anything other than `0`, `1`, or `2`).
- Modifying or erasing previously occupied cells.
- Making more or fewer than one new move per request.
- Attempting to make a move on behalf of the computer (`2`) or continuing an already finished game.

```json
{
  "message": "Cannot modify already occupied cells",
  "error": "Bad Request",
  "statusCode": 400
}
```

---

## Request Examples

### cURL (Linux / macOS / Git Bash)

```bash
curl -X POST http://localhost:3000/game/550e8400-e29b-41d4-a716-446655440000 \
  -H "Content-Type: application/json" \
  -d '{
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "board": {
      "grid": [,
 ,
        [0, 0, 0]
      ]
    }
  }'
```

### PowerShell (Windows)

```powershell
\$body = '{"id":"550e8400-e29b-41d4-a716-446655440000","board":{"grid":[[0,0,0],[0,1,0],[0,0,0]]}}'
Invoke-RestMethod -Method Post `
  -Uri "http://localhost:3000/game/550e8400-e29b-41d4-a716-446655440000" `
  -ContentType "application/json" `
  -Body \$body | ConvertTo-Json -Depth 4
```

---

## Decision-Making Algorithm (Minimax)

The AI opponent is implemented in `GameServiceImpl` using a depth-aware recursive **Minimax** algorithm:

- **Computer win (`2`):** `10 - depth` (prioritizes the fastest path to victory).
- **Player win (`1`):** `depth - 10` (prolongs the game as much as possible if a loss is unavoidable).
- **Draw:** `0`.

The game tree traversal uses in-place backtracking on a single copied 3×3 matrix, avoiding unnecessary memory allocations at each recursive step.
