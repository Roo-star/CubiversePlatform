// Read-only evidence from the actual Studio application. Never save prompts,
// source code, credentials, raw responses, raw model logs, or arbitrary errors.
const stages = new Set(['source','brief','generate','repair']);
const checkNames = new Map([
  ['Browser game mounted','browser-mount'],
  ['Canonical • linked faces are visible on different planes','visible-fold'],
  ['Canonical • player input changes the mounted spatial state','mounted-input'],
  ['Canonical • player can perform the comparison move','mounted-control'],
  ['Canonical • the running game advances without player input','mounted-idle'],
]);
function knownCode(value) {
  return typeof value === 'string' && /^(?:creation|provider|source|model|brief|invalid|service|missing|deadline)_[a-z0-9_]{1,80}$/.test(value) ? value : undefined;
}
function modelName(value) {
  return typeof value === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9 ._:/-]{0,100}$/.test(value) &&
    !/sk[-_]|bearer|api.?key/i.test(value) ? value : undefined;
}
function isDino(source) { return /(?:dino|t[ -]?rex|恐龍)/i.test([source?.title,source?.id,source?.sourceId].join(' ')); }
function uuid(value) { return /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(value) ? value : undefined; }
function fingerprint(value) { return /^[\da-f]{64}$/i.test(value) ? value : undefined; }
function version(value) { return /^[a-z\d][a-z\d./@_+-]{0,90}$/i.test(value || '') && !/sk[-_]|bearer|key/i.test(value) ? value : undefined; }
function geometry(target) {
  if (!Array.isArray(target?.topology?.faces)) return undefined;
  const faces = target.topology.faces, links = target.topology.links || [];
  const faceName = id => {
    const index = faces.findIndex(f => f.id === id);
    return /^[a-z][a-z\d_-]{0,31}$/i.test(id) && !/sk[-_]|bearer|token|key/i.test(id) ? id : 'face-'+index;
  };
  const xyz = point => Array.isArray(point) && point.length === 3 && point.every(Number.isFinite) ? [...point] : null;
  return {faceCount:faces.length,linkCount:links.length,
    faces:faces.slice(0,12).map(f => ({id:faceName(f.id),origin:xyz(f.origin),normal:xyz(f.normal)})),
    links:links.slice(0,16).map(l => ({from:faceName(l.from?.surface),to:faceName(l.to?.surface),
      edge:Array.isArray(l.edge) ? l.edge.slice(0,2).map(xyz) : null})),
    seamEffects:(target.witnesses || []).filter(w=>w.kind==='spatial').slice(0,24).map(w =>
      ['crossing','crossing-outcome','constraint'].includes(w.seamEffect) ? w.seamEffect : 'unspecified')};
}
function readUsage(body) {
  const usage = body.usage ?? {};
  const fields = {inputTokens:usage.prompt_tokens ?? usage.input_tokens,outputTokens:usage.completion_tokens ?? usage.output_tokens,
    totalTokens:usage.total_tokens,providerReportedCost:usage.cost,providerReportedCredits:usage.credits};
  const rows = Object.entries(fields).filter(([,v]) => Number.isFinite(v) && v >= 0);
  return rows.length ? Object.fromEntries(rows) : null;
}
export function callEvidence(stage,request,body,http) {
  const target = body.canonicalIR?.target;
  const isBrief = stage === 'brief';
  const mechanic = String(request.conversionDesign?.mechanic || '');
  const style = String(request.conversionDesign?.style || '');
  return {stage,http,model:modelName(body.model),attempts:Number.isInteger(body.attempts) ? body.attempts : null,
    draft:uuid(request.draftId),fingerprint:fingerprint(body.sourceReceipt?.fingerprint ?? request.source?.fingerprint),
    version:version(body.sourceReceipt?.version ?? body.sourceVersion ?? request.source?.revision),geometry:geometry(target),
    code:knownCode(body.code),checkpoint:Boolean(body.checkpoint),usage:readUsage(body),
    phase:isBrief ? (request.gameUnderstanding ? 'confirmation':'analysis') : stage,
    catalogDino:request.source?.kind === 'catalog' && isDino(request.source),
    sourceFiles:Number.isInteger(body.sourceReceipt?.fileCount) ? body.sourceReceipt.fileCount : undefined,
    freshPrompt:isBrief && !request.gameUnderstanding && !request.canonicalIR && request.mode === 'convert' &&
      request.messages?.filter(m => m.role === 'user').length === 1,
    ruleCount:Array.isArray(body.gameUnderstanding?.rules) ? body.gameUnderstanding.rules.length : undefined,
    foldedTarget:target?.family === 'surface' && target.variant === 'seams' &&
      target.topology?.links?.some(l => l.edge?.length === 2) &&
      target.witnesses?.some(w => w.kind === 'spatial' && ['crossing','crossing-outcome'].includes(w.seamEffect)) || false,
    automaticCorner:/(?:automat|keep running|continue running|自動|自动|持續奔跑)/i.test(mechanic) &&
      /(?:corner|edge|wall|seam|fold|surface|turn|牆|墙|角|轉|转|縫|缝)/i.test(mechanic),
    originalStyle:/(?:original|source|原作|原版|原有|原本)/i.test(style),
    comparisonInput:target?.witnesses?.find(w=>w.kind === 'spatial')?.control?.accepted === true,
    idleControl:target?.witnesses?.find(w=>w.kind === 'spatial')?.control?.inputMode === 'idle'};
}
function checksSummary(rows) {
  if (!Array.isArray(rows)) return null;
  const group = name => checkNames.get(name) ?? (/^Canonical • (?:spatial|preserved|boundary) •/.test(name) ? name.split(' • ')[1] : 'other');
  const diagnoses=[
    [/declared face coordinates/,'cell-endpoint-mismatch'],[/same physical edge hit/,'discontinuous-contact'],
    [/off its declared face/,'off-face'],[/directed edge|edge bounds/,'wrong-directed-edge'],
    [/must stay|control also crossed/,'control-crossed'],[/stayed on|beyond the shared edge/,'no-fold-traversal'],
    [/surfacePath/,'missing-or-invalid-footprint'],[/expected legal|Setup step.*rejected/,'legality-mismatch'],
    [/expected .*got /,'fact-mismatch'],[/mounted|dispatch|hold|input/i,'mounted-control-mismatch']];
  return {total:rows.length,passed:rows.filter(r => r?.passed === true).length,
    checks:rows.map(r => ({group:group(String(r?.name ?? '')),passed:r?.passed === true,
      witness:Number(String(r?.name ?? '').match(/ #(\d+)$/)?.[1]) || undefined,
      failure:r?.passed ? undefined : diagnoses.find(([pattern]) => pattern.test(r?.detail || ''))?.[1] || 'other'}))};
}
export function acceptance(report) {
  const paid = call => call.http === 200 && call.catalogDino && call.attempts > 0 && call.model &&
    !call.checkpoint && !/reviewed|local verification|locally authored|fixture|controlled|mock|test stub/i.test(call.model);
  const calls = report.calls;
  const source = calls.findIndex(c => c.stage === 'source' && c.http === 200 && c.catalogDino && c.sourceFiles > 0);
  const analysis = calls.findIndex((c,i) => i > source && c.phase === 'analysis' && c.freshPrompt && paid(c) && c.ruleCount > 0);
  const lock = calls.findIndex((c,i) => i > analysis && c.phase === 'confirmation' && paid(c) && c.foldedTarget && c.automaticCorner && c.originalStyle);
  const build = calls.findIndex((c,i) => i > lock && c.stage === 'generate' && paid(c));
  const qa = report.revision?.qa;
  const required = ['browser-mount','preserved','spatial','boundary','visible-fold','mounted-input'];
  if (calls[lock]?.comparisonInput) required.push(calls[lock].idleControl ? 'mounted-idle' : 'mounted-control');
  return source >= 0 && analysis >= 0 && lock >= 0 && build >= 0 &&
    calls.filter(c=>c.stage==='generate').length === 1 && report.revision?.firstExperiment &&
    Boolean(calls[source].fingerprint && report.revision?.draft) &&
    [source,analysis,lock,build].every(i=>calls[i].fingerprint === report.revision.fingerprint) &&
    [analysis,lock,build].every(i=>calls[i].draft === report.revision.draft) &&
    report.revision?.number === 1 && report.revision.fresh && report.revision.status === 'succeeded' &&
    report.revision.quality === 'preview-verified' && report.livePreview === 'ready' &&
    qa?.total > 0 && qa.total === qa.passed && required.every(key => qa.checks.some(c => c.group === key && c.passed));
}

function install() {
  const el = id => document.getElementById(id);
  const frame = el('studio'), start = el('start'), save = el('download'), play = el('play');
  const report = {schema:1,startedAt:null,calls:[],livePreview:'pending',playerConfirmed:false};
  let id, database, revisionTimer, observedDocument, locked = false;
  const now = () => new Date().toISOString();
  function status(message) { el('status').textContent=message; }
  function display() {
    report.pipelinePassed = acceptance(report);
    report.firstPass = report.pipelinePassed && !report.revision.repaired && !report.calls.some(c => c.stage==='repair' || c.attempts > 1 || c.http >= 400);
    play.disabled = !report.pipelinePassed || report.playerConfirmed;
    if (report.pipelinePassed) return status(report.playerConfirmed ? '已通過流程及玩家實玩確認。可下載紀錄。' :
      '已驗證從新提示至可操作預覽。請在遊戲內實玩，再記錄結果。');
    if (report.revision?.qa?.total) {
      const qa = report.revision.qa;
      return status('實驗 '+ report.revision.status +' · QA '+qa.passed+'/'+qa.total+' · 預覽 '+report.livePreview+'。完整流程尚未通過，可下載紀錄。');
    }
    const last = report.calls.at(-1);
    if (last) status(last.phase+' · '+(last.code || last.http || '等候 Studio 回應')+'，可持續在 Studio 操作。');
  }
  async function readRevision() {
    if (locked || !id) return;
    locked = true;
    try {
      if (!database) database = await new Promise((resolve,reject) => {
        const req=frame.contentWindow.indexedDB.open('cubiverse-creation-projects');
        req.onupgradeneeded=() => req.transaction.abort();
        req.onsuccess=() => resolve(req.result); req.onerror=() => reject(req.error);
      });
      const record = await new Promise((resolve,reject) => {
        const req=database.transaction('sessions','readonly').objectStore('sessions').get(id);
        req.onsuccess=() => resolve(req.result); req.onerror=() => reject(req.error);
      });
      if (!record || record.mode !== 'convert' || !isDino(record.source) || (record.revision === 0 && !record.experiments?.length)) return;
      const exp=record.experiments.find(r => r.kind === 'generate');
      if (!exp || exp.status === 'running') return;
      report.revision = {number:record.revision,draft:uuid(record.id),
        fingerprint:fingerprint((record.project?.sourceReceipt ?? record.sourceReceipt)?.fingerprint),version:version(exp.sourceVersion),
        firstExperiment:record.experiments.filter(e=>e.kind==='generate').length===1 && !exp.repairOf, repaired:Boolean(exp.repair),
        fresh:Date.parse(record.createdAt) >= Date.parse(report.startedAt) && exp.baseRevision===0,
        status:exp.status,quality:exp.qualityAssessment?.status,qa:checksSummary(exp.testResults)};
      display();
      if (report.pipelinePassed || exp.status === 'failed' || exp.status === 'needs-input') clearInterval(revisionTimer);
    } catch { status('無法讀取這次實驗的 QA 紀錄；可下載已觀察到的階段。'); }
    finally { locked = false; }
  }
  function observe() {
    const win = frame.contentWindow;
    if (win.location.origin !== location.origin || win.document === observedDocument) return;
    observedDocument=win.document;clearInterval(revisionTimer);
    const original = win.fetch.bind(win);
    win.fetch = async (input,init) => {
      const url = new URL(typeof input === 'string' ? input : input.url ?? input,win.location.href);
      const stage = url.pathname.split('/').at(-1);
      if (url.origin !== location.origin || !url.pathname.startsWith('/api/studio/creation/') || !stages.has(stage)) return original(input,init);
      let request = {};
      try { request = JSON.parse(typeof init?.body === 'string' ? init.body : '{}'); } catch { /* Unknown request shape yields no pass. */ }
      if (stage === 'brief' && request.draftId) {
        if (id && id !== request.draftId) throw Error('此次驗收已綁定一個草稿。要重新開始，請重開驗收頁。');
        id = request.draftId;
      }
      if (['generate','repair'].includes(stage) && id && new URL(win.location.href).searchParams.get('project') !== id)
        throw Error('請在此驗收建立的新草稿內生成首版。');
      const prior = report.calls.filter(c => c.stage === stage);
      if (stage !== 'source' && (stage === 'repair' || (stage === 'generate' && prior.length) || prior.some(c => c.http >= 400 || c.transportFailed)) &&
          !window.confirm('Studio 要向模型再次送出 '+stage+' 請求，可能另行計費。要繼續嗎？')) {
        status('已停止額外模型請求。可下載目前紀錄。'); throw new DOMException('Stopped by the player.','AbortError');
      }
      const call = {stage,phase:stage,startedAt:now()};
      report.calls.push(call); display();
      try {
        const res=await original(input,init);
        let body = {};
        try { if (res.headers.get('content-type')?.includes('application/json')) body=await res.clone().json(); } catch { /* Record transport result only. */ }
        Object.assign(call,callEvidence(stage,request,body,res.status)); return res;
      } catch (error) { call.transportFailed=true; throw error; }
      finally { call.finishedAt=now(); display(); }
    };
    win.addEventListener('message',event => {
      const doc=win.document, data=event.data;
      if (event.origin !== 'null' || data?.channel !== 'cubiverse-preview' || !['ready','error'].includes(data.type)) return;
      const live = doc.querySelector('[data-panel="preview"] [data-game] iframe');
      if (live && event.source === live.contentWindow) {
        report.livePreview=data.type;
        if (data.type === 'error') report.playerConfirmed=false;
        void readRevision(); display();
      }
    });
    revisionTimer = setInterval(() => {
      if (id && win.location.pathname === '/workbench' && new URL(win.location.href).searchParams.get('project') === id)
        void readRevision();
    },2000);
    frame.inert=false;
  }
  start.onclick=() => {
    if (!['localhost','127.0.0.1','[::1]'].includes(location.hostname)) return status('請從本機 Studio 的 Test-Dino-Live.cmd 開啟。');
    report.startedAt=now(); start.disabled=true; save.disabled=false;
    frame.inert=true;frame.addEventListener('load',observe); frame.hidden=false; frame.src='/explore-games';
    // A large installed catalog can keep cover images loading after its
    // controls become usable. Attach before the first source can be selected.
    const opening=setInterval(() => { observe(); if (observedDocument) clearInterval(opening); },50);
    status('請在下方選取原作。如庫中沒有 Dino，可下載未執行紀錄。');
  };
  play.onclick=() => { if (acceptance(report)) {report.playerConfirmed=true;report.playedAt=now();display();} };
  save.onclick=() => {
    const href = URL.createObjectURL(new Blob([JSON.stringify({...report,pipelinePassed:acceptance(report),exportedAt:now()},null,2)],{type:'application/json'}));
    const a=document.createElement('a');a.href=href;a.download='dino-live-acceptance.json';a.click();setTimeout(() => URL.revokeObjectURL(href),1000);
  };
}
if (typeof document !== 'undefined') install();
