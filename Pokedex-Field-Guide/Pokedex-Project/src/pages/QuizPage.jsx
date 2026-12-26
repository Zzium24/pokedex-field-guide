import { useState, useEffect, useCallback } from "react";
import { getPokemonList, getPokemon } from "../pokemon.js";

const TOTAL_ROUNDS = 8;
const SCORE_KEY = "pokedex.quiz.best.v1";

// Randomly shuffle an array
function shuffle(array) {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
}

export default function QuizPage() {

    const [rounds, setRounds] = useState([]);
    const [roundIndex, setRoundIndex] = useState(0);
    const [selected, setSelected] = useState(null);

    const [score, setScore] = useState(0);
    const [streak, setStreak] = useState(0);
    const [bestStreak, setBestStreak] = useState(0);

    const [bestScore, setBestScore] = useState(() => {
        try {
            return Number(localStorage.getItem(SCORE_KEY)) || 0;
        } catch {
            return 0;
        }
    });

    const [finished, setFinished] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [game, setGame] = useState(0);

    // Generate the quiz
    useEffect(() => {
        const controller = new AbortController();

        async function loadQuiz() {
            setLoading(true);
            setError("");

            try {
                const list = await getPokemonList(controller.signal);

                const pool = list.filter(pokemon =>
                    pokemon.id >= 1 && pokemon.id <= 25
                );

                const chosen = shuffle(pool).slice(0, TOTAL_ROUNDS);

                if (chosen.length < TOTAL_ROUNDS) {
                    throw new Error("Not enough Pokémon.");
                }

                const questions = await Promise.all(
                    chosen.map(async correct => {

                        const pokemon = await getPokemon(
                            correct.id,
                            controller.signal
                        );

                        const wrongAnswers = shuffle(
                            pool.filter(p => p.id !== correct.id)
                        ).slice(0, 3);

                        return {
                            correct: correct,
                            choices: shuffle([correct, ...wrongAnswers]),
                            image:
                                pokemon.sprites.other["official-artwork"]
                                    .front_default ||
                                pokemon.sprites.front_default
                        };
                    })
                );

                if (!controller.signal.aborted) {
                    setRounds(questions);
                }

            } catch {
                if (!controller.signal.aborted) {
                    setError("Unable to load quiz. Please try again.");
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        loadQuiz();

        return () => controller.abort();

    }, [game]);

    // Save the best score
    useEffect(() => {
        try {
            localStorage.setItem(SCORE_KEY, bestScore);
        } catch {
            // The quiz can still work without storage.
        }
    }, [bestScore]);

    const round = rounds[roundIndex];

    // Check the selected answer
    const handleAnswer = useCallback((id) => {

        if (selected !== null || !round || finished || loading) {
            return;
        }

        setSelected(id);

        if (id === round.correct.id) {
            setScore(score + 1);

            const newStreak = streak + 1;

            setStreak(newStreak);
            setBestStreak(Math.max(bestStreak, newStreak));

        } else {
            setStreak(0);
        }

    }, [selected, round, finished, loading, score, streak, bestStreak]);

    // Continue to the next round
    const nextRound = useCallback(() => {

        if (selected === null || finished) return;

        if (roundIndex === TOTAL_ROUNDS - 1) {
            setFinished(true);
            setBestScore(previous => Math.max(previous, score));
        } else {
            setRoundIndex(roundIndex + 1);
            setSelected(null);
        }

    }, [selected, finished, roundIndex, score]);

    // Keyboard controls
    useEffect(() => {
        function handleKey(event) {

            if (!round || finished || loading || event.repeat) return;

            if (["1", "2", "3", "4"].includes(event.key)) {
                const index = Number(event.key) - 1;

                handleAnswer(round.choices[index].id);
            }

            if (
                event.key === "Enter" &&
                selected !== null &&
                !event.target.closest("a, button")
            ) {
                event.preventDefault();
                nextRound();
            }
        }

        window.addEventListener("keydown", handleKey);

        return () =>
            window.removeEventListener("keydown", handleKey);

    }, [round, selected, finished, loading, handleAnswer, nextRound]);

    // Restart the quiz
    function playAgain() {
        setRounds([]);
        setRoundIndex(0);
        setSelected(null);
        setScore(0);
        setStreak(0);
        setBestStreak(0);
        setFinished(false);
        setLoading(true);
        setGame(previous => previous + 1);
    }

    return (
        <div className="quiz-page">

            <h1>Who's That Pokémon?</h1>

            {loading && <p role="status">Loading quiz...</p>}

            {error && !loading && (
                <div role="alert">
                    <p>{error}</p>
                    <button onClick={playAgain}>Try again</button>
                </div>
            )}

            {!loading && !error && !finished && round && (
                <div className="quiz-card">

                    <div className="quiz-info">
                        <p>Round: {roundIndex + 1}/{TOTAL_ROUNDS}</p>
                        <p>Score: {score}</p>
                        <p>Streak: {streak}</p>
                        <p>Best streak: {bestStreak}</p>
                    </div>

                    <div className="quiz-image">
                        <img
                            src={round.image}
                            className={
                                selected === null ? "silhouette" : ""
                            }
                            alt={
                                selected === null
                                    ? "Mystery Pokémon silhouette"
                                    : round.correct.name
                            }
                        />
                    </div>

                    <h2>Guess the Pokémon!</h2>

                    <div className="quiz-choices">

                        {round.choices.map((pokemon, index) => (
                            <button
                                key={pokemon.id}
                                disabled={selected !== null}
                                onClick={() => handleAnswer(pokemon.id)}
                                className={
                                    selected === null
                                        ? ""
                                        : pokemon.id === round.correct.id
                                            ? "correct-answer"
                                            : pokemon.id === selected
                                                ? "wrong-answer"
                                                : ""
                                }
                            >
                                {index + 1}. {pokemon.name}

                                {selected !== null &&
                                    pokemon.id === round.correct.id &&
                                    " ✓"}

                                {selected === pokemon.id &&
                                    pokemon.id !== round.correct.id &&
                                    " ✗"}
                            </button>
                        ))}

                    </div>

                    {selected !== null && (
                        <div className="quiz-feedback">

                            <p role="status">
                                {selected === round.correct.id
                                    ? "Correct!"
                                    : `Wrong! It's ${round.correct.name}.`}
                            </p>

                            <button
                                className="team-button"
                                onClick={nextRound}
                            >
                                {roundIndex === TOTAL_ROUNDS - 1
                                    ? "View Results"
                                    : "Next Round"}
                            </button>

                        </div>
                    )}

                    <p className="keyboard-hint">
                        Press 1–4 to answer and Enter to continue.
                    </p>

                </div>
            )}

            {finished && (
                <div className="quiz-card">

                    <h2>Quiz Completed!</h2>

                    <div className="analysis-grid">

                        <div>
                            <h3>Final Score</h3>
                            <p>{score}/{TOTAL_ROUNDS}</p>
                        </div>

                        <div>
                            <h3>Accuracy</h3>
                            <p>
                                {Math.round(score / TOTAL_ROUNDS * 100)}%
                            </p>
                        </div>

                        <div>
                            <h3>Best Streak</h3>
                            <p>{bestStreak}</p>
                        </div>

                        <div>
                            <h3>Best Score</h3>
                            <p>{bestScore}/{TOTAL_ROUNDS}</p>
                        </div>

                    </div>

                    <button
                        className="team-button"
                        onClick={playAgain}
                    >
                        Play Again
                    </button>

                </div>
            )}

        </div>
    );
}