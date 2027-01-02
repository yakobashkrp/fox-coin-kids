export const foodNames = {
  tomato: "Помидор", cheese: "Сыр", mushroom: "Гриб", olive: "Оливки",
  patty: "Котлета", lettuce: "Салат", pink: "Клубничный шарик",
  vanilla: "Ванильный шарик", cocoa: "Шоколадный шарик", mint: "Фисташковый шарик",
  cherry: "Вишня", cream: "Крем", strawberry: "Клубника", kiwi: "Киви", banana: "Банан",
};
export type Food = keyof typeof foodNames;
const menus = {
  pizza: ["tomato", "cheese", "mushroom", "olive"],
  burger: ["patty", "cheese", "lettuce", "tomato"],
  cone: ["pink", "vanilla", "cocoa", "mint", "cherry"],
  cake: ["cream", "strawberry", "kiwi", "banana"],
} satisfies Record<string, Food[]>;
export type Dish = keyof typeof menus;
export type Order = { dish: Dish; recipe: Food[]; options: Food[] };

export function accepts(recipe: readonly Food[], step: number, item: Food) {
  return step < recipe.length && recipe[step] === item;
}

export function createCafeDeck(random = () => Math.random()) {
  const queue: Dish[] = [];
  const previous = new Map<Dish, string>();
  let last: Dish | undefined;
  let pending: Order | undefined;
  function mix<T>(items: T[]) {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }
  function peek(size: number, served: readonly Dish[] = []) {
    if (pending?.recipe.length === size) return pending;
    if (queue.every(dish => served.includes(dish))) {
      queue.push(...mix(Object.keys(menus) as Dish[]));
      if (queue[0] === last) [queue[0], queue[1]] = [queue[1], queue[0]];
    }
    const next = queue.findIndex(dish => !served.includes(dish));
    [queue[0], queue[next]] = [queue[next], queue[0]];
    const dish = queue[0];
    const pool: Food[] = [...menus[dish]];
    const fixed = dish === "cone" ? pool.pop()! : pool.shift()!;
    const choices = mix(pool);
    const key = (items: Food[]) => [...items].sort().join(",");
    const layers = choices.slice(0, size - 1);
    if (key(layers) === previous.get(dish) && choices.length >= size)
      layers[0] = choices[size - 1];
    if (dish === "burger") layers.sort((a, b) => (menus.burger as Food[]).indexOf(a) - (menus.burger as Food[]).indexOf(b));
    const recipe = dish === "cone" ? [...layers, fixed] : [fixed, ...layers];
    const extra = choices.find(item => !recipe.includes(item));
    pending = { dish, recipe, options: mix(extra ? [...recipe, extra] : [...recipe]) };
    return pending;
  }
  // Фиксируем заказ один раз после монтирования, включая StrictMode.
  function commit(order: Order) {
    if (order !== pending) return;
    last = queue.shift();
    previous.set(order.dish, (order.dish === "cone" ? order.recipe.slice(0, -1) : order.recipe.slice(1)).sort().join(","));
    pending = undefined;
  }
  return { peek, commit };
}
export const cafeDeck = createCafeDeck();

export function shiftLength({ toddler, senior }: { toddler?: boolean; senior: boolean }) {
  return toddler ? 1 : senior ? 3 : 2;
}
