import { useState, useEffect } from "react";
import { useSearchParams } from "react-router";
import { getPokemonList, getPokemon, getTypeDetails } from "../pokemon.js";
import { calculateMatchups } from "../typeChart.js";
import { useTeam } from "../TeamContext.jsx";

export default function ComparePage() {
    const { team } = useTeam();

    const [params, setParams] = useSearchParams();

    const leftId = params.get("left") || "1";
    const rightId = params.get("right") || (leftId === "4" ? "1" : "4");

    const [pokemonList, setPokemonList] = useState([]);
    const [left, setLeft] = useState(null);
    const [right, setRight] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);

    // Load Pokémon list
    useEffect(() => {
        const controller = new AbortController();

        getPokemonList(controller.signal)
            .then(data => {
                if (!controller.signal.aborted) {
                    setPokemonList(data);
                }
            })
            .catch(() => {
                // Saved team members remain available.
            });

        return () => controller.abort();
    }, [retry]);

    // Load the selected Pokémon
    useEffect(() => {
        const controller = new AbortController();

        async function loadPokemon() {
            setLoading(true);
            setError("");

            try {
                if (Number(leftId) === Number(rightId)) {
                    throw new Error("Choose two different Pokémon.");
                }

                const data = await Promise.all([
                    team.find(p => p.id === Number(leftId)) ||
                        getPokemon(Number(leftId), controller.signal),

                    team.find(p => p.id === Number(rightId)) ||
                        getPokemon(Number(rightId), controller.signal)
                ]);

                if (!controller.signal.aborted) {
                    setLeft(data[0]);
                    setRight(data[1]);
                }

            } catch (err) {
                if (!controller.signal.aborted) {
                    setError(err.message || "Unable to load Pokémon.");
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        loadPokemon();

        return () => controller.abort();

    }, [leftId, rightId, team, retry]);

    // Combine catalogue and team Pokémon without duplicates
    const options = [
        ...new Map(
            [...pokemonList, ...team].map(p => [p.id, p])
        ).values()
    ];

    // Keep the current selections visible
    [leftId, rightId].forEach(id => {
        if (!options.some(p => p.id === Number(id))) {
            options.push({
                id: Number(id),
                name: `Pokémon #${id}`
            });
        }
    });

    // Swap selected Pokémon
    function swapPokemon() {
        setParams({
            left: rightId,
            right: leftId
        });
    }

    const leftTotal = left?.stats.reduce(
        (sum, stat) => sum + stat.base_stat, 0
    ) || 0;

    const rightTotal = right?.stats.reduce(
        (sum, stat) => sum + stat.base_stat, 0
    ) || 0;

    return (
        <div className="compare-page">

            <h1>Compare Pokémon</h1>

            <div className="compare-controls">

                <div>
                    <label htmlFor="left-pokemon">
                        First Pokémon
                    </label>

                    <select
                        id="left-pokemon"
                        value={leftId}
                        onChange={e => setParams({
                            left: e.target.value,
                            right: rightId
                        })}
                    >
                        {options.map(pokemon => (
                            <option
                                key={pokemon.id}
                                value={pokemon.id}
                                disabled={pokemon.id === Number(rightId)}
                            >
                                {pokemon.name}
                            </option>
                        ))}
                    </select>
                </div>

                <button
                    className="team-button"
                    onClick={swapPokemon}
                >
                    Swap
                </button>

                <div>
                    <label htmlFor="right-pokemon">
                        Second Pokémon
                    </label>

                    <select
                        id="right-pokemon"
                        value={rightId}
                        onChange={e => setParams({
                            left: leftId,
                            right: e.target.value
                        })}
                    >
                        {options.map(pokemon => (
                            <option
                                key={pokemon.id}
                                value={pokemon.id}
                                disabled={pokemon.id === Number(leftId)}
                            >
                                {pokemon.name}
                            </option>
                        ))}
                    </select>
                </div>

            </div>

            {loading && <p role="status">Loading Pokémon...</p>}

            {error && (
                <div role="alert">
                    <p>{error}</p>
                    <button onClick={() => setRetry(n => n + 1)}>
                        Try again
                    </button>
                </div>
            )}

            {!loading && !error && left && right && (
                <>
                    <div className="compare-grid">
                        <CompareCard pokemon={left} />
                        <CompareCard pokemon={right} />
                    </div>

                    <section className="team-panel">

                        <h2>Base Stat Comparison</h2>

                        {left.stats.map(stat => {
                            const name = stat.stat.name;
                            const a = stat.base_stat;

                            const b = right.stats.find(
                                item => item.stat.name === name
                            ).base_stat;

                            return (
                                <div
                                    className="compare-stat"
                                    key={name}
                                >
                                    <div className={a > b ? "higher-stat" : ""}>
                                        {a}
                                        {a > b && " ↑"}

                                        <div className="bar-track left-bar">
                                            <div style={{
                                                width: `${a / 255 * 100}%`
                                            }} />
                                        </div>
                                    </div>

                                    <span className="stat-name">
                                        {name.replaceAll("-", " ")}
                                    </span>

                                    <div className={b > a ? "higher-stat" : ""}>
                                        {b}
                                        {b > a && " ↑"}

                                        <div className="bar-track">
                                            <div style={{
                                                width: `${b / 255 * 100}%`
                                            }} />
                                        </div>
                                    </div>

                                </div>
                            );
                        })}

                        <div className="compare-stat">
                            <strong>{leftTotal}</strong>
                            <strong>Total</strong>
                            <strong>{rightTotal}</strong>
                        </div>

                        <p className="compare-result" role="status">
                            {leftTotal === rightTotal
                                ? "Both Pokémon have equal base stat totals."
                                : `${leftTotal > rightTotal
                                    ? left.name
                                    : right.name
                                } has a higher base stat total.`
                            }
                        </p>

                    </section>

                    <div className="compare-grid">
                        <MatchupProfile pokemon={left} />
                        <MatchupProfile pokemon={right} />
                    </div>

                </>
            )}

        </div>
    );
}
function CompareCard({ pokemon }) {
    const total = pokemon.stats.reduce(
        (sum, stat) => sum + stat.base_stat, 0
    );

    return (
        <div className="compare-card">

            <p>#{String(pokemon.id).padStart(4, "0")}</p>

            <img
                src={
                    pokemon.sprites.other["official-artwork"].front_default ||
                    pokemon.sprites.front_default
                }
                alt={pokemon.name}
            />

            <h2>{pokemon.name}</h2>

            <div className="pokemon-types">
                {pokemon.types.map(item => (
                    <span
                        key={item.type.name}
                        className={`type-badge ${item.type.name}`}
                    >
                        {item.type.name}
                    </span>
                ))}
            </div>

            <p>Base Stat Total: {total}</p>

        </div>
    );
}
function MatchupProfile({ pokemon }) {
    const [result, setResult] = useState(null);

    useEffect(() => {
        const controller = new AbortController();

        async function loadMatchups() {
            try {
                const data = await Promise.all(
                    pokemon.types.map(item =>
                        getTypeDetails(
                            item.type.name,
                            controller.signal
                        )
                    )
                );

                if (!controller.signal.aborted) {
                    setResult({
                        id: pokemon.id,
                        matchups: calculateMatchups(data)
                    });
                }

            } catch {
                if (!controller.signal.aborted) {
                    setResult({
                        id: pokemon.id,
                        error: true
                    });
                }
            }
        }

        loadMatchups();

        return () => controller.abort();

    }, [pokemon]);

    const matchups = result?.id === pokemon.id
        ? result.matchups
        : null;

    const groups = [
        {
            name: "Weak to",
            check: value => value > 1
        },
        {
            name: "Resistant to",
            check: value => value > 0 && value < 1
        },
        {
            name: "Immune to",
            check: value => value === 0
        }
    ];

    return (
        <section className="team-panel">

            <h2>{pokemon.name} Matchups</h2>

            {result?.id === pokemon.id && result.error ? (
                <p>Unable to load type matchups.</p>
            ) : !matchups ? (
                <p>Loading matchups...</p>
            ) : (
                groups.map(group => {
                    const types = Object.entries(matchups).filter(
                        ([type, value]) => group.check(value)
                    );

                    return (
                        <div key={group.name}>

                            <h3>{group.name}</h3>

                            <div className="pokemon-types">

                                {types.length === 0 && <p>None</p>}

                                {types.map(([type, value]) => (
                                    <span
                                        key={type}
                                        className={`type-badge ${type}`}
                                    >
                                        {type} ×{value}
                                    </span>
                                ))}

                            </div>

                        </div>
                    );
                })
            )}

        </section>
    );
}