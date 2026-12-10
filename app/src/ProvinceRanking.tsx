import { ArrowUpRight } from 'lucide-react';
import './ProvinceRanking.css';

type Ranking = {
  source: string;
  cities: Record<string, number>;
};

const rankings: Record<string, Ranking> = {
  '320000': {
    source: 'https://static.sse.com.cn/disclosure/bond/announcement/company/c/new/2025-06-27/138515_20250627_CA66.pdf#page=7',
    cities: {
      '320500': 26726.98, '320100': 18500.81, '320200': 16263.29,
      '320600': 12421.9, '320400': 10813.6, '320300': 9537.12,
      '321000': 7809.64, '320900': 7779.2, '321200': 7020.95,
      '321100': 5540.01, '320800': 5413.02, '321300': 4801.85, '320700': 4663.13,
    },
  },
  '330000': {
    source: 'https://www.sfecr.com/upload/file/2025-05/col68/1748398165804.pdf#page=7',
    cities: {
      '330100': 21860.32, '330200': 18147.7, '330300': 9718.85,
      '330600': 8368.6, '330400': 7569.53, '330700': 6925.52,
      '331000': 6656.4, '330500': 4213.4, '330800': 2262.83,
      '330900': 2226.24, '331100': 2181.18,
    },
  },
};

type Props = {
  province: {code: string; regionName: string};
  cities: {code: string; name: string; provinceCode: string}[];
  busy: boolean;
  onSelect: (code: string) => void;
};

const number = new Intl.NumberFormat('zh-CN', {maximumFractionDigits: 2});

export default function ProvinceRanking({province, cities, busy, onSelect}: Props) {
  const ranking: Ranking | undefined = rankings[province.code];
  const rows = cities
    .filter(city => city.provinceCode === province.code && ranking?.cities[city.code] !== undefined)
    .map(city => ({...city, gdp: ranking.cities[city.code]}))
    .sort((a, b) => b.gdp - a.gdp);

  return (
    <section className="province-ranking" aria-label={province.regionName + '市级 GDP 排行'}>
      <header>
        <h2>{province.regionName} · 市级 GDP</h2>
        {rows.length > 0 && <span>2024 年 · 亿元</span>}
      </header>
      {rows.length > 0 ? (
        <>
          <ol>
            {rows.map((city, index) => (
              <li key={city.code}>
                <button type="button" disabled={busy} onClick={() => onSelect(city.code)}>
                  <span className="ranking-place">{index + 1}</span>
                  <span>{city.name}</span>
                  <strong>{number.format(city.gdp)}</strong>
                </button>
              </li>
            ))}
          </ol>
          <a href={ranking.source} target="_blank" rel="noreferrer">
            数据来源 <ArrowUpRight size={12} />
          </a>
        </>
      ) : <p>该省市级 GDP 数据暂未收录。</p>}
    </section>
  );
}
