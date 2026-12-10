import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, ImageOff, MapPin, X } from 'lucide-react';
import './CityAttractions.css';

type Attraction = {
  id: string;
  name: string;
  ratingLabel: string;
  basis: string;
  city?: string;
  year?: number;
  coordinateLevel?: string;
  coordinateLabel?: string;
  dataUpdated?: string;
  source?: string | null;
  image?: { url: string; pageUrl: string; caption?: string };
};

type Dataset = { revision: string; cities: Record<string, Attraction[]> };

const pageSize = 8;
const project = 'https://github.com/marksui/China-Travel-Map';

function AttractionImage({ item }: { item: Attraction }) {
  const [failed, setFailed] = useState(false);
  const src = item.image?.url.split('/').map(encodeURIComponent).join('/');
  return src && !failed ? (
    <img src={`https://marksui.github.io/China-Travel-Map/${src}`} alt={item.name}
      loading="lazy" onError={() => setFailed(true)} />
  ) : (
    <span className="attraction-no-image"><ImageOff size={21} aria-hidden="true" />暂无可用图片</span>
  );
}

function AttractionDetail({ item, city, revision, onClose }: {
  item: Attraction; city: string; revision: string; onClose: () => void;
}) {
  const close = useRef<HTMLButtonElement>(null);
  const closeHandler = useRef(onClose);
  closeHandler.current = onClose;
  useEffect(() => {
    close.current?.focus({preventScroll: true});
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopImmediatePropagation();
      event.preventDefault();
      closeHandler.current();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  return createPortal(
    <aside className="attraction-detail" aria-label={item.name + '景点详情'}>
      <div className="attraction-detail-scroll">
        <header className="attraction-detail-top">
          <span><MapPin size={15} />{city} · 景点档案</span>
          <button ref={close} type="button" aria-label="关闭景点详情" onClick={onClose}><X size={18} /></button>
        </header>
        <div className="attraction-detail-image"><AttractionImage item={item} key={item.id} /></div>
        <div className="attraction-detail-body">
          <span className="city-card-region">{item.ratingLabel}</span>
          <h2>{item.name}</h2>
          <p>{item.basis}</p>
          <dl>
            <dt>所属城市</dt><dd>{city}</dd>
            {item.city && item.city !== city && <><dt>原始归属</dt><dd>{item.city}</dd></>}
            {item.year && <><dt>评级年份</dt><dd>{item.year} 年</dd></>}
            {item.coordinateLabel && <><dt>项目位置标注</dt><dd>{item.coordinateLabel}（{item.coordinateLevel}级）</dd></>}
            {item.dataUpdated && <><dt>资料版本</dt><dd>{item.dataUpdated}</dd></>}
          </dl>
          <div className="attraction-detail-links">
            {item.source && <a href={item.source} target="_blank" rel="noreferrer">查阅评级来源 <ArrowUpRight size={14} /></a>}
            <a href={`${project}/tree/${revision}/data`} target="_blank" rel="noreferrer">China Travel Map 数据 <ArrowUpRight size={14} /></a>
            {item.image && <a href={item.image.pageUrl} target="_blank" rel="noreferrer">{item.image.caption ?? '查看图片出处'} <ArrowUpRight size={14} /></a>}
          </div>
        </div>
      </div>
    </aside>, document.body,
  );
}

export default function CityAttractions({ code, city }: {code: string; city: string}) {
  const [expanded, setExpanded] = useState(false);
  const [dataset, setDataset] = useState<Dataset>();
  const [failed, setFailed] = useState(false);
  const [shown, setShown] = useState(pageSize);
  const [selected, setSelected] = useState<Attraction>();
  const firstBatch = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const chosen = useRef<HTMLButtonElement>(null);
  const rows = dataset?.cities[code] ?? [];

  async function load() {
    setFailed(false);
    try {
      setDataset((await import('./attractions.json')).default);
    } catch {
      setFailed(true);
    }
  }

  function toggle() {
    setExpanded(!expanded);
    if (expanded) {
      setSelected(undefined);
      setShown(pageSize);
    } else if (!dataset) {
      void load();
    }
  }

  useEffect(() => {
    if (!expanded || !dataset) return;
    firstBatch.current?.scrollIntoView({block: 'nearest', behavior: 'instant'});
  }, [expanded, dataset]);

  function closeDetail() {
    setSelected(undefined);
    (chosen.current ?? trigger.current)?.focus({preventScroll: true});
  }

  return (
    <>
      <button ref={trigger} type="button" className="attractions-toggle"
        aria-expanded={expanded} aria-controls="city-attractions" onClick={toggle}>
        <MapPin size={16} />{expanded ? '收起旅游景点' : '查看旅游景点'}
      </button>
      {expanded && (
        <section id="city-attractions" ref={firstBatch} className="city-attractions" aria-label="旅游景点">
          {failed ? <p>景点资料加载失败。<button type="button" onClick={load}>重试</button></p>
            : !dataset ? <p role="status">正在加载景点…</p>
            : !rows.length ? <p>项目暂未收录可匹配到该城市的景点。</p>
            : (
              <>
                <div className="attractions-heading"><h3>旅游景点</h3><span>{rows.length} 处</span></div>
                <div className="attractions-grid">
                  {rows.slice(0, shown).map((item, index) => (
                    <button key={item.id} type="button" className="attraction-tile"
                      style={{'--tile-delay': `${(index % pageSize) * 55}ms`} as CSSProperties}
                      aria-pressed={selected?.id === item.id}
                      onClick={event => {chosen.current = event.currentTarget; setSelected(item);}}>
                      <div className="attraction-tile-image"><AttractionImage item={item} /></div>
                      <span className="attraction-tile-label"><strong>{item.name}</strong><small>{item.ratingLabel}</small></span>
                    </button>
                  ))}
                </div>
                {shown < rows.length && <button className="attractions-more" type="button" onClick={() => setShown(shown + pageSize)}>查看更多景点</button>}
              </>
            )}
        </section>
      )}
      {selected && dataset && <AttractionDetail key={selected.id} item={selected} city={city} revision={dataset.revision} onClose={closeDetail} />}
    </>
  );
}
