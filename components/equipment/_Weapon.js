class Weapon {
    /**
     * Creates a new Weapon
     * @param {string} name - The weapon's name
     * @param {Array} damageRange - Damage range as [min, max]
     */
    constructor({name = '', damageRange = [1, 1]}) {
        this.name = name;
        this.damageRange = damageRange;
    }

    /**
     * Calculates random damage within the weapon's damage range
     * @returns {number} Random damage value
     */
    getDamage() {
        const [min, max] = this.damageRange;
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    /**
     * Gets the weapon's damage value
     * @returns {number} Damage value
     */
    get damage() {
        return this.getDamage();
    }
}

export default Weapon;
