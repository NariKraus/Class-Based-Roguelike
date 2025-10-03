/**
 * Combat system for handling attacks between entities.
 * @param {Entity} attacker - The entity initiating the attack.
 * @param {Entity} defender - The entity receiving the attack.
 */
export function attack(attacker, defender) {
    if (!attacker.isAlive()) {
        console.log(`${attacker.name} cannot attack because they are defeated.`);
        return;
    }

    const baseDamage = attacker.attack;
    const defence = defender.defence;

    const damage = Math.max(0, baseDamage - defence);
    console.log(`${attacker.name} attacks ${defender.name} for ${damage} damage!`);

    defender.applyDamage(damage);
}
