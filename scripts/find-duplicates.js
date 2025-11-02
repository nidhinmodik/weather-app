function compositeKey(i) {
  return `${i.name ?? i.city ?? 'place'}_${i.lat}_${i.lon}`;
}

function findDuplicates(items) {
  const keys = items.map(compositeKey);
  const duplicates = keys.filter((k, idx, arr) => arr.indexOf(k) !== idx);
  const uniqueDuplicates = [...new Set(duplicates)];
  const deduped = Array.from(new Map(items.map(item => [compositeKey(item), item])).values());
  return { uniqueDuplicates, deduped };
}

// Example usage (replace `items` with your data)
// const { uniqueDuplicates, deduped } = findDuplicates(items);
// console.log('duplicates:', uniqueDuplicates);
// console.log('deduped length:', deduped.length);