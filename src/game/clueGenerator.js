function shuffle(items) {
    const result = [...items];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
}

function formatNumber(value) {
    return new Intl.NumberFormat("en-US").format(value);
}

function createClue(id, difficulty, text, type) {
    return {
        id,
        difficulty,
        text,
        type
    };
}

export function generateClues(country, countries) {
    const difficult = [];
    const medium = [];
    const easy = [];

    // DIFFICULT CLUES

    if (
        Array.isArray(country.latlng) &&
        country.latlng.length === 2 &&
        country.latlng.every(Number.isFinite)
    ) {
        difficult.push(
            createClue(
                "coordinates",
                "difficult",
                `Its approximate coordinates are ${country.latlng[0]}°, ${country.latlng[1]}°.`,
                "coordinates"
            )
        );
    }

    if (Number.isFinite(country.area)) {
        difficult.push(
            createClue(
                "area",
                "difficult",
                `Its area is approximately ${formatNumber(country.area)} km².`,
                "area"
            )
        );
    }

    if (
        Array.isArray(country.callingCodes) &&
        country.callingCodes.length > 0
    ) {
        difficult.push(
            createClue(
                "callingCode",
                "difficult",
                `Its international calling code is +${country.callingCodes[0]}.`,
                "callingCode"
            )
        );
    }

    // MEDIUM CLUES

    if (Number.isFinite(country.population)) {
        medium.push(
            createClue(
                "population",
                "medium",
                `Its population is approximately ${formatNumber(country.population)}.`,
                "population"
            )
        );
    }

    if (country.region) {
        medium.push(
            createClue(
                "region",
                "medium",
                `It is located in the ${country.region} region.`,
                "region"
            )
        );
    }

    if (country.subregion) {
        medium.push(
            createClue(
                "subregion",
                "medium",
                `It belongs to the ${country.subregion} subregion.`,
                "subregion"
            )
        );
    }

    if (Array.isArray(country.borders)) {
        medium.push(
            createClue(
                "borderCount",
                "medium",
                `It has ${country.borders.length} neighbouring countries.`,
                "borderCount"
            )
        );
    }

    // EASY CLUES

    if (country.capital) {
        easy.push(
            createClue(
                "capital",
                "easy",
                `Its capital city is ${country.capital}.`,
                "capital"
            )
        );
    }

    const neighbouringCountries = (country.borders ?? [])
        .map((code) =>
            countries.find((item) => item.code === code)?.name
        )
        .filter(Boolean);

    if (neighbouringCountries.length > 0) {
        easy.push(
            createClue(
                "neighbours",
                "easy",
                `It shares land borders with ${neighbouringCountries.join(", ")}.`,
                "neighbours"
            )
        );
    }

    // Select clues in difficulty order.
    // Randomize the clues within each difficulty group.

    const selected = [
        ...shuffle(difficult).slice(0, 2),
        ...shuffle(medium).slice(0, 2),
        ...shuffle(easy).slice(0, 1)
    ];

    return selected;
}