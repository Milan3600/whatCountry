
const BASE_URL = "https://borderly.dev/country";

export function getCountrySilhouette(code) {
    if (!code) {
        throw new Error("Country code is required");
    }

    return `${BASE_URL}/${code.toLowerCase()}.svg`;
}
