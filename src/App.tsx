

import { useEffect, useMemo, useState } from "react";
import { generateClient } from "aws-amplify/data";
import type { Schema } from "../amplify/data/resource"; // your generated Schema type

const client = generateClient<Schema>();

type ByCategory = Record<string, { count: number; sum: number }>;

function useExpenseAggregates() {
  const [items, setItems] = useState<Array<Schema["Expense"]["type"]>>([]);

  useEffect(() => {
    // Realtime query (updates when data changes)
    const sub = client.models.Expense.observeQuery({
      // optional: add filter to limit what you pull down
      // filter: { createdAt: { ge: "2025-12-01T00:00:00.000Z" } },
    }).subscribe({
      next: ({ items }) => setItems(items),
      error: (err) => console.error(err),
    });

    return () => sub.unsubscribe();
  }, []);

  const aggregates = useMemo(() => {
    const byCategory: ByCategory = {};
    let totalSum = 0;

    for (const e of items) {
      const cat = e.category ?? 0/* "Uncategorized" */;
      const amt = Number(e.amount ?? 0);

      totalSum += amt;

      if (!byCategory[cat]) byCategory[cat] = { count: 0, sum: 0 };
      byCategory[cat].count += 1;
      byCategory[cat].sum += amt;
    }

    return { totalSum, byCategory, totalCount: items.length };
  }, [items]);

  return aggregates;
}

function App() {
  const { totalSum, totalCount, byCategory } = useExpenseAggregates();


  

  return (
    <main>
      <div>
      <h2>Total: {totalSum.toFixed(2)} ({totalCount} items)</h2>

      <ul>
        {Object.entries(byCategory).map(([cat, v]) => (
          <li key={cat}>
            {cat}: {v.sum.toFixed(2)} ({v.count})
          </li>
        ))}
      </ul>
    </div>
    </main>
  );
}

export default App;
