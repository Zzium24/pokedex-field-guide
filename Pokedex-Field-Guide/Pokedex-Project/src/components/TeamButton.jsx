import { useTeam } from "../TeamContext.jsx";

export default function TeamButton({ pokemon }) {
    const { team, addPokemon, removePokemon } = useTeam();

    const isSelected = team.some(item => item.id === pokemon.id);
    const isFull = team.length >= 6;

    return (
        <button
            className="team-button"
            disabled={isFull && !isSelected}
            onClick={() =>
                isSelected
                    ? removePokemon(pokemon.id)
                    : addPokemon(pokemon)
            }
        >
            {isSelected
                ? "Remove from team"
                : isFull
                    ? "Team full (6/6)"
                    : "Add to team"}
        </button>
    );
}