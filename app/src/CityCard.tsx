import { ArrowUpRight, X } from 'lucide-react';
import { TactileGlassFx } from 'tactile-glass-ui';
import CityAttractions from './CityAttractions';
import provinceData from './provinceData.json';
import './CityCard.css';
import './CardEntranceGlow.css';

type Observation = (typeof provinceData)[keyof typeof provinceData][number];

type CityCardProps = {
  code: string;
  name: string;
  province?: string;
  poster?: { url: string; kind: string };
  onClose: () => void;
};

const metrics = ['国际旅游外汇收入', '地区生产总值'];

export default function CityCard({ code, name, province, poster, onClose }: CityCardProps) {
  const observations: Observation[] = provinceData[province as keyof typeof provinceData] ?? [];
  const latest = metrics.map(label => ({
    label,
    observation: observations
      .filter(item => item.label === label)
      .reduce<Observation | undefined>((current, item) => (
        !current || item.year > current.year ? item : current
      ), undefined),
  }));

  return (
    <TactileGlassFx
      className="city-card-surface"
      dispersion={0}
      sheen={12}
      rim={18}
      fluidBrightness={0}
      hoverBrightness={0}
      clickShockwave={false}
    >
      <button type="button" className="city-card-close" aria-label="关闭城市卡片" onClick={onClose}>
        <X size={16} />
      </button>
      <div className="city-card-scroll">
        {poster && (
          <div className="city-card-art">
            <img src={poster.url} alt={name + '文化海报'} />
          </div>
        )}
        <div className="city-card-hero">
          {!poster && (
            <div className="city-card-type-cover" aria-hidden="true">
              <span>{province && province !== name ? province : '山河之间'}</span>
              <strong>{name}</strong>
              <small>CITY ATLAS</small>
            </div>
          )}
        </div>
        <div className="city-card-content">
          <header>
            {province && province !== name && <span className="city-card-region">{province}</span>}
            <h2>{name}</h2>
            <p className="city-card-status">{province === name ? '数据按省级口径发布' : '市级统计暂缺'}</p>
          </header>
          <section className="city-card-stats" aria-label="省级旅游与经济数据">
            <h3>{province ? province + ' · 省级参考' : '省级参考'}</h3>
            <dl>
              {latest.map(({ label, observation }) => (
                <div key={label} className="city-card-metric">
                  <dt>{label}{observation && <small>{observation.year} 年</small>}</dt>
                  <dd>{observation?.value ?? '—'}{observation && <span>{observation.unit}</span>}</dd>
                  {!observation && <small>暂无数据</small>}
                </div>
              ))}
            </dl>
          </section>
          <CityAttractions code={code} city={name} />
          <details className="city-card-source">
            <summary>查看数据来源</summary>
            <a href="https://github.com/long-yj/china-tourism-gdp-analysis" target="_blank" rel="noreferrer">
              China Tourism &amp; GDP Analysis <ArrowUpRight size={13} />
            </a>
            {latest.map(({ label, observation }) => observation && (
              <p key={label}>{observation.file}<br />{observation.sheet} · {observation.cell}</p>
            ))}
            {poster && (
              <p>{poster.kind === 'repository-example'
                ? '海报来自 Regional Culture Poster 项目示例，仅供本地预览。'
                : '海报为 AI 创作的城市文化意象。'}</p>
            )}
          </details>
        </div>
      </div>
    </TactileGlassFx>
  );
}
