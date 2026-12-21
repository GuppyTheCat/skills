---
name: russian-prose
description: >-
  Natural Russian prose. Use when writing, editing or reviewing any Russian
  text in any repository: notes, replies, README, commits, PRs, MRs.
---

# Russian prose

Russian written by an agent should read as written by a native speaker. The usual failure is telegraph style and English glue inside Russian sentences, not officialese.

## Check before handing text back

Check Markdown files and drafts of commit messages, PR and MR descriptions with the script from any directory:

```bash
python3 <skill directory>/scripts/russian_prose_check.py FILE.md [FILE.md ...]
```

Save a draft to a temporary Markdown file, check it, then delete the file. Short chat replies skip the script: reread them against patterns 1–14.

Fix every hit unless it is a quote the user dictated. The script covers patterns 1–8. Reread the text for 9–14 yourself.

## Patterns

Numbers are stable ids shared with the script.

### Caught by the script

1. **Dash.** Keep the em dash, the en dash and the spaced hyphen out of prose. End the sentence, use a comma, or add the verb the dash stood for.

   | Before | After |
   | --- | --- |
   | «Сервер на порту 8080 — тишина.» | «На порту 8080 сервер не отвечает.» |
   | «Вместо неё — второй remote в Origin.» | «Вместо неё добавим в Origin второй remote.» |

2. **Telegraph symbols.** Symbols such as +, →, =, ≠ and × between words turn prose into a telegram. Write the sentence with a verb. Arrows are fine inside code and UI paths.

   | Before | After |
   | --- | --- |
   | «Лог + метрика + алерт в канал» | «Служба пишет лог, отправляет метрику и шлёт алерт в канал.» |
   | «Ошибка → откат, альтернатива ручной правке.» | «При ошибке скрипт сам откатывает релиз вместо ручной правки.» |

3. **Slash lists.** Join the items with commas and the conjunction you mean.

   | Before | After |
   | --- | --- |
   | «Сборка / тесты / деплой» | «Сборка, тесты и деплой» |

4. **Latin words in a Russian sentence.** Descriptive text is Russian. English stays only in code, URLs, proper nouns, schema keys, UI quotes, and intentionally bilingual UI strings or template headings. Section keys, commands, config names, and repository or project identifiers such as `billing-api` and `user_id` go in backticks. One established term per sentence is fine:

   - «настроить retry»

   | Before | After |
   | --- | --- |
   | «Сделал quick fix, нужен follow-up» | «Исправил на скорую руку, потом нужно доделать.» |
   | «Проверил edge cases в happy path» | «Проверил граничные случаи в основном сценарии.» |
   | «вне scope» | «в задачу не входит» |
   | «Скоуп» | «Охват» |

5. **Calques.** English idioms translated word for word.

   | Before | After |
   | --- | --- |
   | «Реальная причина: …» | «Причина оказалась простой: …» |
   | «Здесь фокус — кэширование ответов» | «Этот раздел про кэширование ответов.» |
   | «Имеет смысл, когда…» | «Нужен, когда…» |
   | «ок» | «в порядке», «работает», «годится» |

   Rephrase these as well:

   - «по сути», «играет роль», «на основе того, что», «в порядке, чтобы», «делает X легче»

6. **Officialese.** Replace these with plain verbs and words:

   - «является», «осуществлять», «данный», «вышеуказанный», «в рамках», «с целью», «важно отметить», «стоит подчеркнуть»

   | Before | After |
   | --- | --- |
   | «Необходимо осуществить обновление документации» | «Нужно обновить документацию» |

7. **Bold.** At most one bold fragment per paragraph or list item. Bold the one thing the reader must not miss.

8. **Parenthetical asides.** At most one per sentence. An aside that carries a fact becomes its own sentence. An aside that carries nothing is deleted.

   | Before | After |
   | --- | --- |
   | «Перед релизом прогоняем миграции (на стенде они ещё не проверялись).» | «Перед релизом прогоняем миграции. На стенде их ещё не проверяли.» |

### Judgment

9. **Fragments without a verb.** Short inventory lines still need a verb.

   | Before | After |
   | --- | --- |
   | «Ответ длинный: в логе без хвоста.» | «Ответ длинный, поэтому лог обрезал его конец.» |

10. **Hedges and agent notes to self.** Write only the caveats the user stated. Keep notes about the agent's future work out of the text body. Delete all of these:

    - «сервис не запустился (или упал сразу после старта)»
    - «Переменная называется `API_TOKEN` или `AUTH_TOKEN`, имя может отличаться, проверить конфиг или код»
    - «Добавить пример в `README`, когда появится схема базы»

11. **Domain terms.** Use the term people in the field use, not a translation. When unsure, search before writing.

    | Before | After |
    | --- | --- |
    | «гонка условий» | «состояние гонки» |
    | «фиксация изменений» | «коммит» |

12. **Semicolon chains.** A semicolon only joins parallel items of one kind. Otherwise split into sentences. A good use:

    - «Не коммитить секреты; не пушить в защищённую ветку; не менять миграции задним числом»

13. **English rhythm.** Passive everywhere, long noun stacks, every sentence starting the same way:

    - «Это позволяет…», «Это обеспечивает…»

    | Before | After |
    | --- | --- |
    | «Файл был создан агентом» | «Агент создал файл» |

14. **One register per text.** Neutral by default. The imperative second person is fine in a personal how-to, but then the whole text uses it. An acceptable how-to line:

    - «Запусти миграции, потом перезапусти воркер»

## The letter ё

Write it wherever the word has it:

- «ещё», «всё», «её», «вперёд»
