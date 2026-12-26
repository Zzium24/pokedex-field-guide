import { useState, useEffect, useRef } from "react";
import { getPokemonList, getPokemon } from "../pokemon.js";
import { useTeam } from "../TeamContext.jsx";

export default function TeamPicker() {
    const { team, addPokemon } = useTeam();

    const [pokemonList, setPokemonList] = useState([]);
    const [selectedId, setSelectedId] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const request = useRef(null);

    useEffect(() => {
        const controller = new AbortController();

        getPokemonList(controller.signal)
            .then(setPokemonList)
            .catch(() => {
                if (!controller.signal.aborted) {
                    setError("Unable to load Pokémon.");
                }
            });

        return () => {
            controller.abort();
            request.current?.abort();
        };
    }, []);

    async function handleAdd() {
        if (!selectedId || team.length >= 6) return;

        const controller = new AbortController();
        request.current = controller;

        setLoading(true);
        setError("");

        try {
            const pokemon = await getPokemon(
                Number(selectedId),
                controller.signal
            );

            if (!controller.signal.aborted) {
                addPokemon(pokemon);
                setSelectedId("");
            }
        } catch {
            if (!controller.signal.aborted) {
                setError("Unable to add Pokémon. Try again.");
            }
        } finally {
            if (!controller.signal.aborted) {
                setLoading(false);
            }
        }
    }

    return (
        <section id="team-picker" className="team-panel">

            <h2>Add Pokémon</h2>

            <label htmlFor="pokemon-picker">
                Choose a Pokémon
            </label>

            <select
                id="pokemon-picker"
                value={selectedId}
                onChange={e => setSelectedId(e.target.value)}
                disabled={loading || team.length >= 6}
            >
                <option value="">Choose a Pokémon</option>

                {pokemonList.map(pokemon => (
                    <option
                        key={pokemon.id}
                        value={pokemon.id}
                        disabled={team.some(p => p.id === pokemon.id)}
                    >
                        {pokemon.name}
                    </option>
                ))}
            </select>

            <button
                className="team-button"
                onClick={handleAdd}
                disabled={
                    !selectedId || loading || team.length >= 6
                }
            >
                {loading ? "Loading..." : "Add to team"}
            </button>

            {team.length === 6 && <p>Your team is full.</p>}

            {error && <p role="alert">{error}</p>}

        </section>
    );
}