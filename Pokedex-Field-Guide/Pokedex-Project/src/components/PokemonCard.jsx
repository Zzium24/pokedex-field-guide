import { Link } from "react-router";
import TeamButton from "./TeamButton.jsx";

export default function PokemonCard({ pokemon }) {

    const artwork =
        pokemon.sprites.other["official-artwork"].front_default
        || pokemon.sprites.front_default;

    const totalStats = pokemon.stats.reduce(
        (total, stat) => total + stat.base_stat, 0
    );

    return (
        <article className="pokemon-card">

            <p className="pokemon-number">
                #{String(pokemon.id).padStart(4, "0")}
            </p>

            {artwork && (
                <img src={artwork} alt={pokemon.name} />
            )}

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

            <p>Base Stat Total: {totalStats}</p>

            <Link
                className="detail-button"
                to={`/pokemon/${pokemon.id}`}
            >
                View Details
            </Link>
            
        <TeamButton pokemon={pokemon} />
        </article>
    );
}