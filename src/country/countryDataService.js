
const BASE_URL = "https://countries.dev";

export async function getCountryByCode(code) {
    if (!code) {
        throw new Error("Country code is required");
    }

    const response = await fetch(
        `${BASE_URL}/alpha/${encodeURIComponent(code)}?full=true`
    );

    if (!response.ok) {
        throw new Error(`Country request failed: ${response.status}`);
    }

    return response.json();
}

export async function getAllCountries() {
    const response = await fetch(`${BASE_URL}/countries?full=true`);

    if (!response.ok) {
        throw new Error(`Country list request failed: ${response.status}`);
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
        throw new Error("Unexpected country list response");
    }

    return data;
}
