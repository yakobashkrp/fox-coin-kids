import { useState } from "react";
import { useGame } from "../../core/store";
import type { ChildProfile } from "../../core/data/types";
import { PicturePad } from "../ui/PicturePad";

export function ProfileLock({ child }: { child: ChildProfile }) {
  const setLock = useGame(s => s.setLock);
  const [draft, edit] = useState<string[] | null>(null);
  return <div className="grid gap-3 my-2">
    <label>Защита
      <select aria-label="Защита профиля" value={draft ? "picture" : child.lockMode}
        onChange={event => {
          const mode = event.target.value;
          if (mode === "picture") edit([]);
          else {
            edit(null);
            setLock(mode === "parent" ? "parent" : "none");
          }
        }}>
        <option value="none">Без замка</option>
        <option value="picture">Три картинки</option>
        <option value="parent">Только с родителем</option>
      </select>
    </label>
    {draft ? <>
      <p>Выберите три картинки по порядку. Третья сохранит код для «{child.name}».</p>
      <PicturePad pin={draft} press={icon => {
        const next = [...draft, icon];
        if (next.length < 3) edit(next);
        else {
          setLock("picture", next);
          edit(null);
        }
      }} />
      <button onClick={() => edit(null)}>Отменить ввод</button>
    </> : child.lockMode === "picture" && <>
      <p>Код для «{child.name}» <b className="text-2xl">{child.picturePin?.join(" ")}</b></p>
      <button onClick={() => edit([])}>Изменить код</button>
      <button onClick={() => setLock("none")}>Сбросить код и снять замок</button>
    </>}
  </div>;
}
