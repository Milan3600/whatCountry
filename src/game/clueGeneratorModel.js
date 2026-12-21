
const CURRENCY_NAMES = {
    USD: "dollar",
    CAD: "dollar",
    AUD: "dollar",
    NZD: "dollar",
    SGD: "dollar",
    JMD: "dollar",
    BBD: "dollar",
    BSD: "dollar",
    BZD: "dollar",
    EUR: "euro",
    GBP: "pound",
    EGP: "pound",
    SYP: "pound",
    LBP: "pound",
    SDG: "pound",
    JOD: "dinar",
    KWD: "dinar",
    BHD: "dinar",
    IQD: "dinar",
    LYD: "dinar",
    TND: "dinar",
    DZD: "dinar",
    RSD: "dinar",
    MKD: "denar",
    DKK: "krone",
    NOK: "krone",
    SEK: "krona",
    ISK: "krona",
    CZK: "koruna",
    PLN: "złoty",
    HUF: "forint",
    CHF: "franc",
    XAF: "CFA franc",
    XOF: "CFA franc",
    XPF: "CFP franc",
    JPY: "yen",
    CNY: "yuan",
    KRW: "won",
    INR: "rupee",
    PKR: "rupee",
    NPR: "rupee",
    LKR: "rupee",
    MUR: "rupee",
    IDR: "rupiah",
    RUB: "ruble",
    UAH: "hryvnia",
    TRY: "lira",
    ZAR: "rand",
    BRL: "real",
    PEN: "sol",
    MXN: "peso",
    ARS: "peso",
    CLP: "peso",
    COP: "peso",
    PHP: "peso",
    BDT: "taka",
    THB: "baht",
    VND: "dong",
    MYR: "ringgit",
    ILS: "shekel",
    GEL: "lari",
    AMD: "dram",
    KZT: "tenge",
    UZS: "som",
    KGS: "som",
    MNT: "tugrik",
    SAR: "riyal",
    QAR: "riyal",
    OMR: "rial",
    IRR: "rial",
    YER: "rial",
    AED: "dirham",
    MAD: "dirham",
    AFN: "afghani",
    ALL: "lek",
    BGN: "lev",
    RON: "leu",
    MDL: "leu",
    ETB: "birr",
    NGN: "naira",
    GHS: "cedi",
    KES: "shilling",
    UGX: "shilling",
    TZS: "shilling",
    SOS: "shilling",
    TMT: "manat",
    AZN: "manat",
    BYN: "ruble",
    UYU: "peso",
    PYG: "guaraní",
    BOB: "boliviano",
    CRC: "colón",
    GTQ: "quetzal",
    HNL: "lempira",
    NIO: "córdoba",
    DOP: "peso",
    CUP: "peso",
    XCD: "Eastern Caribbean dollar"
};

// Creates a repeatable random-number generator from a seed.
export function createSeededRandom(seed) {
    const seedText = String(seed);

    // Convert the seed string into a 32-bit number.
    let hash = 2166136261;

    for (let i = 0; i < seedText.length; i++) {
        hash ^= seedText.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }

    // Mulberry32 pseudorandom number generator.
    return function random() {
        hash += 0x6D2B79F5;

        let value = hash;

        value = Math.imul(
            value ^ (value >>> 15),
            value | 1
        );

        value ^= value + Math.imul(
            value ^ (value >>> 7),
            value | 61
        );

        return (
            ((value ^ (value >>> 14)) >>> 0) /
            4294967296
        );
    };
}

function shuffle(items, random) {
    const result = [...items];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));

        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
}

function formatNumber(value) {
    return new Intl.NumberFormat("en-US").format(value);
}

function createClue(id, difficulty, text, type, extra = {}) {
    return {
        id,
        difficulty,
        text,
        type,
        ...extra
    };
}

export function generateClues(
    country,
    countries,
    random = Math.random
) {
    const difficult = [];
    const medium = [];
    const easy = [];

    // Find neighbouring countries using their alpha-3 border codes.
    // Keep their alpha-2 codes for loading their silhouettes.
    const neighbouringCountries = (country.borders ?? [])
        .map((borderCode) =>
            countries.find((item) => item.code3 === borderCode)
        )
        .filter((item) => item?.code && item?.name)
        .map((item) => ({
            name: item.name,
            code: item.code
        }));

    // DIFFICULT CLUES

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

    const callingCode = country.callingCodes?.[0];

    if (callingCode && String(callingCode).replace(/\D/g, "") !== "1") {
        difficult.push(
            createClue(
                "callingCode",
                "difficult",
                `Its international calling code is +${callingCode}.`,
                "callingCode"
            )
        );
    }

    const currency = country.currencies?.find(
        (item) => item?.code && CURRENCY_NAMES[item.code]
    );

    if (currency) {
        const currencyName = CURRENCY_NAMES[currency.code];

        difficult.push(
            createClue(
                "currency",
                "difficult",
                `Its currency is the ${currencyName}.`,
                "currency"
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
        const borderText = country.borders.length === 0
            ? "It has no land borders with other countries."
            : `It has ${neighbouringCountries.length} neighbouring ${
                neighbouringCountries.length === 1?"country":"countries"
            }.`;

        medium.push(
            createClue(
                "borderCount",
                "medium",
                borderText,
                "borderCount",
                { neighbouringCountries }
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

    // SELECT THE FIRST FOUR CLUES

    const selectedDifficult = shuffle(difficult, random).slice(0, 2);
    const selectedMedium = shuffle(medium, random).slice(0, 1);
    const selectedEasy = shuffle(easy, random).slice(0, 1);

    const selected = [
        ...selectedDifficult,
        ...selectedMedium,
        ...selectedEasy
    ];

    const remaining = shuffle(
        [
            ...difficult.filter((clue) => !selected.includes(clue)),
            ...medium.filter((clue) => !selected.includes(clue)),
            ...easy.filter((clue) => !selected.includes(clue))
        ],
        random
    );

    for (const candidate of remaining) {
        if (selected.length >= 4) {
            break;
        }

        selected.push(candidate);
    }

    const ordinaryClues = shuffle(selected, random);

    // FLAG CLUE: 25% CHANCE OF REPLACING ONE ORDINARY CLUE

    if (
        country.flagImage &&
        ordinaryClues.length > 0 &&
        random() < 0.25
    ) {
        const replacementIndex = Math.floor(
            random() * ordinaryClues.length
        );

        ordinaryClues[replacementIndex] = createClue(
            "flag",
            "special",
            "Identify the country from its flag.",
            "flag",
            { flagImage: country.flagImage }
        );
    }

    // SILHOUETTE IS ALWAYS THE FIFTH AND FINAL CLUE

    const silhouetteClue = createClue(
        "silhouette",
        "special",
        "Identify the country from its outline.",
        "silhouette",
        { countryCode: country.code }
    );

    return [...ordinaryClues, silhouetteClue];
}
