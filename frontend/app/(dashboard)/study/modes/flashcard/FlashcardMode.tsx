"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";
import type { StudyModeProps } from "../types";
import { shuffle, speak } from "../shared/study-utils";

export default function FlashcardMode({ group }: StudyModeProps) {
  const t = useTranslations("study.cards");
  const reduced = useReducedMotion();
  const [deck, setDeck] = useState(group.wordPool);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [back, setBack] = useState(false);
  const [reverse, setReverse] = useState(false);
  const index = answers.length;
  const card = deck[index];
  const side = back !== reverse ? 1 : 0;
  const lang = group.languages?.[side];
  const text = (side ? card?.translation : card?.term)?.join(" · ") ?? "";
  const repeat = deck.filter((_, i) => answers[i] === false);

  function rate(known: boolean) {
    setAnswers([...answers, known]);
    setBack(false);
  }

  useEffect(() => {
    function keydown(e: KeyboardEvent) {
      if (!card || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      if ((e.target as HTMLElement).closest("input,textarea,select,[contenteditable],[role=dialog]")) return;
      if (e.code === "Space" && !(e.target as HTMLElement).closest("button,a")) {
        setBack(b => !b);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        rate(e.key === "ArrowRight");
      } else return;
      e.preventDefault();
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  });

  const undo = (
    <button disabled={!index} className="text-sm text-slate-600 disabled:opacity-40"
      onClick={() => { setAnswers(answers.slice(0,-1)); setBack(false); }}>
      <i className="fas fa-undo mr-2" />{t("undo")}
    </button>
  );

  if (!card) return (
    <section className="flex flex-col items-center text-center gap-4 py-4" aria-live="polite">
      <Image src="/ruu.png" width={144} height={144} alt="Ruu" />
      <h3 className="text-2xl font-bold">{t("done")}</h3>
      <p>{t("known")} · {index - repeat.length} / {index}</p>
      {repeat.length > 0 && <button className="bg-violet-600 rounded-2xl text-white font-bold px-6 py-3"
        onClick={() => { setDeck(repeat); setAnswers([]); }}>{t("retry", {count: repeat.length})}</button>}
      <button className="text-violet-700 font-bold" onClick={() => {
        setDeck(group.isSong ? group.wordPool : shuffle(group.wordPool));
        setAnswers([]);
      }}>{t(group.isSong ? "restart" : "shuffle")}</button>
      {undo}
    </section>
  );

  return (
    <section className="ruu-cards w-full max-w-md">
      <aside className="ruu-guide">
        <Image src="/ruu-guide.png" width={175} height={175} alt="Ruu" />
        <p>{t(back ? "rate" : "hint")}</p>
      </aside>
      <div className="flex items-center gap-3 text-sm font-semibold">
        <span>{index + 1} / {deck.length}</span>
        <div className="flex-1 bg-violet-100 rounded-full h-2">
          <div className="bg-violet-500 rounded-full h-full" style={{ width: ((index + 1) / deck.length * 100) + "%" }} />
        </div>
        <button aria-label={t("swap")} title={t("swap")} aria-pressed={reverse} className="p-2 text-violet-700"
          onClick={() => { setReverse(!reverse); setBack(false); }}>
          <i className="fas fa-exchange-alt" />
        </button>
      </div>
      <div className="relative my-4 [perspective:1000px]">
        <motion.div key={index} drag="x" dragConstraints={{left:0,right:0}} dragElastic={0.24}
          dragMomentum={false} style={{touchAction:"pan-y"}}
          onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 75) rate(info.offset.x > 0); }}
          className="ruu-stack rounded-3xl">
          <button type="button" onClick={() => setBack(!back)}
            className="grid grid-cols-1 w-full min-h-56 sm:min-h-72 rounded-3xl [perspective:1000px]">
            {[false,true].map(face => {
              const s = face !== reverse ? 1 : 0;
              return (
                <motion.span key={String(face)} aria-hidden={face !== back}
                  initial={false}
                  animate={{ rotateY: face === back ? 0 : face ? -180 : 180 }}
                  transition={{ duration: reduced ? 0 : 0.32 }}
                  style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
                  className={`col-start-1 row-start-1 flex flex-col items-center justify-between gap-5 w-full min-w-0 rounded-3xl p-6 ${face ? "ruu-back" : "ruu-front"}`}>
                  <span className="text-xs uppercase font-bold tracking-widest">{group.languages?.[s] || t(s ? "translation" : "term")}</span>
                  <span lang={group.languages?.[s]} className="text-3xl font-bold w-full [overflow-wrap:anywhere]">{(s ? card.translation : card.term).join(" · ")}</span>
                  {face && card.note && <span className="text-sm break-all">{card.note}</span>}
                  <span className="text-sm"><i className="fas fa-sync-alt mr-2" />{t("flip")}</span>
                </motion.span>
              );
            })}
          </button>
        </motion.div>
        <button aria-label={t("listen")} className="absolute top-3 right-3 rounded-full w-11 h-11 ruu-speaker"
          onClick={() => speak(text, lang)}><i className="fas fa-volume-up" /></button>
      </div>
      <div className="grid grid-cols-2 gap-3 mt-7 mb-4 font-bold">
        <button className="rounded-2xl py-3 ruu-review active:translate-y-1" onClick={() => rate(false)}>← {t("again")}</button>
        <button className="rounded-2xl py-3 ruu-known active:translate-y-1" onClick={() => rate(true)}>{t("known")} →</button>
      </div>
      <div className="flex justify-center">{undo}</div>
    </section>
  );
}
