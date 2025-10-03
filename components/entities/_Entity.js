const _decimalFix = (num) => Math.round(num * 100) / 100;
const _clampValue = (num, min, max) => Math.min(Math.max(num, min), max);

class Entity {
    constructor(config = {}) {
        // Basic properties
        this.name = config.name || 'Unknown Entity';
        this.level = config.level || 1;
        this.id = config.id || null;
        this.entityType = config.entityType || 'unknown';
        this.behaviour = config.behaviour || 'neutral';

        // Faction & Allegiances
        this.faction = config.faction || 'none';
        this.temporaryRelations = config.temporaryRelations || {};

        // Stats and health
        this._baseStats = {
            strength: 0, // Affects melee damage
            agility: 0, // Affects dodge, crit, ranged damage
            intelligence: 0, // Affects magic damage and resistance
            vitality: 0, // Affects health, stamina, physical resistance
            observation: 0, // Affects detection, accuracy, loot finding
            luck: 0, // Affects criticals, loot quality, random chances
            ...config.stats,
        };

        // Level progression
        this.availablePoints = config.availablePoints || 0;
        this._levelChanges = {
            strength: 0,
            agility: 0,
            intelligence: 0,
            vitality: 0,
            observation: 0,
            luck: 0,
            ...config.levelChanges,
        };

        // Resource pools
        this._resources = {
            hp: {
                value: null,

                // Base settings
                maxBase: 10,
                maxStat: 'vitality',
                maxMultiplier: config.maxMultiplier?.hp || 1,

                // Regeneration settings
                regenMultiplier: config.regenMultiplier?.hp || 0.05,
                regenStat: 'vitality',
                regenDebt: 0,
            },
            sp: {
                value: null,

                // Base settings
                maxBase: 0,
                maxStat: 'vitality',
                maxMultiplier: config.maxMultiplier?.sp || 0.5,

                // Regeneration settings
                regenMultiplier: config.regenMultiplier?.sp || 0.1,
                regenStat: 'agility',
                regenDebt: 0,
            },
            mp: {
                value: null,

                // Base settings
                maxBase: 0,
                maxStat: 'intelligence',
                maxMultiplier: config.maxMultiplier?.mp || 0.5,

                // Regeneration settings
                regenMultiplier: config.regenMultiplier?.mp || 0.1,
                regenStat: 'intelligence',
                regenDebt: 0,
            },
        };

        // Equipment (direct properties as per spec)
        this.weapon = config.weapon || null;
        this.armour = config.armour || null;

        // Effects and Abilities
        this.effects = config.effects || [];
        this.abilities = config.abilities || [];

        // Event callbacks
        this.callbacks = config.callbacks || {};

        // ♦ Initialise Entity State ♦

        // Set current resources to max on creation
        this.hp = this.maxHp;
        this.sp = this.maxSp;
        this.mp = this.maxMp;
    }

    setCallback(event, callback) {
        if (!this.callbacks[event]) {
            this.callbacks[event] = [];
        }
        this.callbacks[event].push(callback);
    }

    // ♥ Entity Methods
    // #region

    doRegen() {
        for (const key of ['hp', 'sp', 'mp']) {
            const resource = this._resources[key];
            resource.regenDebt += this[`${key}Regen`];
            const regenNow = Math.floor(resource.regenDebt);

            if (regenNow <= 0) continue;

            switch (key) {
                case 'hp':
                    this.heal(regenNow, {source: 'regen'});
                    break;
                case 'sp':
                    this.restoreSp(regenNow, {source: 'regen'});
                    break;
                case 'mp':
                    this.restoreMp(regenNow, {source: 'regen'});
                    break;
            }

            resource.regenDebt = _decimalFix(resource.regenDebt - regenNow);

            if (this[key] >= this[`max${key.toUpperCase()}`]) {
                resource.regenDebt = 0;
            }
        }
    }

    equip(item, type) {
        if (type === 'weapon') {
            this.weapon = item;
        } else if (type === 'armour') {
            this.armour = item;
        }
    }

    takeDamage(amount, ctx) {
        this.hp -= amount;
        this.callbacks.onTakeDamage?.forEach((cb) => cb(this, amount, ctx));

        if (this.hp <= 0) {
            this.hp = 0;
            this.callbacks.onDeath?.forEach((cb) => cb(this, ctx));
        }
    }

    heal(amount, ctx) {
        this.hp += amount;
        this.callbacks.onHeal?.forEach((cb) => cb(this, amount, ctx));
    }

    useSp(amount, ctx) {
        this.sp -= amount;
        this.callbacks.onUseSp?.forEach((cb) => cb(this, amount, ctx));
    }

    useMp(amount, ctx) {
        this.mp -= amount;
        this.callbacks.onUseMp?.forEach((cb) => cb(this, amount, ctx));
    }

    restoreSp(amount, ctx) {
        this.sp += amount;
        this.callbacks.onRestoreSp?.forEach((cb) => cb(this, amount, ctx));
    }

    restoreMp(amount, ctx) {
        this.mp += amount;
        this.callbacks.onRestoreMp?.forEach((cb) => cb(this, amount, ctx));
    }

    // #endregion
    // ♥ Entity Methods

    // ♥ Getters
    // #region

    // Stats
    _calcStat(statName) {
        let val = this._baseStats[statName] || 0;
        val += this._levelChanges[statName] * (this.level - 1);
        for (const source of [...this.effects, ...this.abilities, this.weapon, this.armour]) {
            val += source?.stats?.[statName] || 0;
        }
        return val;
    }
    get strength() {
        return this._calcStat('strength');
    }
    get agility() {
        return this._calcStat('agility');
    }
    get intelligence() {
        return this._calcStat('intelligence');
    }
    get vitality() {
        return this._calcStat('vitality');
    }
    get observation() {
        return this._calcStat('observation');
    }
    get luck() {
        return this._calcStat('luck');
    }

    // Resources
    get hp() {
        return this._resources.hp.value;
    }
    get sp() {
        return this._resources.sp.value;
    }
    get mp() {
        return this._resources.mp.value;
    }

    // Max Resources
    _calcMaxResource(resource) {
        let val = resource.maxBase + resource.maxMultiplier * this[resource.maxStat];
        return Math.round(val);
    }

    get maxHp() {
        return this._calcMaxResource(this._resources.hp);
    }
    get maxSp() {
        return this._calcMaxResource(this._resources.sp);
    }
    get maxMp() {
        return this._calcMaxResource(this._resources.mp);
    }

    // Resource Regeneration Rates
    _calcResourceRegenRate(resource) {
        return _decimalFix(resource.regenMultiplier * this[resource.regenStat]);
    }

    get hpRegen() {
        return this._calcResourceRegenRate(this._resources.hp);
    }
    get spRegen() {
        return this._calcResourceRegenRate(this._resources.sp);
    }
    get mpRegen() {
        return this._calcResourceRegenRate(this._resources.mp);
    }

    // #endregion
    // ♥ Getters

    // ♥ Setters
    // #region

    // Resources
    set hp(value) {
        this._resources.hp.value = _clampValue(value, 0, this.maxHp);
    }
    set sp(value) {
        this._resources.sp.value = _clampValue(value, 0, this.maxSp);
    }
    set mp(value) {
        this._resources.mp.value = _clampValue(value, 0, this.maxMp);
    }

    // #endregion
    // ♥ Setters
}

export default Entity;
