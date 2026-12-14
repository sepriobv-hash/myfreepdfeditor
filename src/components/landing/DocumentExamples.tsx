import { ArrowRight } from "lucide-react";
import { getLocalizedPath, type SupportedLocale } from "@/lib/localePaths";
import { copy } from "@/lib/documents/copy";
import { labels } from "@/lib/documents/labels";
import { tasks, taskSlugs } from "@/lib/documents/tasks";
import { TaskDiagram } from "../tools/TaskDiagram";
import s from "./home.module.css";

export function DocumentExamples({ locale }: { locale: SupportedLocale }) {
  return (
    <section
      id="examples"
      className={s.examples}
      aria-labelledby="example-tasks"
    >
      <h2 className="site-title" id="example-tasks">
        {labels[locale].heading}
      </h2>
      <div>
        {tasks.map((key) => {
          const { shortTitle, useCase } = copy[locale][key];
          return (
            <article key={key}>
              <TaskDiagram task={key} />
              <div>
                <h3>
                  <a href={getLocalizedPath(locale, "/" + taskSlugs[key])}>
                    {shortTitle}
                    <ArrowRight size={20} aria-hidden />
                  </a>
                </h3>
                <p>{useCase}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
