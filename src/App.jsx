import { useEffect, useMemo, useRef, useState } from "react";
import mannequinFemale from "./assets/mannequinFemale.png";
import mannequinMale from "./assets/mannequinMale.png";
import { runRemoteTryOn } from "./tryOnClient";

const LS = {
    USERS: "styleai_users",
    CURRENT: "styleai_current_user",
    PROFILE: (e) => `styleai_profile_${e}`,
    WARDROBE: (e) => `styleai_wardrobe_${e}`,
    THEME: "styleai_theme",
    LANG: "styleai_language",
};

const defaultProfile = {
    gender: "female",
    height: 170,
    weight: 65,
    bust: 88,
    waist: 72,
    hips: 96,
    shoulders: 42,
    legLength: 92,
    armLength: 58,
    bodyType: "hourglass",
    preferredStyle: "minimal",
    comfortPriority: 7,
    colorPreference: "neutral",
};

const defaultWeather = {
    city: "Kyiv",
    temp: 12,
    condition: "Cloudy",
    humidity: 60,
    wind: 10,
    uvIndex: 1,
    feelsLike: 10,
    precipitationProbability: 25,
    precipitation: 0,
    source: "demo",
    updatedAt: "",
};

const I18N = {
    uk: {
        appSubtitle: "підбір одягу за погодою",
        loginSubtitle: "AI веб-застосунок віртуального гардероба",
        login: "Вхід",
        register: "Реєстрація",
        enter: "Увійти",
        createAccount: "Створити акаунт",
        fillEmailPassword: "Заповніть email і пароль",
        wrongEmailPassword: "Неправильний email або пароль",
        mine: "Мій гардероб",
        catalog: "Каталог",
        profile: "Профіль",
        out: "Вийти",
        light: "Світла",
        dark: "Темна",
        languageButton: "EN",
        fittingRoom: "Примірочна",
        items: "речей",
        generateOutfit: "⚡ Згенерувати образ",
        generateOutfitByWeather: "Підібрати образ за прогнозом погоди",
        generating: "Генерація...",
        runAi: "Запустити AI-примірку",
        clear: "Очистити",
        backendUrl: "URL віддаленого AI backend",
        backendPlaceholder: "https://your-backend-url",
        bodySetup: "Параметри тіла",
        tryOnBase: "Основа для примірки",
        uploadFullBody: "Завантажити фото у повний зріст",
        realMannequin: "Реалістичний манекен",
        genderType: "Стать / тип манекена",
        female: "жін.",
        male: "чол.",
        requiredMeasurements: "Обов'язкові параметри",
        optionalMeasurements: "Додаткові параметри",
        height: "Зріст",
        weight: "Вага",
        bust: "Груди",
        waist: "Талія",
        hips: "Стегна",
        shoulders: "Ширина плечей",
        legLength: "Довжина ніг",
        armLength: "Довжина рук",
        bodyType: "Тип фігури",
        selectType: "Оберіть тип",
        aiPipeline: "AI-процес",
        pipeline1: "Верх/низ/загальний образ: CatVTON",
        pipeline2: "Взуття/аксесуари: попередній перегляд або overlay",
        pipeline3: "Кілька речей: послідовна генерація + локальна оцінка",
        uploadWardrobe: "+ Завантажити фото одягу",
        color: "колір",
        emptyWardrobe: "Завантажте свої речі. Після завантаження оберіть категорію та колір вручну.",
        accessoriesPreview: "Перегляд аксесуарів",
        empty: "порожньо",
        weather: "Погода",
        realWeather: "Реальна погода за локацією",
        loadingWeather: "Завантаження погоди...",
        humidity: "Вологість",
        wind: "Вітер",
        uvIndex: "UV-індекс",
        feelsLike: "Відчувається як",
        occasion: "Подія",
        whyThisOutfit: "Чому цей образ",
        emptyLogic: "Згенеруйте або оберіть образ, щоб побачити логіку.",
        points: "балів",
        selectedManually: "обрано вручну",
        outfitSlots: "Слоти образу",
        photoUploaded: "Фото завантажено.",
        clothesUploaded: "Одяг завантажено. Перевірте категорію та колір.",
        outfitGenerated: "Образ згенеровано з урахуванням погоди, фігури та стилю.",
        geoNotSupported: "Геолокація не підтримується цим браузером.",
        weatherLoaded: "Реальну погоду завантажено.",
        weatherFailed: "Не вдалося завантажити погоду.",
        locationDenied: "Доступ до локації заборонено. Залишається демо-погода Києва.",
        selectClothing: "Оберіть хоча б одну річ.",
        pasteBackend: "Спочатку вставте URL віддаленого GPU backend.",
        uploadOrMannequin: "Завантажте фото у повний зріст або використайте манекен.",
        aiFailed: "AI-примірка не вдалася.",
        head: "Голова",
        face: "Обличчя",
        hand: "Рука / сумка",
        bag: "Сумка",
        footwear: "Взуття",
        upper: "Верх",
        lower: "Низ",
        outerwear: "Верхній одяг",
        casual: "повсякденний",
        work: "робота",
        formal: "офіційний",
        sport: "спорт",
        date: "побачення",
        travel: "подорож",
        outdoor: "вулиця",
        preferredStyle: "Бажаний стиль",
        comfortPriority: "Комфорт / практичність",
        colorPreference: "Кольорова база",
        neutral: "нейтральна",
        bright: "яскрава",
        darkPalette: "темна",
        softPalette: "світла",
        precipProbability: "Ймовірність опадів",
        algorithmLevel: "Алгоритм: багатокритеріальний рейтинг",
    },
    en: {
        appSubtitle: "weather outfit app",
        loginSubtitle: "AI virtual wardrobe web prototype",
        login: "Login",
        register: "Register",
        enter: "Enter",
        createAccount: "Create account",
        fillEmailPassword: "Fill email and password",
        wrongEmailPassword: "Wrong email or password",
        mine: "Mine",
        catalog: "Catalog",
        profile: "Profile",
        out: "Out",
        light: "Light",
        dark: "Dark",
        languageButton: "UA",
        fittingRoom: "Fitting room",
        items: "item(s)",
        generateOutfit: "⚡ Generate outfit",
        generateOutfitByWeather: "Generate outfit from weather forecast",
        generating: "Generating...",
        runAi: "Run remote AI try-on",
        clear: "Clear",
        backendUrl: "Remote AI backend URL",
        backendPlaceholder: "https://your-backend-url",
        bodySetup: "Body setup",
        tryOnBase: "Try-on base",
        uploadFullBody: "Upload full-body photo",
        realMannequin: "Real mannequin",
        genderType: "Gender / mannequin type",
        female: "female",
        male: "male",
        requiredMeasurements: "Required measurements",
        optionalMeasurements: "Optional measurements",
        height: "Height",
        weight: "Weight",
        bust: "Bust / Chest",
        waist: "Waist",
        hips: "Hips",
        shoulders: "Shoulder width",
        legLength: "Leg length",
        armLength: "Arm length",
        bodyType: "Body type",
        selectType: "Select type",
        aiPipeline: "AI pipeline",
        pipeline1: "Upper/lower/overall: CatVTON",
        pipeline2: "Footwear/accessories: preview/overlay fallback",
        pipeline3: "Multi-item outfit: sequential generation + local scoring",
        uploadWardrobe: "+ Upload wardrobe photos",
        color: "color",
        emptyWardrobe: "Upload your clothes. After upload, choose category and color manually.",
        accessoriesPreview: "Accessories preview",
        empty: "empty",
        weather: "Weather",
        realWeather: "Real weather by location",
        loadingWeather: "Loading weather...",
        humidity: "Humidity",
        wind: "Wind",
        uvIndex: "UV index",
        feelsLike: "Feels like",
        occasion: "Occasion",
        whyThisOutfit: "Why this outfit",
        emptyLogic: "Generate or select an outfit to see the logic.",
        points: "points",
        selectedManually: "selected manually",
        outfitSlots: "Outfit slots",
        photoUploaded: "Photo uploaded.",
        clothesUploaded: "Clothing uploaded. Check category/color.",
        outfitGenerated: "Outfit generated with weather/body/style scoring.",
        geoNotSupported: "Geolocation is not supported in this browser.",
        weatherLoaded: "Real weather loaded.",
        weatherFailed: "Weather loading failed.",
        locationDenied: "Location denied. Demo Kyiv weather remains.",
        selectClothing: "Select at least one clothing item.",
        pasteBackend: "Paste remote GPU backend URL first.",
        uploadOrMannequin: "Upload a full-body photo or use mannequin.",
        aiFailed: "AI try-on failed.",
        head: "Head",
        face: "Face",
        hand: "Hand / bag",
        bag: "Bag",
        footwear: "Shoes",
        upper: "Upper",
        lower: "Lower",
        outerwear: "Outerwear",
        casual: "casual",
        work: "work",
        formal: "formal",
        sport: "sport",
        date: "date",
        travel: "travel",
        outdoor: "outdoor",
        preferredStyle: "Preferred style",
        comfortPriority: "Comfort / practicality",
        colorPreference: "Color base",
        neutral: "neutral",
        bright: "bright",
        darkPalette: "dark",
        softPalette: "soft",
        precipProbability: "Precipitation chance",
        algorithmLevel: "Algorithm: multi-criteria ranking",
    },
};

function getT(lang) {
    return (key) => I18N[lang]?.[key] || I18N.uk[key] || key;
}

function getSlotLabel(slot, t) {
    return {
        head: t("head"),
        face: t("face"),
        hand: t("hand"),
        bag: t("bag"),
        footwear: t("footwear"),
        upper: t("upper"),
        lower: t("lower"),
        outerwear: t("outerwear"),
    }[slot] || slot;
}

const catalog = [
    {
        id: "shirt-white",
        name: "White Linen Shirt",
        brand: "Uniqlo",
        slot: "upper",
        category: "Upper clothing",
        garmentType: "shirt",
        color: "white",
        season: ["spring", "summer"],
        formality: 6,
        warmthLevel: 2,
        imageUrl: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=900&q=85&fit=crop",
        weather: ["mild", "warm", "sunny"],
        tempRange: [15, 30],
        style: ["casual", "work", "minimal"],
    },
    {
        id: "tee-white",
        name: "White Basic T-Shirt",
        brand: "Zara",
        slot: "upper",
        category: "Upper clothing",
        garmentType: "t-shirt",
        color: "white",
        season: ["spring", "summer"],
        formality: 2,
        warmthLevel: 1,
        imageUrl: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=900&q=85&fit=crop",
        weather: ["warm", "hot", "sunny"],
        tempRange: [18, 34],
        style: ["casual", "sport", "travel"],
    },
    {
        id: "shirt-blue",
        name: "Blue Oxford Shirt",
        brand: "Massimo Dutti",
        slot: "upper",
        category: "Upper clothing",
        garmentType: "shirt",
        color: "blue",
        season: ["spring", "autumn"],
        formality: 7,
        warmthLevel: 2,
        imageUrl: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=900&q=85&fit=crop",
        weather: ["mild", "cool"],
        tempRange: [12, 25],
        style: ["work", "formal", "classic"],
    },
    {
        id: "cardigan",
        name: "Beige Knit Cardigan",
        brand: "H&M",
        slot: "upper",
        category: "Upper clothing",
        garmentType: "cardigan",
        color: "beige",
        season: ["autumn", "winter", "spring"],
        formality: 4,
        warmthLevel: 5,
        imageUrl: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=900&q=85&fit=crop",
        weather: ["cloudy", "cool", "mild"],
        tempRange: [8, 22],
        style: ["casual", "cozy", "date"],
    },
    {
        id: "black-blazer",
        name: "Black Tailored Blazer",
        brand: "Mango",
        slot: "outerwear",
        category: "Outerwear",
        garmentType: "blazer",
        color: "black",
        season: ["spring", "autumn"],
        formality: 9,
        warmthLevel: 4,
        imageUrl: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=900&q=85&fit=crop",
        weather: ["cool", "cloudy", "mild"],
        tempRange: [8, 22],
        style: ["work", "formal", "classic"],
    },
    {
        id: "trench",
        name: "Camel Trench Coat",
        brand: "Mango",
        slot: "outerwear",
        category: "Outerwear",
        garmentType: "trench",
        color: "camel",
        season: ["spring", "autumn"],
        formality: 7,
        warmthLevel: 5,
        imageUrl: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=900&q=85&fit=crop",
        weather: ["rainy", "windy", "cool", "cloudy"],
        tempRange: [6, 18],
        style: ["work", "classic", "travel"],
    },
    {
        id: "puffer",
        name: "Black Puffer Jacket",
        brand: "The North Face",
        slot: "outerwear",
        category: "Outerwear",
        garmentType: "puffer",
        color: "black",
        season: ["winter"],
        formality: 2,
        warmthLevel: 9,
        imageUrl: "https://images.unsplash.com/photo-1548883354-94bcfe321cbb?w=900&q=85&fit=crop",
        weather: ["cold", "snowy", "windy"],
        tempRange: [-10, 8],
        style: ["casual", "outdoor", "sport"],
    },
    {
        id: "jeans",
        name: "Dark Indigo Jeans",
        brand: "Levi's",
        slot: "lower",
        category: "Lower clothing",
        garmentType: "jeans",
        color: "indigo",
        season: ["spring", "autumn", "winter"],
        formality: 3,
        warmthLevel: 4,
        imageUrl: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=900&q=85&fit=crop",
        weather: ["mild", "cool", "cold", "cloudy"],
        tempRange: [0, 25],
        style: ["casual", "travel"],
    },
    {
        id: "chinos",
        name: "Khaki Chinos",
        brand: "Dockers",
        slot: "lower",
        category: "Lower clothing",
        garmentType: "pants",
        color: "khaki",
        season: ["spring", "summer", "autumn"],
        formality: 5,
        warmthLevel: 3,
        imageUrl: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=900&q=85&fit=crop",
        weather: ["mild", "warm", "sunny"],
        tempRange: [12, 27],
        style: ["casual", "work", "travel"],
    },
    {
        id: "black-trousers",
        name: "Black Formal Trousers",
        brand: "COS",
        slot: "lower",
        category: "Lower clothing",
        garmentType: "trousers",
        color: "black",
        season: ["all"],
        formality: 8,
        warmthLevel: 3,
        imageUrl: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=900&q=85&fit=crop",
        weather: ["mild", "cool"],
        tempRange: [8, 26],
        style: ["work", "formal", "classic"],
    },
    {
        id: "white-sneakers",
        name: "White Leather Sneakers",
        brand: "Adidas",
        slot: "footwear",
        category: "Footwear",
        garmentType: "sneakers",
        color: "white",
        season: ["spring", "summer", "autumn"],
        formality: 2,
        warmthLevel: 1,
        imageUrl: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=900&q=85&fit=crop",
        weather: ["mild", "warm", "sunny"],
        tempRange: [8, 30],
        style: ["casual", "sport", "travel"],
    },
    {
        id: "black-boots",
        name: "Black Chelsea Boots",
        brand: "Dr. Martens",
        slot: "footwear",
        category: "Footwear",
        garmentType: "boots",
        color: "black",
        season: ["autumn", "winter"],
        formality: 5,
        warmthLevel: 4,
        imageUrl: "https://images.unsplash.com/photo-1638247025967-b4e38f787b76?w=900&q=85&fit=crop",
        weather: ["rainy", "cold", "windy"],
        tempRange: [-8, 16],
        style: ["casual", "work", "classic"],
    },
    {
        id: "brown-loafers",
        name: "Brown Leather Loafers",
        brand: "Massimo Dutti",
        slot: "footwear",
        category: "Footwear",
        garmentType: "loafers",
        color: "brown",
        season: ["spring", "summer", "autumn"],
        formality: 7,
        warmthLevel: 2,
        imageUrl: "https://images.unsplash.com/photo-1614252369475-531eba835eb1?w=900&q=85&fit=crop",
        weather: ["mild", "warm"],
        tempRange: [12, 28],
        style: ["work", "formal", "classic"],
    },
    {
        id: "sunglasses",
        name: "Black Aviator Sunglasses",
        brand: "Ray-Ban",
        slot: "face",
        category: "Face accessories",
        garmentType: "sunglasses",
        color: "black",
        season: ["spring", "summer"],
        formality: 4,
        warmthLevel: 0,
        imageUrl: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=900&q=85&fit=crop",
        weather: ["sunny", "hot"],
        tempRange: [15, 40],
        style: ["casual", "travel", "date"],
    },
    {
        id: "hat-beanie",
        name: "Black Beanie Hat",
        brand: "Carhartt",
        slot: "head",
        category: "Head accessories",
        garmentType: "hat",
        color: "black",
        season: ["winter", "autumn"],
        formality: 2,
        warmthLevel: 5,
        imageUrl: "https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=900&q=85&fit=crop",
        weather: ["cold", "windy", "snowy"],
        tempRange: [-10, 10],
        style: ["casual", "outdoor", "sport"],
    },
    {
        id: "umbrella",
        name: "Black Compact Umbrella",
        brand: "Totes",
        slot: "hand",
        category: "Accessories",
        garmentType: "umbrella",
        color: "black",
        season: ["all"],
        formality: 3,
        warmthLevel: 0,
        imageUrl: "https://images.unsplash.com/photo-1530251985675-fa6b3507e3e2?w=900&q=85&fit=crop",
        weather: ["rainy"],
        tempRange: [-5, 25],
        style: ["practical", "work", "travel"],
    },
    {
        id: "tote-bag",
        name: "Beige Tote Bag",
        brand: "Reserved",
        slot: "hand",
        category: "Accessories",
        garmentType: "bag",
        color: "beige",
        season: ["all"],
        formality: 3,
        warmthLevel: 0,
        imageUrl: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=900&q=85&fit=crop",
        weather: ["mild", "warm", "cool"],
        tempRange: [0, 35],
        style: ["casual", "travel", "work"],
    },
];


const slotOptions = [
    { slot: "upper", category: "Upper clothing", garmentType: "shirt", label: "Top / shirt / t-shirt" },
    { slot: "lower", category: "Lower clothing", garmentType: "pants", label: "Bottom / pants / skirt" },
    { slot: "outerwear", category: "Outerwear", garmentType: "jacket", label: "Outerwear" },
    { slot: "footwear", category: "Footwear", garmentType: "shoes", label: "Shoes" },
    { slot: "head", category: "Head accessories", garmentType: "hat", label: "Hat" },
    { slot: "face", category: "Face accessories", garmentType: "sunglasses", label: "Glasses" },
    { slot: "hand", category: "Accessories", garmentType: "accessory", label: "Bag / umbrella" },
];

const colorFamilies = {
    black: ["black", "white", "grey", "gray", "beige", "camel", "blue", "indigo", "brown", "khaki"],
    white: ["black", "blue", "indigo", "beige", "camel", "brown", "khaki", "grey", "gray"],
    blue: ["white", "beige", "camel", "brown", "khaki", "black", "grey", "gray"],
    indigo: ["white", "beige", "camel", "brown", "black", "grey", "gray"],
    beige: ["white", "black", "blue", "indigo", "brown", "camel", "khaki"],
    camel: ["white", "black", "blue", "indigo", "brown", "beige"],
    brown: ["white", "beige", "camel", "blue", "indigo", "black", "khaki"],
    khaki: ["white", "black", "blue", "indigo", "brown", "beige"],
    grey: ["white", "black", "blue", "indigo", "beige"],
    gray: ["white", "black", "blue", "indigo", "beige"],
};

function getMannequinByGender(gender) {
    return gender === "male" ? mannequinMale : mannequinFemale;
}

function clamp(value, min, max) {
    return Math.min(Math.max(Number(value) || 0, min), max);
}

function getBodyTransform(profile) {
    const heightScale = clamp(Number(profile.height) / 170, 0.88, 1.16);
    const widthBase = (Number(profile.weight) + Number(profile.bust) + Number(profile.hips)) / 250;
    const widthScale = clamp(widthBase, 0.86, 1.18);
    return { transform: `scale(${widthScale}, ${heightScale})`, transformOrigin: "center bottom" };
}

function isAccessorySlot(slot) {
    return ["head", "face", "footwear", "hand", "bag"].includes(slot);
}

function accessorySlotLabel(slot, t) {
    return getSlotLabel(slot, t);
}

function normalizeCondition(code = 3) {
    if ([0].includes(code)) return "Sunny";
    if ([1, 2].includes(code)) return "Partly cloudy";
    if ([3].includes(code)) return "Cloudy";
    if ([45, 48].includes(code)) return "Foggy";
    if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Rainy";
    if ([71, 73, 75, 77, 85, 86].includes(code)) return "Snowy";
    if ([95, 96, 99].includes(code)) return "Stormy";
    return "Cloudy";
}

function weatherIcon(condition = "") {
    const c = condition.toLowerCase();
    if (c.includes("rain")) return "🌧️";
    if (c.includes("snow")) return "❄️";
    if (c.includes("sun")) return "☀️";
    if (c.includes("storm")) return "⛈️";
    if (c.includes("fog")) return "🌫️";
    return "☁️";
}

function currentSeason() {
    const m = new Date().getMonth() + 1;
    if ([12, 1, 2].includes(m)) return "winter";
    if ([3, 4, 5].includes(m)) return "spring";
    if ([6, 7, 8].includes(m)) return "summer";
    return "autumn";
}

function effectiveTemperature(w) {
    const temp = Number(w.temp);
    const feelsLike = Number(w.feelsLike ?? w.temp);
    const windPenalty = Number(w.wind) >= 20 ? 2 : Number(w.wind) >= 15 ? 1 : 0;
    return Math.round(((temp * 0.45) + (feelsLike * 0.55)) - windPenalty);
}

function rainRisk(w) {
    const c = String(w.condition || "").toLowerCase();
    const probability = Number(w.precipitationProbability || 0);
    const precipitation = Number(w.precipitation || 0);
    let risk = probability;
    if (c.includes("rain") || c.includes("storm")) risk += 45;
    if (precipitation > 0) risk += Math.min(35, precipitation * 12);
    return clamp(risk, 0, 100);
}

function uvRisk(w) {
    const uv = Number(w.uvIndex || 0);
    if (uv >= 8) return "high";
    if (uv >= 5) return "medium";
    return "low";
}

function weatherTags(w) {
    const c = String(w.condition || "").toLowerCase();
    const t = [];
    const effectiveTemp = effectiveTemperature(w);
    if (rainRisk(w) >= 45 || c.includes("rain") || c.includes("storm")) t.push("rainy");
    if (c.includes("snow")) t.push("snowy", "cold");
    if (c.includes("cloud")) t.push("cloudy");
    if (c.includes("sun") || uvRisk(w) !== "low") t.push("sunny");
    if (effectiveTemp < 6) t.push("cold");
    else if (effectiveTemp < 16) t.push("cool", "mild");
    else if (effectiveTemp < 25) t.push("warm", "mild");
    else t.push("hot", "sunny");
    if (Number(w.wind) >= 15) t.push("windy");
    return [...new Set(t)];
}

function idealWarmthLevel(w) {
    const t = effectiveTemperature(w);
    if (t <= -5) return 9;
    if (t <= 3) return 8;
    if (t <= 8) return 6;
    if (t <= 15) return 5;
    if (t <= 21) return 3;
    if (t <= 27) return 2;
    return 1;
}

function bodyPreferences(profile) {
    const type = profile.bodyType || "";
    const height = Number(profile.height);
    const waistHipRatio = Number(profile.waist) / Math.max(Number(profile.hips), 1);
    const shoulderHipRatio = Number(profile.shoulders) / Math.max(Number(profile.hips), 1);
    const tips = [];
    const preferred = new Set();
    const avoidedTypes = new Set();

    if (type === "pear") { preferred.add("upper"); preferred.add("outerwear"); avoidedTypes.add("skinny"); tips.push("Тип pear: верх і структурований верхній шар отримують пріоритет для балансу силуету."); }
    if (type === "apple") { preferred.add("outerwear"); avoidedTypes.add("tight"); tips.push("Тип apple: система підсилює прямі й структуровані речі, а не надто обтислі."); }
    if (type === "rectangle") { preferred.add("outerwear"); preferred.add("upper"); tips.push("Тип rectangle: додається обʼєм і форма через верх або верхній шар."); }
    if (type === "athletic") { preferred.add("upper"); preferred.add("footwear"); tips.push("Тип athletic: підсилюються речі, що підтримують пропорції плечей і активний стиль."); }
    if (type === "hourglass") { preferred.add("lower"); preferred.add("upper"); tips.push("Тип hourglass: алгоритм зберігає баланс верху, талії та стегон."); }
    if (height < 160) tips.push("Невисокий зріст: зменшено пріоритет занадто важких шарів.");
    if (height > 180) tips.push("Високий зріст: дозволено довші шари й виразніший верхній одяг.");
    if (waistHipRatio > 0.9 || shoulderHipRatio < 0.45) preferred.add("outerwear");

    return { preferred, avoidedTypes, tips };
}

function colorPreferenceScore(item, profile) {
    const color = String(item.color || "").toLowerCase();
    const palette = profile.colorPreference || "neutral";
    const neutral = ["black", "white", "grey", "gray", "beige", "camel", "brown", "khaki", "indigo"];
    const dark = ["black", "indigo", "brown", "grey", "gray"];
    const soft = ["white", "beige", "camel", "khaki"];
    if (palette === "neutral" && neutral.includes(color)) return 8;
    if (palette === "dark" && dark.includes(color)) return 9;
    if (palette === "soft" && soft.includes(color)) return 9;
    if (palette === "bright" && !neutral.includes(color)) return 10;
    return 0;
}

function styleCompatibility(item, selected) {
    if (!selected.length) return 0;
    const selectedColors = selected.map((x) => x.color).filter(Boolean);
    const selectedStyles = selected.flatMap((x) => x.style || []);
    let points = 0;
    for (const color of selectedColors) {
        if (color === item.color) points += 3;
        if (colorFamilies[color]?.includes(item.color)) points += 8;
    }
    if ((item.style || []).some((x) => selectedStyles.includes(x))) points += 8;
    return points;
}

function score(item, weather, occasion, profile, selected = []) {
    const tags = weatherTags(weather);
    const season = currentSeason();
    const body = bodyPreferences(profile);
    const effectiveTemp = effectiveTemperature(weather);
    const desiredWarmth = idealWarmthLevel(weather);
    const comfort = clamp(profile.comfortPriority ?? 7, 1, 10) / 10;
    let s = 0;
    const reasons = [];

    const weatherHits = (item.weather || []).filter((x) => tags.includes(x));
    if (weatherHits.length) { s += weatherHits.length * 22; reasons.push(`погодні теги: ${weatherHits.join(", ")}`); }

    const [minTemp = -50, maxTemp = 50] = item.tempRange || [];
    if (effectiveTemp >= minTemp && effectiveTemp <= maxTemp) { s += 38; reasons.push(`комфортно для відчутної температури ${effectiveTemp}°C`); }
    else {
        const distance = effectiveTemp < minTemp ? minTemp - effectiveTemp : effectiveTemp - maxTemp;
        s -= Math.min(36, distance * 4);
        reasons.push(`температурне відхилення: ${effectiveTemp}°C не в діапазоні ${minTemp}–${maxTemp}°C`);
    }

    const warmthDistance = Math.abs((item.warmthLevel ?? 3) - desiredWarmth);
    s += Math.max(0, 18 - warmthDistance * 5);
    if (warmthDistance <= 1) reasons.push("рівень теплоти відповідає умовам");

    if ((item.season || []).includes(season) || (item.season || []).includes("all")) { s += 9; reasons.push(`сезонність: ${season}`); }
    if ((item.style || []).includes(occasion)) { s += 16; reasons.push(`подія: ${occasion}`); }
    if ((item.style || []).includes(profile.preferredStyle)) { s += 14; reasons.push(`особистий стиль: ${profile.preferredStyle}`); }
    if (body.preferred.has(item.slot)) { s += 8; reasons.push("враховано тип фігури"); }

    if (rainRisk(weather) >= 45 && ["trench", "boots", "umbrella", "coat"].includes(item.garmentType)) { s += 24 * comfort; reasons.push("захист від опадів"); }
    if (rainRisk(weather) >= 65 && item.garmentType === "umbrella") { s += 34; reasons.push(`високий ризик опадів: ${rainRisk(weather)}%`); }
    if (tags.includes("windy") && ["outerwear", "head"].includes(item.slot)) { s += 13 * comfort; reasons.push("захист від вітру"); }
    if (uvRisk(weather) !== "low" && ["sunglasses", "hat"].includes(item.garmentType)) { s += uvRisk(weather) === "high" ? 26 : 16; reasons.push(`UV-ризик: ${weather.uvIndex}`); }
    if (tags.includes("hot") && (item.warmthLevel ?? 0) >= 5) { s -= 30; reasons.push("занадто тепла річ для спеки"); }
    if (tags.includes("cold") && (item.warmthLevel ?? 0) <= 2 && !["face", "hand"].includes(item.slot)) { s -= 20; reasons.push("недостатня теплота для холоду"); }

    const colorPoints = colorPreferenceScore(item, profile);
    if (colorPoints) { s += colorPoints; reasons.push("відповідає кольоровим вподобанням"); }
    const compat = styleCompatibility(item, selected);
    if (compat) { s += compat; reasons.push("сумісність кольорів/стилю з іншими речами"); }

    return { value: Math.round(s), reasons };
}

function generateOutfit(items, weather, occasion, profile) {
    const tags = weatherTags(weather);
    const rain = rainRisk(weather);
    const uv = uvRisk(weather);
    const effectiveTemp = effectiveTemperature(weather);
    const slots = effectiveTemp >= 23 ? ["upper", "lower", "footwear"] : ["outerwear", "upper", "lower", "footwear"];
    const out = [];
    const notes = [
        `Використано відчутну температуру ${effectiveTemp}°C, а не тільки фактичну ${weather.temp}°C.`,
        `Ризик опадів оцінено як ${rain}%, UV-рівень: ${weather.uvIndex}.`,
    ];

    [...slots, "head", "face", "hand"].forEach((slot) => {
        let pool = items.filter((i) => i.slot === slot);
        if (slot === "hand" && rain < 35) pool = pool.filter((i) => i.garmentType !== "umbrella");
        if (slot === "face" && uv === "low" && !tags.includes("sunny")) pool = [];
        if (slot === "head" && !tags.includes("cold") && !tags.includes("windy") && uv === "low") pool = [];
        const ranked = pool
            .map((item) => ({ item, ...score(item, weather, occasion, profile, out) }))
            .sort((a, b) => b.value - a.value);
        if (ranked[0] && ranked[0].value > 0) {
            out.push({ ...ranked[0].item, matchScore: ranked[0].value, matchReasons: ranked[0].reasons.slice(0, 4) });
        }
    });

    if (rain >= 45) notes.push("Опади: система підвищує рейтинг парасолі, закритого взуття та верхнього шару.");
    if (tags.includes("windy")) notes.push("Вітер: верхній шар і головний убір отримують додаткові бали.");
    if (uv !== "low") notes.push("UV: окуляри або головний убір додаються лише за реальної потреби.");
    notes.push(...bodyPreferences(profile).tips);
    return { outfit: out, notes };
}

function orderForTryOn(items) {
    const order = { upper: 1, lower: 2, outerwear: 3, footwear: 4, face: 5, head: 6, hand: 7, bag: 8 };
    return [...items].sort((a, b) => (order[a.slot] || 99) - (order[b.slot] || 99));
}

async function fetchWeatherByCoords(lat, lon) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,precipitation&hourly=precipitation_probability&daily=uv_index_max&timezone=auto&forecast_days=1`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Weather API unavailable");
    const data = await res.json();
    const nowIso = new Date().toISOString().slice(0, 13);
    const hourlyIndex = (data.hourly?.time || []).findIndex((x) => String(x).slice(0, 13) === nowIso);
    const precipitationProbability = data.hourly?.precipitation_probability?.[Math.max(hourlyIndex, 0)] ?? 0;
    return {
        city: "Your location",
        temp: Math.round(data.current.temperature_2m),
        condition: normalizeCondition(data.current.weather_code),
        humidity: data.current.relative_humidity_2m,
        wind: Math.round(data.current.wind_speed_10m),
        uvIndex: Math.round(data.daily?.uv_index_max?.[0] ?? 0),
        feelsLike: Math.round(data.current.apparent_temperature),
        precipitation: Number(data.current.precipitation || 0),
        precipitationProbability: Math.round(precipitationProbability),
        source: "Open-Meteo",
        updatedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
}

function guess(name) {
    const n = name.toLowerCase();
    if (n.includes("boot")) return { slot: "footwear", category: "Footwear", garmentType: "boots", weather: ["rainy", "cold", "windy"], tempRange: [-8, 16], warmthLevel: 4 };
    if (n.includes("shoe") || n.includes("sneaker")) return { slot: "footwear", category: "Footwear", garmentType: "sneakers", weather: ["mild", "warm", "sunny"], tempRange: [8, 30], warmthLevel: 1 };
    if (n.includes("coat") || n.includes("trench") || n.includes("jacket")) return { slot: "outerwear", category: "Outerwear", garmentType: "coat", weather: ["rainy", "windy", "cool", "cloudy"], tempRange: [0, 18], warmthLevel: 5 };
    if (n.includes("jean")) return { slot: "lower", category: "Lower clothing", garmentType: "jeans", weather: ["mild", "cool", "cold"], tempRange: [0, 25], warmthLevel: 4 };
    if (n.includes("pant") || n.includes("chino") || n.includes("trouser")) return { slot: "lower", category: "Lower clothing", garmentType: "pants", weather: ["mild", "warm", "cool"], tempRange: [8, 28], warmthLevel: 3 };
    if (n.includes("glass")) return { slot: "face", category: "Face accessories", garmentType: "sunglasses", weather: ["sunny", "hot"], tempRange: [15, 40], warmthLevel: 0 };
    if (n.includes("umbrella")) return { slot: "hand", category: "Accessories", garmentType: "umbrella", weather: ["rainy"], tempRange: [-5, 30], warmthLevel: 0 };
    if (n.includes("hat") || n.includes("beanie")) return { slot: "head", category: "Head accessories", garmentType: "hat", weather: ["cold", "windy"], tempRange: [-10, 12], warmthLevel: 5 };
    return { slot: "upper", category: "Upper clothing", garmentType: "shirt", weather: ["mild", "warm"], tempRange: [10, 28], warmthLevel: 2 };
}

function Auth({ onAuth, t }) {
    const [mode, setMode] = useState("login");
    const [email, setEmail] = useState("demo@style.ai");
    const [password, setPassword] = useState("demo123");
    const [error, setError] = useState("");
    function submit() {
        const users = JSON.parse(localStorage.getItem(LS.USERS) || "{}");
        if (mode === "register") {
            if (!email || !password) return setError(t("fillEmailPassword"));
            users[email] = { email, password };
            localStorage.setItem(LS.USERS, JSON.stringify(users));
            localStorage.setItem(LS.CURRENT, email);
            onAuth(email);
            return;
        }
        if ((email === "demo@style.ai" && password === "demo123") || users[email]?.password === password) {
            localStorage.setItem(LS.CURRENT, email);
            onAuth(email);
        } else setError(t("wrongEmailPassword"));
    }
    return <main className="authPage"><div className="authCard"><h1>✦ StyleAI</h1><p>{t("loginSubtitle")}</p><div className="row"><button className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>{t("login")}</button><button className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>{t("register")}</button></div><input value={email} onChange={(e) => setEmail(e.target.value)} /><input value={password} onChange={(e) => setPassword(e.target.value)} type="password" />{error && <div className="error">{error}</div>}<button className="primary full" onClick={submit}>{mode === "login" ? t("enter") : t("createAccount")}</button></div></main>;
}

function ProductImage({ item }) {
    const [broken, setBroken] = useState(false);
    if (broken || !item.imageUrl) return <div className="imageFallback"><span>{item.name}</span></div>;
    return <img src={item.imageUrl} alt={item.name} onError={() => setBroken(true)} />;
}

function ProfilePanel({ profile, updateProfile, useMannequin, setUseMannequin, uploadPhoto, t }) {
    const photoRef = useRef(null);
    const required = [["height", t("height"), 140, 210], ["weight", t("weight"), 40, 150], ["bust", t("bust"), 70, 135], ["waist", t("waist"), 50, 130], ["hips", t("hips"), 70, 145]];
    const optional = [["shoulders", t("shoulders"), 30, 70], ["legLength", t("legLength"), 65, 120], ["armLength", t("armLength"), 45, 85]];
    return <div className="scrollContent"><h2>{t("bodySetup")}</h2><label>{t("tryOnBase")}</label><div className="row"><button onClick={() => photoRef.current?.click()}>{t("uploadFullBody")}</button><button className={useMannequin ? "active" : ""} onClick={() => setUseMannequin(true)}>{t("realMannequin")}</button></div><input ref={photoRef} hidden type="file" accept="image/*" onChange={uploadPhoto} /><label>{t("genderType")}</label><div className="row">{["female", "male"].map((g) => <button key={g} className={profile.gender === g ? "active" : ""} onClick={() => updateProfile("gender", g)}>{t(g)}</button>)}</div><h3>{t("requiredMeasurements")}</h3>{required.map(([k, title, min, max]) => <div className="measureInput" key={k}><span>{title}</span><input type="number" min={min} max={max} value={profile[k]} onChange={(e) => updateProfile(k, Number(e.target.value))} /></div>)}<h3>{t("optionalMeasurements")}</h3>{optional.map(([k, title, min, max]) => <div className="measureInput" key={k}><span>{title}</span><input type="number" min={min} max={max} value={profile[k]} onChange={(e) => updateProfile(k, Number(e.target.value))} /></div>)}<label>{t("bodyType")}</label><select value={profile.bodyType} onChange={(e) => updateProfile("bodyType", e.target.value)}><option value="">{t("selectType")}</option><option>hourglass</option><option>pear</option><option>apple</option><option>rectangle</option><option>athletic</option></select><label>{t("preferredStyle")}</label><select value={profile.preferredStyle || "minimal"} onChange={(e) => updateProfile("preferredStyle", e.target.value)}><option value="minimal">minimal</option><option value="classic">classic</option><option value="casual">casual</option><option value="sport">sport</option><option value="travel">travel</option><option value="formal">formal</option></select><label>{t("colorPreference")}</label><select value={profile.colorPreference || "neutral"} onChange={(e) => updateProfile("colorPreference", e.target.value)}><option value="neutral">{t("neutral")}</option><option value="dark">{t("darkPalette")}</option><option value="soft">{t("softPalette")}</option><option value="bright">{t("bright")}</option></select><label>{t("comfortPriority")}</label><div className="range"><input type="range" min="1" max="10" value={profile.comfortPriority || 7} onChange={(e) => updateProfile("comfortPriority", Number(e.target.value))} /><b>{profile.comfortPriority || 7}/10</b></div><div className="pipeline"><h3>{t("algorithmLevel")}</h3><p>1. Погода → теги: cold, rainy, windy, sunny.</p><p>2. Кожна річ отримує рейтинг за температурою, UV, дощем, стилем, кольором і фігурою.</p><p>3. У кожний слот образу потрапляє річ із найвищим рейтингом.</p></div></div>;
}

function WardrobePanel({ tab, wardrobe, outfit, toggleItem, uploadClothes, updateWardrobeItem, t }) {
    const ref = useRef(null);
    const items = tab === "catalog" ? catalog : wardrobe;
    return <div className="scrollContent">{tab === "mine" && <><button className="primary full" onClick={() => ref.current?.click()}>{t("uploadWardrobe")}</button><input ref={ref} hidden type="file" multiple accept="image/*" onChange={uploadClothes} /></>}<div className="grid">{items.map((item) => <article key={item.id} className={`itemCard ${outfit.some((x) => x.id === item.id) ? "selected" : ""}`} onClick={() => toggleItem(item)}><div className="thumb"><ProductImage item={item} /></div><h4>{item.name}</h4><p>{item.category}</p>{tab === "mine" && <div className="itemEditor" onClick={(e) => e.stopPropagation()}><select value={item.slot} onChange={(e) => updateWardrobeItem(item.id, slotOptions.find((x) => x.slot === e.target.value))}>{slotOptions.map((o) => <option key={o.slot} value={o.slot}>{o.label}</option>)}</select><input value={item.color || ""} placeholder={t("color")} onChange={(e) => updateWardrobeItem(item.id, { color: e.target.value.toLowerCase() })} /></div>}</article>)}{tab === "mine" && wardrobe.length === 0 && <div className="empty">{t("emptyWardrobe")}</div>}</div></div>;
}

function ExplanationPanel({ outfit, notes, t }) {
    return <section><h2>{t("whyThisOutfit")}</h2>{!outfit.length ? <p className="mutedText">{t("emptyLogic")}</p> : <div className="explainList">{notes.map((n, i) => <p key={`n-${i}`}>• {n}</p>)}{outfit.map((item) => <div className="explainItem" key={item.id}><b>{item.name}</b><span>{Math.round(item.matchScore || 0)} {t("points")}</span><p>{(item.matchReasons || []).join(" · ") || t("selectedManually")}</p></div>)}</div>}</section>;
}

function App() {
    const [user, setUser] = useState(localStorage.getItem(LS.CURRENT) || "");
    const [tab, setTab] = useState("profile");
    const [profile, setProfile] = useState(defaultProfile);
    const [wardrobe, setWardrobe] = useState([]);
    const [outfit, setOutfit] = useState([]);
    const [weather, setWeather] = useState(defaultWeather);
    const [occasion, setOccasion] = useState("casual");
    const [userPhoto, setUserPhoto] = useState("");
    const [useMannequin, setUseMannequin] = useState(true);
    const [backendUrl, setBackendUrl] = useState("");
    const [aiResult, setAiResult] = useState("");
    const [loadingAi, setLoadingAi] = useState(false);
    const [loadingWeather, setLoadingWeather] = useState(false);
    const [toast, setToast] = useState("");
    const [theme, setTheme] = useState(localStorage.getItem(LS.THEME) || "dark");
    const [lang, setLang] = useState(localStorage.getItem(LS.LANG) || "uk");
    const [outfitNotes, setOutfitNotes] = useState([]);
    const t = useMemo(() => getT(lang), [lang]);

    const allItems = useMemo(() => [...catalog, ...wardrobe], [wardrobe]);
    const mannequinCurrent = getMannequinByGender(profile.gender);
    const mannequinStyle = getBodyTransform(profile);
    const selectedAccessories = outfit.filter((item) => isAccessorySlot(item.slot));

    useEffect(() => { document.body.dataset.theme = theme; localStorage.setItem(LS.THEME, theme); }, [theme]);
    useEffect(() => { localStorage.setItem(LS.LANG, lang); document.documentElement.lang = lang; }, [lang]);
    useEffect(() => { if (!user) return; const p = localStorage.getItem(LS.PROFILE(user)); const w = localStorage.getItem(LS.WARDROBE(user)); if (p) { const d = JSON.parse(p); setProfile({ ...defaultProfile, ...(d.profile || {}) }); setUserPhoto(d.userPhoto || ""); setUseMannequin(d.useMannequin ?? true); setBackendUrl(d.backendUrl || ""); } if (w) setWardrobe(JSON.parse(w)); }, [user]);
    useEffect(() => { if (user) localStorage.setItem(LS.PROFILE(user), JSON.stringify({ profile, userPhoto, useMannequin, backendUrl })); }, [user, profile, userPhoto, useMannequin, backendUrl]);
    useEffect(() => { if (user) localStorage.setItem(LS.WARDROBE(user), JSON.stringify(wardrobe)); }, [user, wardrobe]);

    function notify(text) { setToast(text); clearTimeout(notify.t); notify.t = setTimeout(() => setToast(""), 3500); }
    function updateProfile(k, v) { setProfile((p) => ({ ...p, [k]: v })); }
    function uploadPhoto(e) { const file = e.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = (ev) => { setUserPhoto(ev.target.result); setUseMannequin(false); setAiResult(""); notify(t("photoUploaded")); }; reader.readAsDataURL(file); }
    function uploadClothes(e) { [...(e.target.files || [])].forEach((file) => { const reader = new FileReader(); reader.onload = (ev) => { const g = guess(file.name); setWardrobe((w) => [...w, { id: `user-${Date.now()}-${Math.random().toString(36).slice(2)}`, name: file.name.replace(/\.[^.]+$/, ""), brand: "My wardrobe", imageUrl: ev.target.result, season: ["spring", "summer", "autumn"], style: ["casual"], color: "black", formality: 3, ...g }]); }; reader.readAsDataURL(file); }); notify(t("clothesUploaded")); }
    function updateWardrobeItem(id, patch = {}) { setWardrobe((items) => items.map((x) => x.id === id ? { ...x, ...patch } : x)); }
    function toggleItem(item) { setAiResult(""); setOutfit((prev) => { const exists = prev.some((x) => x.id === item.id); if (exists) return prev.filter((x) => x.id !== item.id); const itemScore = score(item, weather, occasion, profile, prev); const enriched = { ...item, matchScore: itemScore.value, matchReasons: itemScore.reasons.slice(0, 4) }; return [...prev.filter((x) => x.slot !== item.slot), enriched]; }); }
    function generate() { const result = generateOutfit(allItems, weather, occasion, profile); setOutfit(result.outfit); setOutfitNotes(result.notes); setAiResult(""); notify(t("outfitGenerated")); }
    async function useMyWeather() { if (!navigator.geolocation) return notify(t("geoNotSupported")); setLoadingWeather(true); navigator.geolocation.getCurrentPosition(async (pos) => { try { const real = await fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude); setWeather(real); notify(t("weatherLoaded")); } catch (e) { notify(e.message || t("weatherFailed")); } finally { setLoadingWeather(false); } }, () => { setLoadingWeather(false); notify(t("locationDenied")); }); }
    async function runAi() { if (!outfit.length) return notify(t("selectClothing")); if (!backendUrl.trim()) return notify(t("pasteBackend")); try { setLoadingAi(true); const personImageUrl = useMannequin ? mannequinCurrent : userPhoto; if (!personImageUrl) throw new Error(t("uploadOrMannequin")); const ordered = orderForTryOn(outfit); const result = await runRemoteTryOn({ backendUrl, personImageUrl, garmentImageUrl: ordered[0]?.imageUrl, category: ordered[0]?.slot, bodyParams: profile, lang, garments: ordered.map((item) => ({ id: item.id, name: item.name, imageUrl: item.imageUrl, category: item.slot, slot: item.slot })) }); setAiResult(result.imageUrl); notify(result.message || "AI try-on generated."); } catch (e) { console.error(e); notify(e.message || t("aiFailed")); } finally { setLoadingAi(false); } }

    if (!user) return <Auth onAuth={setUser} t={t} />;
    return <div className="app"><header className="topbar"><div className="brand">✦ <strong>StyleAI</strong><span>{t("appSubtitle")}</span></div><div className="weatherPill">{weatherIcon(weather.condition)} {weather.city} <b>{weather.temp}°C</b> {weather.condition}</div><button onClick={() => setLang(lang === "uk" ? "en" : "uk")}>{t("languageButton")}</button><button onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? t("light") : t("dark")}</button><span className="email">{user}</span><button onClick={() => { localStorage.removeItem(LS.CURRENT); setUser(""); }}>{t("out")}</button></header><main className="layout"><aside className="left"><nav className="tabs"><button className={tab === "mine" ? "active" : ""} onClick={() => setTab("mine")}>{t("mine")}</button><button className={tab === "catalog" ? "active" : ""} onClick={() => setTab("catalog")}>{t("catalog")}</button><button className={tab === "profile" ? "active" : ""} onClick={() => setTab("profile")}>{t("profile")}</button></nav>{tab === "profile" ? <ProfilePanel profile={profile} updateProfile={updateProfile} useMannequin={useMannequin} setUseMannequin={setUseMannequin} uploadPhoto={uploadPhoto} t={t} /> : <WardrobePanel tab={tab} wardrobe={wardrobe} outfit={outfit} toggleItem={toggleItem} uploadClothes={uploadClothes} updateWardrobeItem={updateWardrobeItem} t={t} />}</aside><section className="center"><div className="toolbar"><div><h2>{t("fittingRoom")}</h2><p>{outfit.length} {t("items")}</p></div><button onClick={runAi} disabled={loadingAi}>{loadingAi ? t("generating") : t("runAi")}</button><button onClick={() => { setOutfit([]); setAiResult(""); setOutfitNotes([]); }}>{t("clear")}</button></div><div className="backendBox"><label>{t("backendUrl")}</label><input value={backendUrl} onChange={(e) => setBackendUrl(e.target.value)} placeholder={t("backendPlaceholder")} /></div><section className="fittingRoom"><div className="photoStage"><div className="tryonWorkspace"><div className="photoFrame"><img
                                        className="baseImage tryon-image mannequin-image result-image"
                                        src={aiResult || (useMannequin || !userPhoto ? mannequinCurrent : userPhoto)}
                                        style={!aiResult && useMannequin ? mannequinStyle : undefined}
                                        alt="try-on result"
                                        onError={() => {
                                            // Не стираємо фото користувача. Якщо впав саме AI-result,
                                            // просто повертаємось до базового фото/манекена.
                                            if (aiResult) {
                                                setAiResult("");
                                                notify(lang === "uk" ? "AI-результат не відкрився. Повернено базове зображення." : "AI result could not be opened. Base image restored.");
                                                return;
                                            }
                                            setUseMannequin(true);
                                            notify(lang === "uk" ? "Базове зображення не завантажилось. Увімкнено манекен." : "Base image failed to load. Mannequin enabled.");
                                        }}
                                    />{!aiResult && selectedAccessories.map((item) => <div key={item.id} className={`floatingAccessory floating-${item.slot}`}><ProductImage item={item} /></div>)}</div><div className="accessoryColumn"><h3>{t("accessoriesPreview")}</h3>{["head", "face", "hand", "footwear"].map((slot) => { const slotItems = selectedAccessories.filter((item) => item.slot === slot); return <div className={`accessoryZone accessory-${slot}`} key={slot}><span>{accessorySlotLabel(slot, t)}</span>{slotItems.length ? slotItems.map((item) => <div className="accessoryPreview" key={item.id}><ProductImage item={item} /><b>{item.name}</b></div>) : <em>{t("empty")}</em>}</div>; })}</div></div></div><div className="selectedStrip">{outfit.map((item) => <span key={item.id}>{item.name}</span>)}</div></section></section><aside className="right"><section><h2>{t("weather")}</h2><button onClick={useMyWeather} disabled={loadingWeather}>📍 {loadingWeather ? t("loadingWeather") : t("realWeather")}</button><div className="bigWeather">{weatherIcon(weather.condition)} <b>{weather.temp}°C</b><span>{weather.condition} · {weather.city} · {weather.source}{weather.updatedAt ? ` · ${weather.updatedAt}` : ""}</span></div><div className="cards"><div>{t("humidity")}<b>{weather.humidity}%</b></div><div>{t("wind")}<b>{weather.wind} km/h</b></div><div>{t("uvIndex")}<b>{weather.uvIndex}</b></div><div>{t("feelsLike")}<b>{weather.feelsLike}°C</b></div><div>{t("precipProbability")}<b>{weather.precipitationProbability ?? 0}%</b></div></div><button className="primary full weatherGenerateBtn" onClick={generate}>✨ {t("generateOutfitByWeather")}</button></section><section><h2>{t("occasion")}</h2><div className="chips">{["casual", "work", "formal", "sport", "date", "travel", "outdoor"].map((x) => <button key={x} className={occasion === x ? "active" : ""} onClick={() => setOccasion(x)}>{t(x)}</button>)}</div></section><ExplanationPanel outfit={outfit} notes={outfitNotes} t={t} /><section><h2>{t("outfitSlots")}</h2>{["head", "face", "outerwear", "upper", "lower", "footwear", "hand"].map((slot) => { const item = outfit.find((x) => x.slot === slot); return <div className="slot" key={slot}><span>{getSlotLabel(slot, t)}</span>{item ? <b>{item.name}</b> : <em>{t("empty")}</em>}</div>; })}</section></aside></main>{toast && <div className="toast">{toast}</div>}</div>;
}

export default App;
