import React, { useMemo, useState } from 'react';

type Tab = 'dashboard' | 'scan' | 'anatomy' | 'forecast' | 'alerts';

interface Parasite {
  id: string;
  name: string;
  group: 'Trematode' | 'Cestode' | 'Nematode' | 'Acanthocephalan';
  prevalence: number; // %
  intensity: number; // mean worms/fish
  site: string;
  zoonotic: boolean;
  risk: 'High' | 'Medium' | 'Low';
}

const PARASITES: Parasite[] = [
  { id: 'neo', name: 'Neoechinorhynchus rutili', group: 'Acanthocephalan', prevalence: 72, intensity: 8.4, site: 'Intestine', zoonotic: false, risk: 'High' },
  { id: 'clin', name: 'Clinostomum metacercariae', group: 'Trematode', prevalence: 58, intensity: 14.2, site: 'Operculum', zoonotic: true, risk: 'High' },
  { id: 'cestX', name: 'Bothriocephalus sp.', group: 'Cestode', prevalence: 34, intensity: 3.1, site: 'Intestine', zoonotic: false, risk: 'Medium' },
  { id: 'cama', name: 'Camallanus sp.', group: 'Nematode', prevalence: 27, intensity: 2.6, site: 'Stomach', zoonotic: false, risk: 'Medium' },
  { id: 'diplo', name: 'Diplostomum metacercariae', group: 'Trematode', prevalence: 41, intensity: 6.9, site: 'Eye lens', zoonotic: true, risk: 'High' },
  { id: 'contra', name: 'Contracaecum larvae', group: 'Nematode', prevalence: 19, intensity: 1.8, site: 'Body cavity', zoonotic: true, risk: 'Medium' },
];

const HOSTS = ['Oreochromis niloticus (Nile tilapia)', 'Clarias gariepinus (Catfish)', 'Heterotis niloticus', 'Lates niloticus (Nile perch)'];

const SITES = [
  { id: 'eye', label: 'Eye lens', x: 78, y: 30 },
  { id: 'oper', label: 'Operculum', x: 60, y: 42 },
  { id: 'gill', label: 'Gills', x: 56, y: 55 },
  { id: 'stom', label: 'Stomach', x: 42, y: 50 },
  { id: 'int', label: 'Intestine', x: 30, y: 58 },
  { id: 'body', label: 'Body cavity', x: 38, y: 40 },
  { id: 'fin', label: 'Fins/Skin', x: 12, y: 48 },
];

const SEASONS = ['Dry (Nov-Mar)', 'Early Rains (Apr-Jun)', 'Peak Rains (Jul-Sep)', 'Late Rains (Oct)'];
const forecastData: Record<string, number[]> = {
  Trematode: [38, 52, 71, 60],
  Acanthocephalan: [72, 55, 40, 58],
  Nematode: [22, 28, 35, 30],
  Cestode: [30, 34, 41, 36],
};

const COLORS = {
  bg: '#06141b',
  panel: '#0d2430',
  panel2: '#133040',
  accent: '#27c4a8',
  accent2: '#2f9bd8',
  warn: '#ef6c5a',
  text: '#e6f1f3',
  sub: '#8fb0b8',
  line: '#1d4356',
};

function riskColor(r: string) {
  return r === 'High' ? COLORS.warn : r === 'Medium' ? '#e6b84f' : COLORS.accent;
}

export default function App() {
  const [tab, setTab] = useState<Tab>('dashboard');

  return (
    <div style={{ minHeight: '100vh', background: COLORS.bg, color: COLORS.text, fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif' }}>
      <style>{`
        * { box-sizing: border-box; }
        button { font-family: inherit; cursor: pointer; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
        .bar { transition: height .5s ease; }
      `}</style>

      <header style={{ borderBottom: `1px solid ${COLORS.line}`, padding: '16px 22px', display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
        <div style={{ fontSize: 26 }}>\u00a0</div>
        <div style={{ width: 40, height: 40, borderRadius: 10, background: `linear-gradient(135deg, ${COLORS.accent}, ${COLORS.accent2})`, display: 'grid', placeItems: 'center', fontSize: 22 }}>\uD83D\uDC1F</div>
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ fontWeight: 800, fontSize: 19, letterSpacing: 0.3 }}>FishParasiteScan</div>
          <div style={{ fontSize: 12, color: COLORS.sub }}>AI-Powered Parasite Surveillance for Tropical Aquaculture</div>
        </div>
        <div style={{ fontSize: 12, color: COLORS.sub, textAlign: 'right' }}>
          Lake Site: <b style={{ color: COLORS.text }}>Kainji Reservoir, NG</b><br />
          Overall prevalence <b style={{ color: COLORS.warn }}>59.5%</b>
        </div>
      </header>

      <nav style={{ display: 'flex', gap: 4, padding: '10px 16px', borderBottom: `1px solid ${COLORS.line}`, overflowX: 'auto' }}>
        {([
          ['dashboard', 'Risk Dashboard'],
          ['scan', 'New Scan'],
          ['anatomy', 'Site Map'],
          ['forecast', 'Seasonal Forecast'],
          ['alerts', 'Alerts'],
        ] as [Tab, string][]).map(([t, label]) => (
          <button key={t} onClick={() => setTab(t)} style={{
            background: tab === t ? COLORS.accent : 'transparent',
            color: tab === t ? '#04201a' : COLORS.sub,
            border: 'none', padding: '9px 16px', borderRadius: 8, fontWeight: 700, fontSize: 13.5, whiteSpace: 'nowrap',
          }}>{label}</button>
        ))}
      </nav>

      <main style={{ maxWidth: 1000, margin: '0 auto', padding: '22px 16px 60px' }}>
        {tab === 'dashboard' && <Dashboard onScan={() => setTab('scan')} />}
        {tab === 'scan' && <Scan />}
        {tab === 'anatomy' && <Anatomy />}
        {tab === 'forecast' && <Forecast />}
        {tab === 'alerts' && <Alerts />}
      </main>
    </div>
  );
}

function Card({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 14, padding: 18, ...style }}>{children}</div>;
}

function Dashboard({ onScan }: { onScan: () => void }) {
  const stats = [
    { label: 'Species cataloged', value: '6' },
    { label: 'Samples this season', value: '1,284' },
    { label: 'High-risk flags', value: '3' },
    { label: 'Zoonotic species', value: '3' },
  ];
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <div>
          <h2 style={{ margin: '0 0 4px' }}>Infection Baseline & Risk</h2>
          <p style={{ margin: 0, color: COLORS.sub, fontSize: 14 }}>Locally calibrated surveillance for your farm and fishery.</p>
        </div>
        <button data-cta="start-scan" onClick={onScan} style={{
          background: COLORS.accent, color: '#04201a', border: 'none', padding: '13px 22px', borderRadius: 10, fontWeight: 800, fontSize: 15,
        }}>+ Start a New Scan</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 12, marginBottom: 18 }}>
        {stats.map(s => (
          <Card key={s.label} style={{ padding: 14 }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: COLORS.accent }}>{s.value}</div>
            <div style={{ fontSize: 12.5, color: COLORS.sub }}>{s.label}</div>
          </Card>
        ))}
      </div>

      <Card>
        <h3 style={{ margin: '0 0 12px' }}>Parasite prevalence (current season)</h3>
        {PARASITES.slice().sort((a, b) => b.prevalence - a.prevalence).map(p => (
          <div key={p.id} style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, marginBottom: 4 }}>
              <span><i style={{ fontStyle: 'normal', color: COLORS.sub }}>{p.group}</i> &middot; <b>{p.name}</b>{p.zoonotic && <span style={{ marginLeft: 6, fontSize: 10, background: COLORS.warn, color: '#fff', padding: '1px 6px', borderRadius: 20 }}>ZOONOTIC</span>}</span>
              <span style={{ color: riskColor(p.risk), fontWeight: 700 }}>{p.prevalence}%</span>
            </div>
            <div style={{ height: 9, background: COLORS.panel2, borderRadius: 6, overflow: 'hidden' }}>
              <div style={{ width: `${p.prevalence}%`, height: '100%', background: riskColor(p.risk) }} />
            </div>
          </div>
        ))}
        <p style={{ fontSize: 12, color: COLORS.sub, marginTop: 10, marginBottom: 0 }}>
          Baseline anchored on observed signal: operculum worm burden ANOVA F = 196.843; Neoechinorhynchus 70%+ prevalence in select hosts.
        </p>
      </Card>
    </div>
  );
}

function Scan() {
  const [host, setHost] = useState(HOSTS[0]);
  const [stage, setStage] = useState<'idle' | 'analyzing' | 'done'>('idle');
  const [result, setResult] = useState<Parasite | null>(null);
  const [confidence, setConfidence] = useState(0);

  function runScan() {
    setStage('analyzing');
    setResult(null);
    setTimeout(() => {
      const pick = PARASITES[Math.floor(Math.random() * PARASITES.length)];
      setResult(pick);
      setConfidence(Math.round(86 + Math.random() * 12));
      setStage('done');
    }, 1900);
  }

  return (
    <div>
      <h2 style={{ margin: '0 0 4px' }}>New Parasite Scan</h2>
      <p style={{ margin: '0 0 16px', color: COLORS.sub, fontSize: 14 }}>Capture a field sample image; the AI identifies species, infection site, and intensity.</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 14 }}>
        <Card>
          <label style={{ fontSize: 13, color: COLORS.sub }}>Host species</label>
          <select value={host} onChange={e => setHost(e.target.value)} style={{
            width: '100%', marginTop: 6, padding: 10, borderRadius: 8, background: COLORS.panel2, color: COLORS.text, border: `1px solid ${COLORS.line}`, fontSize: 14,
          }}>
            {HOSTS.map(h => <option key={h}>{h}</option>)}
          </select>

          <div style={{
            marginTop: 16, height: 170, border: `2px dashed ${COLORS.line}`, borderRadius: 12, display: 'grid', placeItems: 'center',
            background: stage === 'analyzing' ? COLORS.panel2 : 'transparent', textAlign: 'center', color: COLORS.sub,
          }}>
            {stage === 'analyzing' ? (
              <div style={{ animation: 'pulse 1s infinite' }}>\uD83D\uDD2C Analyzing sample\u2026</div>
            ) : (
              <div>\uD83D\uDCF7<br /><span style={{ fontSize: 13 }}>Field microscope / kit image</span></div>
            )}
          </div>

          <button data-cta="run-ai-scan" onClick={runScan} disabled={stage === 'analyzing'} style={{
            width: '100%', marginTop: 14, background: COLORS.accent, color: '#04201a', border: 'none', padding: 13, borderRadius: 10, fontWeight: 800, fontSize: 15, opacity: stage === 'analyzing' ? 0.6 : 1,
          }}>{stage === 'analyzing' ? 'Scanning\u2026' : 'Run AI Identification'}</button>
        </Card>

        <Card>
          <h3 style={{ margin: '0 0 12px' }}>Result</h3>
          {!result && <p style={{ color: COLORS.sub, fontSize: 14 }}>No scan yet. Run an identification to see species, site and recommended action.</p>}
          {result && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <b style={{ fontSize: 17 }}>{result.name}</b>
                <span style={{ fontSize: 13, color: COLORS.accent2 }}>{confidence}% conf.</span>
              </div>
              <div style={{ fontSize: 13, color: COLORS.sub, marginBottom: 12 }}>{result.group}{result.zoonotic ? ' \u00b7 zoonotic risk' : ''}</div>

              <Row k="Infection site" v={result.site} />
              <Row k="Local prevalence" v={`${result.prevalence}%`} />
              <Row k="Mean intensity" v={`${result.intensity} worms/fish`} />
              <Row k="Risk level" v={result.risk} color={riskColor(result.risk)} />

              <div style={{ marginTop: 14, padding: 12, borderRadius: 10, background: COLORS.panel2, fontSize: 13.5, lineHeight: 1.5 }}>
                <b style={{ color: COLORS.accent }}>Recommended action:</b><br />
                {result.risk === 'High'
                  ? `Inspect ${result.site.toLowerCase()} across the cohort. Consider treatment and adjust harvest timing. ${result.zoonotic ? 'Flag for food-safety screening before market.' : ''}`
                  : `Continue routine monitoring of ${result.site.toLowerCase()}. Re-sample in 2 weeks.`}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function Row({ k, v, color }: { k: string; v: string; color?: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: `1px solid ${COLORS.line}`, fontSize: 13.5 }}>
      <span style={{ color: COLORS.sub }}>{k}</span>
      <b style={{ color: color || COLORS.text }}>{v}</b>
    </div>
  );
}

function Anatomy() {
  const [active, setActive] = useState<string | null>('oper');
  const siteData: Record<string, { label: string; burden: number; parasites: string[] }> = {
    eye: { label: 'Eye lens', burden: 41, parasites: ['Diplostomum metacercariae'] },
    oper: { label: 'Operculum', burden: 96, parasites: ['Clinostomum metacercariae'] },
    gill: { label: 'Gills', burden: 22, parasites: ['Monogenean trematodes'] },
    stom: { label: 'Stomach', burden: 27, parasites: ['Camallanus sp.'] },
    int: { label: 'Intestine', burden: 78, parasites: ['Neoechinorhynchus', 'Bothriocephalus'] },
    body: { label: 'Body cavity', burden: 19, parasites: ['Contracaecum larvae'] },
    fin: { label: 'Fins/Skin', burden: 8, parasites: ['Trichodina (rare)'] },
  };
  const a = active ? siteData[active] : null;
  return (
    <div>
      <h2 style={{ margin: '0 0 4px' }}>Anatomical Site Map</h2>
      <p style={{ margin: '0 0 16px', color: COLORS.sub, fontSize: 14 }}>Where to check on the fish. Burden is concentrated at specific sites \u2014 click a hotspot.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 14 }}>
        <Card style={{ padding: 10 }}>
          <svg viewBox="0 0 100 70" style={{ width: '100%', height: 'auto' }}>
            <path d="M5 35 Q30 8 70 22 Q88 26 95 35 Q88 44 70 48 Q30 62 5 35 Z" fill={COLORS.panel2} stroke={COLORS.accent2} strokeWidth="0.8" />
            <path d="M5 35 L-2 24 L-2 46 Z" fill={COLORS.panel2} stroke={COLORS.accent2} strokeWidth="0.6" />
            {SITES.map(s => {
              const d = siteData[s.id];
              const r = 2 + (d.burden / 100) * 4;
              return (
                <g key={s.id} onClick={() => setActive(s.id)} style={{ cursor: 'pointer' }}>
                  <circle cx={s.x} cy={s.y} r={r} fill={active === s.id ? COLORS.accent : COLORS.warn} opacity={active === s.id ? 1 : 0.55} />
                  <circle cx={s.x} cy={s.y} r={r + 2} fill="none" stroke={COLORS.warn} strokeWidth="0.3" opacity={0.4} />
                </g>
              );
            })}
          </svg>
          <div style={{ fontSize: 11.5, color: COLORS.sub, textAlign: 'center' }}>Dot size = relative worm burden</div>
        </Card>
        <Card>
          {a && (
            <div>
              <h3 style={{ margin: '0 0 8px' }}>{a.label}</h3>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 12 }}>
                <span style={{ fontSize: 34, fontWeight: 800, color: a.burden > 60 ? COLORS.warn : COLORS.accent }}>{a.burden}</span>
                <span style={{ color: COLORS.sub, fontSize: 13 }}>relative burden index</span>
              </div>
              <div style={{ fontSize: 13, color: COLORS.sub, marginBottom: 6 }}>Parasites found here:</div>
              {a.parasites.map(p => (
                <div key={p} style={{ padding: '7px 10px', background: COLORS.panel2, borderRadius: 8, marginBottom: 6, fontSize: 13.5 }}>{p}</div>
              ))}
              {a.burden > 60 && <div style={{ marginTop: 10, color: COLORS.warn, fontSize: 13, fontWeight: 600 }}>\u26a0 Priority inspection site</div>}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function Forecast() {
  const groups = Object.keys(forecastData);
  const [group, setGroup] = useState(groups[0]);
  const data = forecastData[group];
  const max = 100;
  return (
    <div>
      <h2 style={{ margin: '0 0 4px' }}>Seasonal Forecast</h2>
      <p style={{ margin: '0 0 16px', color: COLORS.sub, fontSize: 14 }}>Predicted prevalence by season to time treatment, harvest and stocking.</p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        {groups.map(g => (
          <button key={g} onClick={() => setGroup(g)} style={{
            background: group === g ? COLORS.accent2 : COLORS.panel, color: group === g ? '#fff' : COLORS.sub,
            border: `1px solid ${COLORS.line}`, padding: '8px 14px', borderRadius: 8, fontWeight: 700, fontSize: 13,
          }}>{g}</button>
        ))}
      </div>
      <Card>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 18, height: 220, padding: '0 10px' }}>
          {data.map((v, i) => (
            <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: v > 55 ? COLORS.warn : COLORS.accent, marginBottom: 4 }}>{v}%</div>
              <div className="bar" style={{ width: '70%', height: `${(v / max) * 160}px`, background: v > 55 ? `linear-gradient(${COLORS.warn},#b53d30)` : `linear-gradient(${COLORS.accent},${COLORS.accent2})`, borderRadius: '6px 6px 0 0' }} />
              <div style={{ fontSize: 11, color: COLORS.sub, marginTop: 8, textAlign: 'center' }}>{SEASONS[i]}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 14, padding: 12, background: COLORS.panel2, borderRadius: 10, fontSize: 13.5, lineHeight: 1.5 }}>
          <b style={{ color: COLORS.accent }}>Insight:</b> {group === 'Trematode' ? 'Metacercarial risk peaks in the rains as intermediate snail hosts proliferate \u2014 schedule treatment ahead of Jul\u2013Sep.' : group === 'Acanthocephalan' ? 'Neoechinorhynchus burden peaks in the dry season \u2014 prioritise intestinal screening Nov\u2013Mar.' : 'Maintain routine monitoring; moderate seasonal variation.'}
        </div>
      </Card>
    </div>
  );
}

function Alerts() {
  const [acked, setAcked] = useState<string[]>([]);
  const alerts = [
    { id: 'a1', sev: 'High', title: 'Clinostomum spike on operculum', body: 'Tilapia ponds 3 & 7 \u2014 prevalence rising into rainy season. Zoonotic; inspect opercula and review harvest timing.' },
    { id: 'a2', sev: 'High', title: 'Neoechinorhynchus 72% in catfish', body: 'Intestinal acanthocephalan exceeds threshold. Consider treatment and stocking adjustment.' },
    { id: 'a3', sev: 'Medium', title: 'Diplostomum eye-fluke uptick', body: 'Eye-lens metacercariae trending up; monitor stock condition and growth rates.' },
    { id: 'a4', sev: 'Low', title: 'Routine sampling due', body: 'Next scheduled cohort scan for Pond 5 in 3 days.' },
  ];
  return (
    <div>
      <h2 style={{ margin: '0 0 4px' }}>Surveillance Alerts</h2>
      <p style={{ margin: '0 0 16px', color: COLORS.sub, fontSize: 14 }}>What to inspect, where, and when intervention is most effective.</p>
      {alerts.map(a => {
        const done = acked.includes(a.id);
        return (
          <Card key={a.id} style={{ marginBottom: 12, opacity: done ? 0.5 : 1, borderLeft: `4px solid ${riskColor(a.sev)}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 10.5, background: riskColor(a.sev), color: '#04201a', padding: '2px 8px', borderRadius: 20, fontWeight: 800 }}>{a.sev.toUpperCase()}</span>
                  <b>{a.title}</b>
                </div>
                <p style={{ margin: '8px 0 0', color: COLORS.sub, fontSize: 13.5, lineHeight: 1.5 }}>{a.body}</p>
              </div>
              <button onClick={() => setAcked(p => done ? p.filter(x => x !== a.id) : [...p, a.id])} style={{
                background: done ? COLORS.panel2 : COLORS.accent, color: done ? COLORS.sub : '#04201a', border: 'none', padding: '8px 12px', borderRadius: 8, fontWeight: 700, fontSize: 12.5, whiteSpace: 'nowrap',
              }}>{done ? 'Undo' : 'Acknowledge'}</button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
