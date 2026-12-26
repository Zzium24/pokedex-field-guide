export const TYPES = [
    "normal", "fire", "water", "electric",
    "grass", "ice", "fighting", "poison",
    "ground", "flying", "psychic", "bug",
    "rock", "ghost", "dragon", "dark",
    "steel", "fairy"
];

export function calculateMatchups(typeData) {

    const matchups = {};

    // Start every type at normal damage

    TYPES.forEach(type => {
        matchups[type] = 1;
    });

    typeData.forEach(data => {

        const relations = data.damage_relations;

        relations.double_damage_from.forEach(type => {
            if (type.name in matchups) {
                matchups[type.name] *= 2;
            }
        });

        relations.half_damage_from.forEach(type => {
            if (type.name in matchups) {
                matchups[type.name] *= 0.5;
            }
        });

        relations.no_damage_from.forEach(type => {
            if (type.name in matchups) {
                matchups[type.name] = 0;
            }
        });
    });

    return matchups;
}