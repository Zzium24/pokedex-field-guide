import { useState, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router";
import "./App.css";

import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";

import FieldGuide from "./pages/FieldGuide.jsx";
import PokemonPage from "./pages/PokemonPage.jsx";
import TeamPage from "./pages/TeamPage.jsx";
import ComparePage from "./pages/ComparePage.jsx";
import QuizPage from "./pages/QuizPage.jsx";
import NotFound from "./pages/NotFound.jsx";

export default function App() {
    const location = useLocation();

useEffect(() => {

    const titles = {
        "/": "Field Guide",
        "/team": "Team Builder",
        "/compare": "Compare Pokémon",
        "/quiz": "Who's That Pokémon?"
    };

    let title = titles[location.pathname];

    if (location.pathname.startsWith("/pokemon/")) {
        title = "Pokémon Details";
    }

    document.title = `${title || "Page Not Found"} | Pokédex Field Guide`;

}, [location.pathname]);
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem("pokedex-theme");

    if (savedTheme === "light" || savedTheme === "dark") {
        return savedTheme;
    }

    return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
});

function toggleTheme() {
    setTheme(previous => previous === "dark" ? "light" : "dark");
}

useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("pokedex-theme", theme);
}, [theme]);

    return (
<div className="app">

    <a
        className="skip-link"
        href="#main-content"
        onClick={event => {
            event.preventDefault();
            document.getElementById("main-content").focus();
        }}
    >
        Skip to main content
    </a>

    <Header theme={theme} toggleTheme={toggleTheme} />

    <main id="main-content" tabIndex={-1}>
                <Routes>
                    <Route path="/" element={<FieldGuide />} />
                    <Route path="/pokemon/:id" element={<PokemonPage />} />
                    <Route path="/team" element={<TeamPage />} />
                    <Route path="/compare" element={<ComparePage />} />
                    <Route path="/quiz" element={<QuizPage />} />
                    <Route path="*" element={<NotFound />} />
                </Routes>
            </main>

            <Footer />

        </div>
    );
}