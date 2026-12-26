import { useState, useEffect } from "react";
import { useParams, Link } from "react-router";
import TeamButton from "../components/TeamButton.jsx";

import {
    getPokemon,
    getSpecies,
    getEvolution,
    getTypeDetails
} from "../pokemon.js";

import { calculateMatchups } from "../typeChart.js";
import EvolutionChain from "../components/EvolutionChain.jsx";

export default function PokemonPage() {

    const { id } = useParams();

    const pokemonId = Number(id);

    const validId =
        /^\d+$/.test(id) &&
        pokemonId >= 1 &&
        pokemonId <= 1025;

    const [result, setResult] = useState({
        id: null,
        status: "loading"
    });

    const [attempt, setAttempt] = useState(0);

    // Fetch Pokémon information

    useEffect(() => {

        if (!validId) return;

        const controller = new AbortController();

        async function loadDetails() {

            setResult({
                id: pokemonId,
                status: "loading"
            });

            let pokemonFound = false;

            try {

                const pokemon = await getPokemon(
                    pokemonId, controller.signal
                );

                pokemonFound = true;

                const species = await getSpecies(
                    pokemonId, controller.signal
                );

                const typeData = await Promise.all(
                    pokemon.types.map(item =>
                        getTypeDetails(
                            item.type.name,
                            controller.signal
                        )
                    )
                );

                const evolution = species.evolution_chain
                    ? await getEvolution(
                        species.evolution_chain.url,
                        controller.signal
                    )
                    : null;

                if (controller.signal.aborted) return;

                setResult({
                    id: pokemonId,
                    status: "success",
                    pokemon,
                    species,
                    evolution,
                    matchups: calculateMatchups(typeData)
                });

            } catch (error) {

                if (controller.signal.aborted) return;

                setResult({
                    id: pokemonId,
                    status: error.status === 404 && !pokemonFound
                        ? "missing"
                        : "error"
                });

            }
        }

        loadDetails();

        return () => controller.abort();

    }, [pokemonId, validId, attempt]);

    // Invalid Pokémon

    if (!validId || (
        result.id === pokemonId &&
        result.status === "missing"
    )) {
        return (
            <section>
                <h1>Pokémon Not Found</h1>
                <Link to="/">Back to Field Guide</Link>
            </section>
        );
    }

    // Loading

    if (
        result.id !== pokemonId ||
        result.status === "loading"
    ) {
        return <p role="status">Loading Pokémon details...</p>;
    }

    // Network error

    if (result.status === "error") {
        return (
            <section>
                <h1>Unable to Load Pokémon</h1>

                <button onClick={() => setAttempt(a => a + 1)}>
                    Try Again
                </button>

                <p>
                    <Link to="/">Back to Field Guide</Link>
                </p>
            </section>
        );
    }

    const { pokemon, species, evolution, matchups } = result;

    const artwork =
        pokemon.sprites.other["official-artwork"].front_default
        || pokemon.sprites.front_default;

    const totalStats = pokemon.stats.reduce(
        (total, stat) => total + stat.base_stat, 0
    );

    const description = species.flavor_text_entries.find(
        item => item.language.name === "en"
    )?.flavor_text.replace(/\s+/g, " ");

    const weakness = Object.entries(matchups).filter(
        ([type, value]) => value > 1
    );

    const resistance = Object.entries(matchups).filter(
        ([type, value]) => value > 0 && value < 1
    );

    const immunity = Object.entries(matchups).filter(
        ([type, value]) => value === 0
    );

    return (
        <section className="detail-page">

            <Link className="detail-button" to="/">
                Back to Field Guide
            </Link>

            {/* Pokémon Profile */}

            <div className="pokemon-profile">

                <div>
                    {artwork && (
                        <img src={artwork} alt={pokemon.name} />
                    )}
                </div>

                <div>

                    <p>#{String(pokemon.id).padStart(4, "0")}</p>

                    <h1>{pokemon.name}</h1>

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

                    <p>{description || "Description unavailable."}</p>

                    <p>Height: {pokemon.height / 10} m</p>

                    <p>Weight: {pokemon.weight / 10} kg</p>

                    <p>
                        Habitat: {species.habitat?.name || "Unknown"}
                    </p>

                    <p>
                        Abilities: {pokemon.abilities.map(
                            item => item.ability.name
                        ).join(", ")}
                    </p>

                    <Link
                        className="detail-button"
                        to={`/compare?left=${pokemon.id}`}
                    >
                        Compare
                    </Link>
                <TeamButton pokemon={pokemon} />
                </div>

            </div>

            {/* Base Stats */}

            <div className="detail-panel">

                <h2>Base Stats</h2>

                {pokemon.stats.map(item => (
                    <div className="stat-row" key={item.stat.name}>

                        <label htmlFor={`stat-${item.stat.name}`}>
                            {item.stat.name.replaceAll("-", " ")}
                        </label>

                        <progress
                            id={`stat-${item.stat.name}`}
                            max="255"
                            value={item.base_stat}
                        />

                        <strong>{item.base_stat}</strong>

                    </div>
                ))}

                <h3>Base Stat Total: {totalStats}</h3>

            </div>

            {/* Type Matchups */}

            <div className="detail-panel">

                <h2>Type Matchups</h2>

                <h3>Weak to</h3>

                <div className="matchup-types">

                    {weakness.map(([type, value]) => (
                        <span
                            className={`type-badge ${type}`}
                            key={type}
                        >
                            {type} ×{value}
                        </span>
                    ))}

                    {weakness.length === 0 && <p>None</p>}

                </div>

                <h3>Resistant to</h3>

                <div className="matchup-types">

                    {resistance.map(([type, value]) => (
                        <span
                            className={`type-badge ${type}`}
                            key={type}
                        >
                            {type} ×{value === 0.25 ? "¼" : "½"}
                        </span>
                    ))}

                    {resistance.length === 0 && <p>None</p>}

                </div>

                <h3>Immune to</h3>

                <div className="matchup-types">

                    {immunity.map(([type]) => (
                        <span
                            className={`type-badge ${type}`}
                            key={type}
                        >
                            {type} ×0
                        </span>
                    ))}

                    {immunity.length === 0 && <p>None</p>}

                </div>

            </div>

            {/* Evolution */}

            <div className="detail-panel">

                <h2>Evolution Chain</h2>

                {evolution ? (
                    <EvolutionChain
                        chain={evolution.chain}
                        currentId={pokemonId}
                    />
                ) : (
                    <p>Evolution information unavailable.</p>
                )}

            </div>

            {/* Training Facts */}

            <div className="detail-panel">

                <h2>Training Information</h2>

                <p>
                    Egg Groups: {species.egg_groups.map(
                        group => group.name
                    ).join(", ") || "Unknown"}
                </p>

                <p>
                    Growth Rate: {species.growth_rate?.name || "Unknown"}
                </p>

                <p>Capture Rate: {species.capture_rate ?? "Unknown"}</p>

                <p>Base Happiness: {species.base_happiness ?? "Unknown"}</p>

            </div>

        </section>
    );
}