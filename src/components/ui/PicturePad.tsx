import { pictures } from "../../core/store/locks";

export function PicturePad({ pin, press, disabled = false }: {
  pin: string[];
  press: (icon: string) => void;
  disabled?: boolean;
}) {
  return <>
    <div className="flex justify-center gap-4 text-3xl" aria-label="Выбранные картинки">
      {[0, 1, 2].map(i => <span className="grid place-items-center size-12 rounded-full bg-amber-100"
        key={i}>{pin[i] ?? "·"}</span>)}
    </div>
    <div className="picture-pad grid grid-cols-3 gap-4">
      {Object.entries(pictures).map(([icon, name]) =>
        <button type="button" className="focus:outline-none" key={icon} aria-label={name}
          disabled={disabled} onClick={() => press(icon)}>{icon}</button>)}
    </div>
  </>;
}
