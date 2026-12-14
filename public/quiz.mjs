export function answer(choices,n,value){
  choices[n] ??= value
}
export function score(items,choices){
  if(items.some(q=>choices[q.n] == null)) return null
  const wrong=items.filter(q=>choices[q.n]!==q.key).map(q=>q.n)
  return {percent:Math.round(100*(items.length-wrong.length)/items.length),wrong}
}
