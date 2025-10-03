import Player from './components/entities/Player.js';
import {Foe, foeDict} from './components/entities/Foes.js';

function logCharacterState(character, customStyling = {}, showStats = true, showResources = true, showRegenRates = true) {
    console.group(character.name);

    if (showStats) {
        console.group('%cStats', 'font-weight: bold; color: cyan;');
        console.log('%cStrength:', `${customStyling['strength']}`, character.strength);
        console.log('%cAgility:', `${customStyling['agility']}`, character.agility);
        console.log('%cIntelligence:', `${customStyling['intelligence']}`, character.intelligence);
        console.log('%cVitality:', `${customStyling['vitality']}`, character.vitality);
        console.log('%cObservation:', `${customStyling['observation']}`, character.observation);
        console.log('%cLuck:', `${customStyling['luck']}`, character.luck);
        console.groupEnd();
    }

    if (showResources) {
        console.group('%cResources', 'font-weight: bold; color: lime;');
        console.log('%cHP:', `${customStyling['hp']}`, character.hp, '/', character.maxHp);
        console.log('%cSP:', `${customStyling['sp']}`, character.sp, '/', character.maxSp);
        console.log('%cMP:', `${customStyling['mp']}`, character.mp, '/', character.maxMp);
        console.groupEnd();
    }

    if (showRegenRates) {
        console.group('%cResource Regeneration Rates', 'font-weight: bold; color: orange;');
        console.log('%cHP Regen:', `${customStyling['hpRegen']}`, character.hpRegen);
        console.log('%cSP Regen:', `${customStyling['spRegen']}`, character.spRegen);
        console.log('%cMP Regen:', `${customStyling['mpRegen']}`, character.mpRegen);
        console.groupEnd();
    }

    console.groupEnd();
}

const tests = {
    'Testing stats, resources, and regen rates': () => {
        const player = new Player({
            name: 'Demo Player',
            level: 5,
            stats: {
                strength: 8,
                agility: 40,
                intelligence: 70,
                vitality: 80,
                observation: 6,
                luck: 4,
            },
        });

        player.hp = Math.floor(player.maxHp * 0.5);
        player.sp = Math.floor(player.maxSp * 0.5);
        player.mp = Math.floor(player.maxMp * 0.5);

        logCharacterState(player, {}, false);

        console.log('\n');
        console.log(`Regen ${'-'.repeat(44)}`);
        console.log('\n');

        player.doRegen();

        logCharacterState(player, {}, false);

        console.log('\n');
        console.log(`%cUpdated Stats ${'='.repeat(36)}`, 'font-weight: bold; color: magenta;');
        console.log('\n');

        player.hp = Math.floor(player.maxHp * 0.5);
        player.sp = Math.floor(player.maxSp * 0.5);
        player.mp = Math.floor(player.maxMp * 0.5);

        player.equip(
            {
                stats: {
                    vitality: 20,
                    agility: 60,
                },
            },
            'armour'
        );

        // player.setCallback('onHeal', (entity, amount, ctx) => {
        //     console.warn(`%c${entity.name} healed for ${amount} HP!`, 'color: lime; font-weight: bold;', ctx.source ? `(Source: ${ctx.source})` : '');
        // });

        logCharacterState(player, {}, false);

        console.log('\n');
        console.log(`Regen ${'-'.repeat(44)}`);
        console.log('\n');

        player.doRegen();

        logCharacterState(player, {}, false);
    },
    'Testing max / regen multipliers': () => {
        const stats = {
            strength: 5,
            agility: 10,
            intelligence: 100,
            vitality: 20,
            observation: 15,
            luck: 8,
        };

        let w_1 = new Player({
            name: 'Default',
            // level: 10,
            stats: {...stats},
        });

        let w_2 = new Player({
            name: 'Buffed MP',
            // level: 10,
            stats: {...stats},
            maxMultiplier: {
                mp: 1, // Default 0.5
            },
            regenMultiplier: {
                mp: 0.2, // Default 0.1
            },
        });

        const style = 'color: magenta; font-weight: bold;';

        logCharacterState(w_1, {
            mp: style,
            mpRegen: style,
        });
        console.log('\n');
        logCharacterState(w_2, {
            mp: style,
            mpRegen: style,
        });
    },
    'Logging all existing foes': () => {
        Object.values(foeDict).forEach((foe) => {
            logCharacterState(foe, {}, true, true, false);
            console.log('\n');
        });
    },
};

// tests['Testing stats, resources, and regen rates']();
// tests['Testing max / regen multipliers']();
tests['Logging all existing foes']();