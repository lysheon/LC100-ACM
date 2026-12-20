var maxProfit = function(prices) {
  let minPrice = Infinity; // 到当前为止的最低价格
  let best = 0;            // 到当前为止的最大利润
  for (const p of prices) {
    if (p < minPrice) minPrice = p;
    else if (p - minPrice > best) best = p - minPrice;
  }
  return best;
};
