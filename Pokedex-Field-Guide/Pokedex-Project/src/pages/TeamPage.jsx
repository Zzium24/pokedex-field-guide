import { Link } from "react-router";
import { useTeam } from "../TeamContext.jsx";
import TeamPicker from "../components/TeamPicker.jsx";
import TeamAnalysis from "../components/TeamAnalysis.jsx";

export default function TeamPage() {
    const { team, removePokemon, clearTeam } = useTeam();

    function handleClear() {
        if (window.confirm("Are you sure you want to clear your team?")) {
            clearTeam();
        }
    }

    return (
        <div className="team-page">

            <h1>Team Builder</h1>

            <p>{team.length} of 6 Pokémon selected</p>

            <div className="team-grid">

                {Array.from({ length: 6 }, (_, index) => {
                    const pokemon = team[index];

                    return (
                        <div className="team-slot" key={index}>

                            {pokemon ? (
                                <>
                                    <img
                                        src={
                                            pokemon.sprites.other["official-artwork"]
                                                .front_default ||
                                            pokemon.sprites.front_default
                                        }
                                        alt={pokemon.name}
                                    />

                                    <h2>{pokemon.name}</h2>

                                    <Link to={`/pokemon/${pokemon.id}`}>
                                        View details
                                    </Link>

                                    <button
                                        onClick={() => removePokemon(pokemon.id)}
                                    >
                                        Remove
                                    </button>
                                </>
                            ) : (
                                <>
                                    <h2>Empty Slot</h2>

                                    <button
                                        className="team-button"
                                        onClick={() =>
                                            document.getElementById("pokemon-picker").focus()
                                        }
                                    >
                                        + Add Pokémon
                                    </button>
                                </>
                            )}

                        </div>
                    );
                })}

            </div>

            <button
                onClick={handleClear}
                disabled={team.length === 0}
            >
                Clear Team
            </button>
        <TeamPicker />
        <TeamAnalysis />
        </div>
    );
}