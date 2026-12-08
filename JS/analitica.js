export function itemGA(p, cantidad = 1, indice) {
    const item = {
        item_id: String(p.id),
        item_name: p.titulo,
        item_category: p.categoria || undefined,
        item_category2: p.subcategoria || undefined,
        item_brand: p.marca || undefined,
        price: Number(p.precio) || 0,
        quantity: cantidad,
    };
    if (indice !== undefined) item.index = indice;
    return item;
}

export function evento(nombre, params = {}) {
    if (typeof window.gtag !== "function") return;
    window.gtag("event", nombre, params);
}

export function eventoEcommerce(nombre, items, extra = {}) {
    const value = items.reduce((s, i) => s + i.price * i.quantity, 0);
    evento(nombre, { currency: "USD", value: Math.round(value * 100) / 100, items, ...extra });
}
