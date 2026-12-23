// Feste Ranglisten der größten Unternehmen (Börsenwert in Mrd. US-Dollar) mit Stand RANK_DATE.
// Kurse und Tagesveränderung kommen live von Yahoo Finance, der Börsenwert hier ist der Stand vom Datum unten.
// Zum Aktualisieren: Reihenfolge und Werte anpassen (Symbole im Yahoo-Format).
export const RANK_DATE = '2026-12-23';
const t = s => s.trim().split('\n').map(l => { const [s, n, c] = l.split('|').map(x => x.trim()); return [s, n, Number(c)]; });

export const USA = t(`
AAPL|Apple|4963
GOOG|Alphabet (Google)|3516
MSFT|Microsoft|3407
NVDA|NVIDIA|3238
AMZN|Amazon|2950
SPCX|SpaceX|2041
META|Meta Platforms|1871
AVGO|Broadcom|1860
ANT|Anthropic|1842
TSLA|Tesla|1550
BRK-B|Berkshire Hathaway|1241
LLY|Eli Lilly|1177
WMT|Walmart|973
MU|Micron Technology|875
V|Visa|818
JPM|JPMorgan Chase|817
AMD|AMD|787
XOM|Exxon Mobil|647
JNJ|Johnson & Johnson|612
MA|Mastercard|584
CSCO|Cisco|515
ABBV|AbbVie|509
PLTR|Palantir|496
COST|Costco|465
CVX|Chevron|406
PANW|Palo Alto Networks|405
PG|Procter & Gamble|403
KO|Coca-Cola|401
ORCL|Oracle|371
GE|General Electric|360
MRK|Merck|336
HD|Home Depot|330
BAC|Bank of America|321
UNH|UnitedHealth|308
INTC|Intel|302
ANET|Arista Networks|286
PM|Philip Morris International|284
RTX|RTX|279
TXN|Texas Instruments|267
TMO|Thermo Fisher Scientific|266
IBM|IBM|265
CAT|Caterpillar|263
MS|Morgan Stanley|261
CRWD|CrowdStrike|261
NFLX|Netflix|260
AMGN|Amgen|253
AMAT|Applied Materials|236
WFC|Wells Fargo|235
GS|Goldman Sachs|234
DIS|Walt Disney|226
`);

export const CHINA = t(`
601939.SS|China Construction Bank|457
0700.HK|Tencent|401
688825.SS|CXMT|393
601288.SS|Agricultural Bank of China|392
1398.HK|ICBC|360
601988.SS|Bank of China|331
600519.SS|Kweichow Moutai|286
0857.HK|PetroChina|227
0941.HK|China Mobile|220
BABA|Alibaba|211
3968.HK|China Merchants Bank|172
601088.SS|China Shenhua Energy|169
601318.SS|Ping An Insurance|148
601628.SS|China Life Insurance|146
300750.SZ|CATL|145
0883.HK|CNOOC|134
PDD|PDD Holdings|127
601328.SS|Bank of Communications|116
600900.SS|China Yangtze Power|112
601138.SS|Foxconn Industrial Internet|108
600028.SS|Sinopec|106
000333.SZ|Midea|106
601658.SS|Postal Savings Bank of China|102
002594.SZ|BYD|102
601899.SS|Zijin Mining|99
688256.SS|Cambricon Technologies|84
1810.HK|Xiaomi|80
601998.SS|CITIC Bank|79
2359.HK|WuXi AppTec|77
9633.HK|Nongfu Spring|70
NTES|NetEase|70
300308.SZ|Zhongji Innolight|66
601166.SS|Industrial Bank|63
600030.SS|CITIC Securities|59
3690.HK|Meituan|56
002371.SZ|NAURA Technology|56
002475.SZ|Luxshare Precision|54
600000.SS|Shanghai Pudong Development Bank|54
0728.HK|China Telecom|52
002415.SZ|Hikvision|50
0267.HK|CITIC Limited|49
0981.HK|SMIC|49
2328.HK|PICC Property and Casualty|48
601319.SS|PICC Group|48
601601.SS|China Pacific Insurance|45
000858.SZ|Wuliangye Yibin|44
600276.SS|Jiangsu Hengrui Medicine|44
300059.SZ|East Money Information|42
600150.SS|China State Shipbuilding|41
601211.SS|Guotai Junan Securities|40
`);
