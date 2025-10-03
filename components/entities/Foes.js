import Entity from './_entity.js';

class Foe extends Entity {
    constructor(params) {
        super(params);

        const events = ['onTakeDamage', 'onDeath', 'onHeal', 'onUseSp', 'onUseMp', 'onRestoreSp', 'onRestoreMp'];

        events.forEach((event) => {
            this.setCallback(event, (entity, amount, ctx) => {
                console.debug({
                    event,
                    entity: entity.name,
                    type: 'Player',
                    amount,
                    source: ctx.source || 'unknown',
                });
            });
        });
    }
}

const foeDict = {
    goblin: new Foe({
        name: 'Goblin',
        level: 1,
        stats: {
            strength: 5,
            agility: 10,
            intelligence: 3,
            vitality: 4,
            observation: 2,
            luck: 1,
        },
    }),
    orc: new Foe({
        name: 'Orc',
        level: 2,
        stats: {
            strength: 10,
            agility: 5,
            intelligence: 2,
            vitality: 8,
            observation: 3,
            luck: 2,
        },
    }),
    troll: new Foe({
        name: 'Troll',
        level: 3,
        stats: {
            strength: 15,
            agility: 5,
            intelligence: 1,
            vitality: 12,
            observation: 2,
            luck: 1,
        },
    }),
};

// Export the Foe class and the foe dictionary
export {Foe, foeDict};
