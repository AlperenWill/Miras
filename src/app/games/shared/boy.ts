/** İki sayının karelerinin toplamının kökü. `Math.hypot` V8'de yaklaşık 15 kat yavaş: arazi kurarken on binlerce noktada çağrılan döngülerde bunu kullan */
export const boy = (x: number, y: number) => Math.sqrt(x * x + y * y);
