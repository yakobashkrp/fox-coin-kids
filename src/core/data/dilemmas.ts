import type { Cue } from "./script";

type StoryCue = Exclude<Cue, "shop_count" | "shop_change">;
type Choice = {
  icon: string;
  price: number;
  reply: StoryCue;
  effect?: "deposit" | "gift" | "food" | "umbrella";
};
type Dilemma = { icon: string; question: StoryCue; choices: [Choice, Choice] };

export const dilemmas: Dilemma[] = [
  { icon: "🌧️", question: "rain", choices: [
    { icon: "🧵", price: 2, reply: "rain_fix", effect: "umbrella" },
    { icon: "☂️", price: 5, reply: "rain_buy", effect: "umbrella" },
  ] },
  { icon: "🫧", question: "bubbles", choices: [
    { icon: "🫧", price: 2, reply: "bubbles_buy" },
    { icon: "🐷", price: 2, reply: "bubbles_save", effect: "deposit" },
  ] },
  { icon: "🐰", question: "friend", choices: [
    { icon: "🎟️", price: 2, reply: "friend_help", effect: "gift" },
    { icon: "⚽", price: 0, reply: "friend_play" },
  ] },
  { icon: "🍽️", question: "lunch", choices: [
    { icon: "🍲", price: 2, reply: "lunch_soup", effect: "food" },
    { icon: "🎈", price: 1, reply: "lunch_balloon" },
  ] },
  { icon: "📚", question: "book", choices: [
    { icon: "📖", price: 3, reply: "book_buy" },
    { icon: "🏫", price: 0, reply: "book_borrow" },
  ] },
  { icon: "🎂", question: "birthday", choices: [
    { icon: "🎨", price: 0, reply: "birthday_draw" },
    { icon: "💌", price: 2, reply: "birthday_card" },
  ] },
  { icon: "☀️", question: "thirst", choices: [
    { icon: "🧃", price: 2, reply: "thirst_juice" },
    { icon: "🚰", price: 0, reply: "thirst_water" },
  ] },
  { icon: "🍎", question: "picnic", choices: [
    { icon: "🍎", price: 1, reply: "picnic_apple", effect: "food" },
    { icon: "🥧", price: 3, reply: "picnic_pie", effect: "food" },
  ] },
  { icon: "🪁", question: "kite", choices: [
    { icon: "✂️", price: 1, reply: "kite_make" },
    { icon: "🪁", price: 4, reply: "kite_buy" },
  ] },
  { icon: "🎡", question: "fair", choices: [
    { icon: "🐷", price: 1, reply: "fair_save", effect: "deposit" },
    { icon: "🎠", price: 1, reply: "fair_ride" },
  ] },
];
