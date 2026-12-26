import { NavLink } from "react-router";
import sunLogo from "../assets/sun.png";
import moonLogo from "../assets/moon.png";
import { useTeam } from "../TeamContext.jsx";
import pokeTitle from "../assets/poketitle.png";

export default function Header({ theme, toggleTheme }) {
    const { team } = useTeam();
    return (
        <header>

            <img src={pokeTitle} alt="Pokémon Field Guide" className="pokemon-title"/>

            <button
                className="theme-button"
                onClick={toggleTheme}
                aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
                <img
                    src={theme === "dark" ? sunLogo : moonLogo}
                    alt=""
                />
            </button>

            <nav>
                <NavLink to="/" end>Field Guide</NavLink>
                <NavLink to="/team">Team Builder ({team.length}/6)</NavLink>
                <NavLink to="/compare">Compare</NavLink>
                <NavLink to="/quiz">Quiz</NavLink>
            </nav>

        </header>
    );
}