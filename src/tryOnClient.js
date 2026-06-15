const MESSAGES = {
  uk: {
    missing: (label) => `${label} зображення відсутнє.`,
    loadFailed: (label) => `${label} зображення не вдалося завантажити. Перевірте URL або файл.`,
    httpFailed: (label, status) => `${label} зображення не завантажилось: HTTP ${status}.`,
    backendEmpty: "Backend URL порожній.",
    backendProtocol: "Backend URL повинен починатися з http:// або https://.",
    noClothes: "Не передано жодного зображення одягу для примірки.",
    cannotReach: "Не вдалося підключитися до AI backend. Перевірте URL, ngrok tunnel або сервер.",
    backendReturned: (status, text) => `AI backend повернув HTTP ${status}. ${text || "Перевірте логи сервера."}`,
    invalidJson: "Відповідь AI backend не є коректним JSON.",
    noResult: "AI backend не повернув imageUrl/result_url/resultUrl.",
    generated: "AI-примірку згенеровано",
  },
  en: {
    missing: (label) => `${label} image is missing.`,
    loadFailed: (label) => `${label} image could not be loaded. Check the image URL or uploaded file.`,
    httpFailed: (label, status) => `${label} image failed to load: HTTP ${status}.`,
    backendEmpty: "Backend URL is empty.",
    backendProtocol: "Backend URL must start with http:// or https://.",
    noClothes: "No clothing images were provided for try-on.",
    cannotReach: "Cannot reach AI backend. Check the URL, ngrok tunnel, or server status.",
    backendReturned: (status, text) => `AI backend returned HTTP ${status}. ${text || "Check server logs."}`,
    invalidJson: "AI backend response is not valid JSON.",
    noResult: "AI backend did not return imageUrl/result_url/resultUrl.",
    generated: "AI try-on generated",
  },
};

function getMessages(lang = "uk") {
  return MESSAGES[lang] || MESSAGES.uk;
}

async function urlToBlob(url, label, msg) {
  if (!url) throw new Error(msg.missing(label));

  let response;
  try {
    response = await fetch(url);
  } catch {
    throw new Error(msg.loadFailed(label));
  }

  if (!response.ok) {
    throw new Error(msg.httpFailed(label, response.status));
  }

  return response.blob();
}

function cleanBackendUrl(backendUrl, msg) {
  const value = backendUrl.trim().replace(/\/$/, "");
  if (!value) throw new Error(msg.backendEmpty);
  if (!/^https?:\/\//i.test(value)) {
    throw new Error(msg.backendProtocol);
  }
  return value;
}

export async function runRemoteTryOn({
  backendUrl,
  personImageUrl,
  garmentImageUrl,
  category,
  bodyParams,
  garments = [],
  lang = "uk",
}) {
  const msg = getMessages(lang);
  const base = cleanBackendUrl(backendUrl, msg);
  const form = new FormData();

  const personBlob = await urlToBlob(personImageUrl, "Person", msg);
  form.append("person_image", personBlob, "person.png");

  const items = garments.length
    ? garments
    : [{ imageUrl: garmentImageUrl, category: category || "upper", name: "item" }];

  const validItems = items.filter((item) => item?.imageUrl);
  if (!validItems.length) throw new Error(msg.noClothes);

  for (const item of validItems) {
    const blob = await urlToBlob(item.imageUrl, item.name || "Garment", msg);
    form.append("garment_images", blob, `${item.name || "garment"}.png`);
    form.append("garment_categories", item.category || item.slot || "upper");
    form.append("garment_names", item.name || "garment");
  }

  form.append("body_params", JSON.stringify(bodyParams || {}));

  let res;
  try {
    res = await fetch(`${base}/api/try-on`, {
      method: "POST",
      headers: { "ngrok-skip-browser-warning": "true" },
      body: form,
    });
  } catch {
    throw new Error(msg.cannotReach);
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(msg.backendReturned(res.status, text));
  }

  const data = await res.json().catch(() => {
    throw new Error(msg.invalidJson);
  });

  const raw = data.imageUrl || data.result_url || data.resultUrl || data.url || data.result || data.image;
  if (!raw) throw new Error(msg.noResult);

  const publicUrl = raw.startsWith("http") ? raw : `${base}${raw.startsWith("/") ? raw : `/${raw}`}`;

  // Важливий фікс для ngrok/Colab: <img src="..."></img> не може передати
  // заголовок ngrok-skip-browser-warning, тому картинка може не завантажуватись,
  // хоча POST /api/try-on повернув 200 OK. Забираємо результат через fetch
  // із потрібним header і віддаємо React локальний blob URL.
  let safeImageUrl = publicUrl;
  try {
    const imageRes = await fetch(publicUrl, {
      headers: { "ngrok-skip-browser-warning": "true" },
    });
    if (imageRes.ok) {
      const imageBlob = await imageRes.blob();
      safeImageUrl = URL.createObjectURL(imageBlob);
    }
  } catch {
    // Якщо result endpoint уже публічний, залишаємо прямий URL.
  }

  return {
    imageUrl: safeImageUrl,
    originalImageUrl: publicUrl,
    message: data.message || msg.generated,
  };
}
