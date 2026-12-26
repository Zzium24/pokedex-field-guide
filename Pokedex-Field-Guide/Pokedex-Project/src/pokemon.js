const API = "https://pokeapi.co/api/v2";

// Store previously loaded data
let catalogueCache = null;
const pokemonCache = new Map();
const typeCache = new Map();

// Fetch API data
export async function fetchJSON(url, signal) {

    const timeout = AbortSignal.timeout(12000);

    const response = await fetch(url, {
        signal: signal
            ? AbortSignal.any([signal, timeout])
            : timeout
    });

    if (!response.ok) {
    const error = new Error("Failed to load Pokémon data.");
    error.status = response.status;
    throw error;
}

    return await response.json();
}

// Get Pokémon catalogue
export async function getPokemonList(signal) {

    if (catalogueCache) return catalogueCache;

    const data = await fetchJSON(
        `${API}/pokemon?limit=1025`, signal
    );

    catalogueCache = data.results.map(pokemon => ({
        id: Number(pokemon.url.split("/").filter(Boolean).pop()),
        name: pokemon.name
    })).filter(pokemon =>
        pokemon.id >= 1 && pokemon.id <= 1025
    );

    return catalogueCache;
}

// Get individual Pokémon
export async function getPokemon(id, signal) {

    if (pokemonCache.has(id)) {
        return pokemonCache.get(id);
    }

    const data = await fetchJSON(
        `${API}/pokemon/${id}`, signal
    );

    pokemonCache.set(id, data);

    return data;
}

// Get Pokémon by type
export async function getPokemonByType(type, signal) {

    if (typeCache.has(type)) {
        return typeCache.get(type);
    }

    const data = await fetchJSON(
        `${API}/type/${type}`, signal
    );

    const names = data.pokemon.map(item =>
        item.pokemon.name
    );

    typeCache.set(type, names);

    return names;
}

// Get Pokémon species information

export async function getSpecies(id, signal) {
    return await fetchJSON(
        `${API}/pokemon-species/${id}`, signal
    );
}

// Get evolution chain

export async function getEvolution(url, signal) {
    return await fetchJSON(url, signal);
}

// Get type matchup information

const typeDetailsCache = new Map();

export async function getTypeDetails(type, signal) {

    if (typeDetailsCache.has(type)) {
        return typeDetailsCache.get(type);
    }

    const data = await fetchJSON(
        `${API}/type/${type}`, signal
    );

    typeDetailsCache.set(type, data);

    return data;
}