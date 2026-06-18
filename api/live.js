bash

mkdir -p /home/claude/api
cat > /home/claude/api/live.js << 'EOF'
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  
  const results = {};

  // QLD 가격 + RSI
  try {
    const r = await fetch('https://query1.finance.yahoo.com/v8/finance/chart/QLD?interval=1d&range=30d', {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    const d = await r.json();
    const closes = d.chart.result[0].indicators.quote[0].close.filter(Boolean);
    results.price = closes[closes.length - 1];
    
    // RSI 계산
    let gains = 0, losses = 0;
    const period = 14;
    for (let i = closes.length - period; i < closes.length; i++) {
      const diff = closes[i] - closes[i-1];
      if (diff > 0) gains += diff; else losses += Math.abs(diff);
    }
    const avgG = gains / period, avgL = losses / period;
    results.rsi = avgL === 0 ? 100 : Math.round((100 - 100 / (1 + avgG/avgL)) * 100) / 100;
  } catch(e) { results.priceError = e.message; }

  // 환율
  try {
    const today = new Date().toISOString().slice(0,10).replace(/-/g,'');
    const r = await fetch(`https://www.koreaexim.go.kr/site/program/financial/exchangeJSON?authkey=DEMO&searchdate=${today}&data=AP01`);
    const d = await r.json();
    const usd = d.find(x => x.cur_unit === 'USD');
    if (usd) results.fx = parseFloat(usd.deal_bas_r.replace(/,/g,''));
  } catch(e) { results.fxError = e.message; }

  res.json(results);
}
EOF
echo "done"
출력

done

live.js outputs로 복사

스크립트
