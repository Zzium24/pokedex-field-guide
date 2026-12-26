import { createContext, useContext, useState, useEffect } from "react";

const TeamContext = createContext();

const TEAM_KEY = "pokedex.team.v1";

export function TeamProvider({ children }) {
    const [team, setTeam] = useState(() => {
        try {
            const saved = JSON.parse(localStorage.getItem(TEAM_KEY));

            return Array.isArray(saved) ? saved : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        localStorage.setItem(TEAM_KEY, JSON.stringify(team));
    }, [team]);

    function addPokemon(pokemon) {
        setTeam(current => {
            if (current.length >= 6) {
                return current;
            }

            if (current.some(item => item.id === pokemon.id)) {
                return current;
            }

            return [...current, pokemon];
        });
    }

    function removePokemon(id) {
        setTeam(current => current.filter(pokemon => pokemon.id !== id));
    }

    function clearTeam() {
        setTeam([]);
    }

    return (
        <TeamContext.Provider value={{
            team,
            addPokemon,
            removePokemon,
            clearTeam
        }}>
            {children}
        </TeamContext.Provider>
    );
}

export function useTeam() {
    return useContext(TeamContext);
}