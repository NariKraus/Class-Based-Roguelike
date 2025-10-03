<!-- Entity for a Rogue-like turn based dungeon crawler game, such as the Pixel Dungeon series -->

# Class: Entity

Represents a character, monster, or other in-game entity.  
An `Entity` has stats, health, equipment, abilities, resource pools, and methods for reacting to changes (e.g. levelling up, taking damage).

---

## Properties

### Basic

-   **name** (`string`): The entity’s name.
-   **level** (`number`, default: `1`): The current level of the entity.
-   **id** (`string`, optional): Unique identifier for persistence.
-   **entityType** (`string`, e.g. `player`, `monster`, `npc`): Broad category of entity.
-   **behaviour** (`string`, e.g. `aggressive`, `defensive`, `neutral`, `follower`): AI behaviour pattern in combat and interactions.

    -   _Aggressive:_ Attacks on sight, pursues enemies and will not flee.
    -   _Defensive:_ Attempts to flee on low health, prioritises self-preservation.
    -   _Neutral:_ Does not initiate combat, may flee or defend if attacked (50/50 chance).
    -   _Follower:_ Follows a "leader" entity, assisting in combat and exploration.
    -   _Scripted:_ Follows a predetermined set of actions or dialogue, often for quest purposes.

    Player will be randomly assigned one at game start - excluding _scripted_, but only takes effect if an effect removes normal player controls.

---

### Faction & Allegiances

-   **faction** (`string`, e.g. `adventurers`, `monsters`, `undead`): The entity’s primary allegiance.
-   **temporaryRelations** (`object`): Overrides that apply only to this entity. Used for charm, confusion, or special effects.

    ```js
    {
        adventurers: "ally", // Treats adventurers as allies, even if normally enemies
        monsters: "neutral"  // Ignores monsters instead of helping them
    }
    ```

> **Note:** Global faction relationships are managed by a central `FactionManager`.  
> Entities only need their `faction` and any `temporaryRelations`.

---

### Stats

Core attributes that determine combat effectiveness, equipment requirements, and utility.  
Each stat ranges from 0 to 200, starting at 0 for players and monsters.

-   **strength**

    -   Increases melee/physical damage.
    -   May unlock access to heavier weapons or armour.

-   **agility**

    -   Increases dodge _quality_ (chance to evade when stamina is available).
    -   Improves critical hit and accuracy.
    -   May unlock agile or ranged equipment.

-   **intelligence**

    -   Increases magical damage.
    -   Increases resistance to magical effects.
    -   May influence learning or identifying items.

-   **vitality**

    -   Increases maximum health.
    -   Increases stamina pool (see **Resource Pools**).
    -   Increases resistance to physical effects.
    -   May unlock heavy armour or durable equipment.

-   **observation**
    -   Increases detection of traps, hidden enemies, and secrets.
    -   Improves ranged accuracy and awareness in combat.
    -   May reveal extra information in dialogue or exploration.
    -   Increases chance of finding rare loot.

**Damage Calculations**

-   Damage scaling is **linear**: each point in the relevant stat increases damage by 0.5%, up to a maximum of +100% at 200 points.

**Chance Calculations**

-   Percent-based stats (crit, dodge, accuracy) use **diminishing returns** to prevent 100% guarantees.
-   Formula example:

    ```js
    function calculatePercentage(statValue) {
        return Math.min(80, statValue * (100 / (statValue + 50)));
    }
    ```

---

### Level Progression

-   **availablePoints** (`number`, default: `0`): Unspent stat points available for allocation (players only).

-   **levelChanges** (`object`): Tracks stat growth per level.
    ```js
    {
      strength: 0,
      agility: 0,
      intelligence: 0,
      vitality: 0,
      observation: 0
    }
    ```

**For Players:**

-   Receive automatic stat increases based on class (e.g., Warrior: +1 Strength, +1 Vitality).
-   Receive bonus points to allocate freely (e.g., 2 points per level).

**For Monsters/NPCs:**

-   Receive larger automatic stat increases per level.
-   No player choice – all growth is predetermined by their type/class.

---

### Derived Stats

Secondary values calculated from core stats, equipment, and effects.

-   **critChance** (`number`, %)

    -   Chance to land a critical hit.
    -   Based on **Agility**, sometimes **Observation**, and weapon modifiers.

-   **dodgeChance** (`number`, %)

    -   Chance to avoid incoming attacks.
    -   Based on **Agility** (quality) and requires stamina from **Vitality** (quantity).

-   **accuracy** (`number`, %)

    -   Likelihood of hitting a target.
    -   Based on **Agility** (melee/ranged) or **Intelligence** (magic).

-   **attackPower** (`number`)

    -   Total offensive strength.
    -   Scales from **Strength** (melee), **Agility** (ranged), or **Intelligence** (magic), plus weapon scaling.

-   **defence** (`number`)

    -   Reduces incoming physical damage.
    -   Derived from **Vitality** and armour.

-   **resistances** (`object`)

    -   Modifiers to elemental or status effect damage.
    -   Example:

        ```js
        {
            blunt: 0.1, // 10% resistance to blunt damage
            sharp: 0.2  // 20% resistance to sharp damage
        }
        ```

-   **physicalResist** (`number`, %)

    -   Reduces chance of being affected by physical effects like stuns or poison.
    -   Based on **Vitality** and certain equipment or effects.

-   **magicResist** (`number`, %)
    -   Reduces chance of being affected by magical effects like curses or silences.
    -   Based on **Intelligence** and certain equipment or effects.

---

### Resource Pools

-   **hp** (`number`): Current health points.
-   **maxHp** (`number`): Maximum health points, often derived from `vitality`.

-   **stamina** (`number`): Current stamina, used for physical exertion (dodging, sprinting, blocking, special attacks).
-   **maxStamina** (`number`): Derived from `vitality`.

    > If stamina is empty, dodges and other stamina-driven actions cannot be performed.

-   **mp** (`number`): Current mana, used for magical abilities.
-   **maxMp** (`number`): Derived from `intelligence`.

---

### Equipment

-   **weapon** (`object|null`): The equipped weapon, if any.
-   **armour** (`object|null`): The equipped armour, if any.

---

### Effects and Abilities

-   **effects** (`array`): Temporary buffs, debuffs, or conditions.
-   **abilities** (`array`): Special skills or powers the entity can use.

---

### Events & Hooks

Entities support an event-driven system to allow effects, equipment, or abilities to respond dynamically:

-   `onHit` (when the entity is damaged)
-   `onAttack` (when the entity deals damage)
-   `onDodge` (when an attack is avoided)
-   `onKill` (when entity defeats another)
-   `onDeath` (when entity is defeated)
-   `onLevelUp` (when entity levels up)
-   `onEquip` / `onUnequip` (equipment changes)

Hooks accept event data and can be extended by equipment, abilities, or temporary effects.

---

### Randomness

-   **Player actions**: Always RNG-driven (hit, miss, crit, dodge).
-   **Enemy actions**: No "random" crits/dodges - they must be tied to buffs/debuffs or specific conditions.
