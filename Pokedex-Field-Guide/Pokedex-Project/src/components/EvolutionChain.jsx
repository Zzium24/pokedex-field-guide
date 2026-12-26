import { Link } from "react-router";

function formatRequirement(details) {

    if (!details.length) {
        return "Requirement not available";
    }

    const requirements = details.map(detail => {

        const parts = [];

        Object.entries(detail).forEach(([key, value]) => {

            if (
                value === null ||
                value === undefined ||
                value === "" ||
                value === false ||
                key === "is_default"
            ) return;

            const label = key.replaceAll("_", " ");

            if (typeof value === "object") {
                parts.push(`${label}: ${value.name || JSON.stringify(value)}`);
            } else {
                parts.push(`${label}: ${value}`);
            }
        });

        return parts.join(", ");
    });

    return [...new Set(requirements)].join(" OR ");
}

export default function EvolutionChain({ chain, currentId }) {

    const id = Number(
        chain.species.url.split("/").filter(Boolean).pop()
    );

    return (
        <div className="evolution-node">

            {chain.evolution_details.length > 0 && (
                <p className="evolution-requirement">
                    {formatRequirement(chain.evolution_details)}
                </p>
            )}

            <div className={
                id === currentId
                    ? "evolution-card current-pokemon"
                    : "evolution-card"
            }>

                <Link to={`/pokemon/${id}`}>
                    {chain.species.name}
                </Link>

                {id === currentId && (
                    <p>Current Pokémon</p>
                )}

            </div>

            {chain.evolves_to.map(child => (
                <EvolutionChain
                    key={child.species.name}
                    chain={child}
                    currentId={currentId}
                />
            ))}

        </div>
    );
}