# DSOBuildSim

Frontend web application for simulating and calculating complex, rule-based character statistics for **Drakensang Online**.

DSOBuildSim allows users to configure characters using equipment, enhancements, pets, buffs and other game systems and see the resulting character statistics.

The application is build with **Angular** and handles game data loading and stat calculations entirely on the client side.

> **Current development:** The frontend is currently being developed on the `milestone-3-frontend` branch.
> The `master` branch currently contains the Spring Boot backend and REST API.
> The current frontend implementation is available on [`milestone-3-frontend`](../../tree/milestone-3-frontend).

**Technologies:** Angular, TypeScript, HTML, SCSS

---

## Screenshots

### Character Overview

![Character Overview](docs/images/overview.png)

### Jewel Selection

![Jewel Selection](docs/images/select-jewel.png)

### Collector's Bag

![Collector's Bag](docs/images/collector-bag-buff-selection.png)

### Item Editor

![Item Editor](docs/images/edit-item.png)

Additional screenshots and feature documentation can be found in the [`docs`](docs/) directory.

---

## Features

- Interactive character build configuration
- REST API for calculating character statistics
- Rule-based processing of complex game mechanics
- Automatic handling of interactions such as set bonuses and modifiers
- Modular stat calculation engine
- Equipment and inventory management
- Jewel/Rune/Dragonstone and enhancement configuration
- Collector's bag configuration

**Domain entities include:**

- Items (types: unique, mythic, sets)
- Enhancements (gems, runes, jewels)
- Additional modifiers (pets, buffs, essences)
- Skill trees and other character systems

---

## Architecture

The application follows a client-side architecture. Game data definitions are loaded from static JSON files, while all character configuration and stat calculations are handled directly in the frontend.

```
DSOBuildSim
└── frontend  # Angular web application
  └── src
    └── assets
      └── game-data # Static game data definitions
```

### Frontend

- Character configuration
- Equipment and item selection (wip)
- Jewel/Rune/Dragonstone trinkets
- Jewel/Rune/Dragonstone selection and filtering
- Collector bag buffs
- Character statistics
- Client-side stat calculation engine

---

### Frontend Tech Stack

- Angular
- TypeScript
- HTML / SCSS
- npm

---

## How It Works

1. The application loads game data definitions from local JSON assets.
2. The user configures a character using equipment, enhancements and modifiers.
3. The frontend calculates the resulting character statistics.
4. The displayed stats are updated based on the current character configuration.

## Testing (planned)

- Unit tests for core calculation logic
- Focus on correctness of stat computation and rule interactions

---

## Running the Project

### Frontend

**Requirements:**

- Node.js
- Angular CLI

**Run:**

```
cd frontend
npm install
ng serve
```

The application will be available locally at http://localhost:4200.

---

## Purpose

This project was developed to practice building structured backend systems with non-trivial business logic and to improve skills in API design and clean architecture.

Additionally, it can be used as a tool for experimenting with different character configurations.

---

## Roadmap

- Item filtering
- PvP Mode
- Build sharing
- Detailed stat breakdown

---

## License

This project is licensed under the MIT License.

---

## Disclaimer

This project is a fan-made tool and is not affiliated with or endorsed by Bigpoint or Drakensang Online.
