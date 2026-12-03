
const initialState = {
    gameMode: null,
    currentCountry: null,
    clues: [],
    revealedClues: 0,
    guesses: [],
    attemptsRemaining: 5,
    status: "idle",
    score: 0,
    error: null
};


export function createClues(country) {
    return [
        {
            type: "region",
            text: `This country is in ${country.region}.`
        },
        {
            type: "callingCode",
            text: `Its calling code is +${country.callingCodes[0]}.`
        },
        {
            type: "population",
            text: `Its population is approximately ${
                Math.round(country.population / 1000000)
            } million.`
        },
        {
            type: "borders",
            text: `It shares land borders with ${
                country.borders.length
                    ? country.borders.join(", ")
                    : "no countries"
            }.`
        },
        {
            type: "capital",
            text: `Its capital is ${country.capital}.`
        }
    ];
}
