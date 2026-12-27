import { useState } from "react";
import MarkdownContent from "../components/MarkdownContent";
import "./Preview.css";

const examples = [
  ["Python", "How do I remove duplicates and keep the original order?",
    "Use **dict.fromkeys** to keep the first occurrence of each value.\n\n```python\nskills = ['Python', 'SQL', 'Python', 'React']\nunique = list(dict.fromkeys(skills))\nprint(unique)\n```\nThe result is `['Python', 'SQL', 'React']`."],
  ["JavaScript", "How can I count completed tasks?",
    "Filter the list by the **done** field, then read its length.\n\n```javascript\nconst tasks = [{ done: true }, { done: false }]\nconst count = tasks.filter(task => task.done).length\nconsole.log(count) // 1\n```"],
  ["SQL", "Which products sold the most units?",
    "Group sales by product and sort by total quantity.\n\n```sql\nSELECT product, SUM(quantity) AS units\nFROM sales\nGROUP BY product\nORDER BY units DESC\nLIMIT 5;\n```"]
];

export default function Preview() {
  const [index, select] = useState(0);
  return <main className="preview-page">
    <div className="preview-wrap">
      <header><strong>Rishi AI Pro</strong><span>Preview</span></header>
      <img src="/chatbot.png" alt="" width="84" height="84" />
      <h1>Explore a coding example</h1>
      <p>These are saved examples. Sign-in and live AI chat are not available yet.</p>
      <nav aria-label="Choose language">{examples.map(([label], i) =>
        <button key={label} aria-pressed={i === index} onClick={() => select(i)}>{label}</button>)}</nav>
      <article key={index}>
        <h2>{examples[index][1]}</h2>
        <MarkdownContent content={examples[index][2]} />
      </article>
    </div>
  </main>;
}
