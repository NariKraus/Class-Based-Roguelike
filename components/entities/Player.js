import Entity from './_entity.js';

class Player extends Entity {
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

export default Player;
