import { useState, useEffect } from "react";
import { useSearchParams } from "react-router";

import PokemonCard from "../components/PokemonCard.jsx";

import {
    getPokemonList,
    getPokemon,
    getPokemonByType
} from "../pokemon.js";

const types = [
    "normal", "fire", "water", "electric",
    "grass", "ice", "fighting", "poison",
    "ground", "flying", "psychic", "bug",
    "rock", "ghost", "dragon", "dark",
    "steel", "fairy"
];

const PAGE_SIZE = 12;

export default function FieldGuide() {

    const [params, setParams] = useSearchParams();

    const search = params.get("search") || "";
    const type = params.get("type") || "all";
    const sort = params.get("sort") || "number";
    const view = params.get("view") || "grid";

    const page = Math.max(
        1, parseInt(params.get("page"), 10) || 1
    );

    const [pokemon, setPokemon] = useState([]);
    const [total, setTotal] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0);

    // Update the URL
    function updateFilter(name, value) {

        const next = new URLSearchParams(params);

        next.set(name, value);

        if (name !== "page" && name !== "view") {
            next.set("page", "1");
        }

        setParams(next);
    }

    // Fetch and filter Pokémon
    useEffect(() => {

        const controller = new AbortController();

        async function loadPokemon() {

            setLoading(true);
            setError("");

            try {

                let list = await getPokemonList(controller.signal);

                // Search by name or number

                const query = search.trim().toLowerCase()
                    .replace(/^#/, "");

                list = list.filter(p => {

                    if (/^\d+$/.test(query)) {
                        return p.id === Number(query);
                    }

                    return p.name.includes(query);
                });

                // Filter by type

                if (types.includes(type)) {

                    const matchingNames = await getPokemonByType(
                        type, controller.signal
                    );

                    list = list.filter(p =>
                        matchingNames.includes(p.name)
                    );
                }

                // Sort Pokémon

                list = [...list].sort((a, b) => {
                    if (sort === "name") {
                        return a.name.localeCompare(b.name);
                    }

                    return a.id - b.id;
                });

                // Pagination

                const safePage = Math.min(
                    page,
                    Math.max(1, Math.ceil(list.length / PAGE_SIZE))
                );

                const start = (safePage - 1) * PAGE_SIZE;

                const visiblePokemon = list.slice(
                    start, start + PAGE_SIZE
                );

                // Fetch details for visible Pokémon only

                const details = await Promise.all(
                    visiblePokemon.map(p =>
                        getPokemon(p.id, controller.signal)
                    )
                );

                if (controller.signal.aborted) return;

                setPokemon(details);
                setTotal(list.length);
                setCurrentPage(safePage);

            } catch {

                if (!controller.signal.aborted) {
                    setError("Unable to load Pokémon. Please try again.");
                }

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        loadPokemon();

        return () => controller.abort();

    }, [search, type, sort, page, attempt]);

    const totalPages = Math.ceil(total / PAGE_SIZE);

    return (
        <section>

            <h1>Field Guide</h1>

            <p>Explore the world of Pokémon.</p>

            <div className="filters">

                <label>
                    Search Pokémon

                    <input
                        type="search"
                        placeholder="Name or number"
                        value={search}
                        onChange={e =>
                            updateFilter("search", e.target.value)
                        }
                    />
                </label>

                <label>
                    Type

                    <select
                        value={type}
                        onChange={e =>
                            updateFilter("type", e.target.value)
                        }
                    >
                        <option value="all">All Types</option>

                        {types.map(t => (
                            <option key={t} value={t}>
                                {t}
                            </option>
                        ))}

                    </select>
                </label>

                <label>
                    Sort by

                    <select
                        value={sort}
                        onChange={e =>
                            updateFilter("sort", e.target.value)
                        }
                    >
                        <option value="number">Pokédex Number</option>
                        <option value="name">Name A–Z</option>
                    </select>
                </label>

                <label>
                    View

                    <select
                        value={view}
                        onChange={e =>
                            updateFilter("view", e.target.value)
                        }
                    >
                        <option value="grid">Grid</option>
                        <option value="list">List</option>
                    </select>
                </label>

                <button onClick={() => setParams({})}>
                    Clear Filters
                </button>

            </div>

            {/* Loading skeletons */}

            {loading && (
                <div role="status">
                    <p>Loading Pokémon...</p>

                    <div className="pokemon-grid">
                        {Array.from({ length: 12 }, (_, index) => (
                            <div
                                className="skeleton"
                                key={index}
                                aria-hidden="true"
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* Error message */}

            {error && (
                <div>
                    <p role="alert">{error}</p>

                    <button onClick={() => setAttempt(a => a + 1)}>
                        Try Again
                    </button>
                </div>
            )}

            {!loading && !error && (
                <>

                    <p aria-live="polite">
                        Showing {pokemon.length} of {total} Pokémon
                    </p>

                    {pokemon.length === 0 && (
                        <p>No Pokémon match your search.</p>
                    )}

                    <div className={
                        view === "list"
                            ? "pokemon-list"
                            : "pokemon-grid"
                    }>

                        {pokemon.map(item => (
                            <PokemonCard
                                key={item.id}
                                pokemon={item}
                            />
                        ))}

                    </div>

                    {/* Pagination */}

                    {totalPages > 1 && (
                        <div className="pagination">

                            <button
                                disabled={currentPage === 1}
                                onClick={() =>
                                    updateFilter("page", currentPage - 1)
                                }
                            >
                                Previous
                            </button>

                            <span>
                                Page {currentPage} of {totalPages}
                            </span>

                            <button
                                disabled={currentPage === totalPages}
                                onClick={() =>
                                    updateFilter("page", currentPage + 1)
                                }
                            >
                                Next
                            </button>

                        </div>
                    )}

                </>
            )}

        </section>
    );
}