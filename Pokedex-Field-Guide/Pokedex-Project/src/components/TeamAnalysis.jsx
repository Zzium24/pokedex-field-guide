import { useState, useEffect } from "react";
import { useTeam } from "../TeamContext.jsx";
import { TYPES, calculateMatchups } from "../typeChart.js";
import { getTypeDetails } from "../pokemon.js";

export default function TeamAnalysis() {
    const { team } = useTeam();

    const [chart, setChart] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        async function loadTypes() {
            try {
                const data = await Promise.all(
                    TYPES.map(type =>
                        getTypeDetails(type, controller.signal)
                    )
                );

                if (!controller.signal.aborted) {
                    setChart(
                        Object.fromEntries(
                            data.map(type => [type.name, type])
                        )
                    );
                }
            } catch {
                if (!controller.signal.aborted) {
                    setError("Unable to load type matchups.");
                }
            }
        }

        loadTypes();

        return () => controller.abort();
    }, []);

    // Average Base Stat Total
    const totalStats = team.reduce((total, pokemon) => {
        return total + pokemon.stats.reduce(
            (sum, stat) => sum + stat.base_stat, 0
        );
    }, 0);

    const averageTotal = team.length
        ? Math.round(totalStats / team.length)
        : 0;

    // Super-effective coverage
    const covered = new Set();

    // Shared weaknesses
    const weaknesses = {};

    if (chart) {
        team.forEach(pokemon => {
            const types = pokemon.types.map(
                item => chart[item.type.name]
            );

            types.forEach(type => {
                type.damage_relations.double_damage_to.forEach(
                    item => covered.add(item.name)
                );
            });

            const matchups = calculateMatchups(types);

            TYPES.forEach(type => {
                if (matchups[type] > 1) {
                    weaknesses[type] = (weaknesses[type] || 0) + 1;
                }
            });
        });
    }

    const uncovered = TYPES.filter(type => !covered.has(type));

    const sharedWeaknesses = Object.entries(weaknesses).filter(
        ([type, count]) => count >= 2
    );

    const statNames = [
        "hp",
        "attack",
        "defense",
        "special-attack",
        "special-defense",
        "speed"
    ];

    return (
        <section className="team-panel">

            <h2>Team Analysis</h2>

            <div className="analysis-grid">

                <div>
                    <h3>Members</h3>
                    <p>{team.length}/6</p>
                </div>

                <div>
                    <h3>Average BST</h3>
                    <p>{averageTotal}</p>
                </div>

                <div>
                    <h3>Type Coverage</h3>
                    <p>{chart ? `${covered.size}/18` : "Unavailable"}</p>
                </div>

                <div>
                    <h3>Shared Weaknesses</h3>
                    <p>{chart ? sharedWeaknesses.length : "Unavailable"}</p>
                </div>

            </div>

            <h3>Average Base Stats</h3>

            {statNames.map(name => {
                const total = team.reduce((sum, pokemon) => {
                    const stat = pokemon.stats.find(
                        item => item.stat.name === name
                    );

                    return sum + (stat?.base_stat || 0);
                }, 0);

                const average = team.length
                    ? Math.round(total / team.length)
                    : 0;

                return (
                    <div className="average-stat" key={name}>
                        <span>{name.replaceAll("-", " ")}</span>
                        <progress value={average} max="255" />
                        <span>{average}</span>
                    </div>
                );
            })}

            {error && <p role="alert">{error}</p>}

            {!chart && !error && <p>Loading type matchups...</p>}

            {chart && (
                <>
                    <h3>Covered Types</h3>

                    <div className="pokemon-types">
                        {[...covered].map(type => (
                            <span
                                key={type}
                                className={`type-badge ${type}`}
                            >
                                {type}
                            </span>
                        ))}
                    </div>

                    {covered.size === 0 && <p>No covered types.</p>}

                    <h3>Uncovered Types</h3>

                    <div className="pokemon-types">
                        {uncovered.map(type => (
                            <span
                                key={type}
                                className={`type-badge ${type}`}
                            >
                                {type}
                            </span>
                        ))}
                    </div>

                    <h3>Shared Weaknesses</h3>

                    {sharedWeaknesses.length === 0 && (
                        <p>No shared weaknesses.</p>
                    )}

                    {sharedWeaknesses.map(([type, count]) => (
                        <p key={type}>
                            {type}: {count} Pokémon
                        </p>
                    ))}
                </>
            )}

        </section>
    );
}