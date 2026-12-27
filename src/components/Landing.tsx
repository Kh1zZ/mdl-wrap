import { useRef, useState, type DragEvent } from 'react';
import {
  ArrowRight,
  Download,
  ExternalLink,
  FileJson,
  Film,
  Lightbulb,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';
import type { MdlExport } from '../lib/schema';
import { parseMdlExport, parseMdlExportJson, SchemaValidationError } from '../lib/schema';
import { useI18n } from '../lib/i18n';
import { sampleExport } from '../data/sample';
import { Eyebrow, LanguageToggle, Panel, cn } from './Primitives';

const EXPORTER_REPO = 'https://github.com/Kh1zZ/mdl-exporter';
const WRAP_REPO = 'https://github.com/Kh1zZ/mdl-wrap';
const GITHUB_PROFILE = 'https://github.com/Kh1zZ';
const KURYANA_URL = 'https://kuryana.tbdh.app';
const USERSCRIPT_RAW =
  'https://raw.githubusercontent.com/Kh1zZ/mdl-exporter/main/mdl-exporter.user.js';
const GREASYFORK_URL =
  'https://greasyfork.org/id/scripts/612918-mdl-exporter-for-mydramalist';
const TAMPERMONKEY_URL = 'https://www.tampermonkey.net/';
const VIOLENTMONKEY_URL = 'https://violentmonkey.github.io/';

interface LandingProps {
  onData: (data: MdlExport, isSample: boolean) => void;
  hasData: boolean;
  onResume: () => void;
}

export function Landing({ onData, hasData, onResume }: LandingProps) {
  const { t } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setError(null);
    if (file.size > 80 * 1024 * 1024) {
      setError(t('That file is over 80 MB. Double-check that you picked the right export.'));
      return;
    }
    setBusy(true);
    try {
      const text = await file.text();
      const parsed = parseMdlExportJson(text);
      onData(parsed, false);
    } catch (err) {
      if (err instanceof SchemaValidationError) {
        setError(err.message);
      } else {
        setError(t('Could not read that file. Make sure it is an MDL Exporter JSON export.'));
      }
    } finally {
      setBusy(false);
    }
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragActive(false);
    const file = event.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  }

  function loadSample() {
    setError(null);
    onData(parseMdlExport(sampleExport), true);
  }

  const steps = [
    {
      number: '01',
      title: t('Install a userscript manager'),
      body: t(
        'Add Tampermonkey or Violentmonkey to your browser — it lets userscripts run on MyDramaList.',
      ),
      extra: (
        <div className="mt-4 flex flex-wrap gap-2">
          <a
            href={TAMPERMONKEY_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line px-4 font-mono text-[10px] uppercase tracking-[0.1em] text-bone/80 transition-colors hover:border-ember/40 hover:text-ember sm:min-h-0 sm:px-3 sm:py-1.5"
          >
            Tampermonkey <ExternalLink size={10} />
          </a>
          <a
            href={VIOLENTMONKEY_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line px-4 font-mono text-[10px] uppercase tracking-[0.1em] text-bone/80 transition-colors hover:border-ember/40 hover:text-ember sm:min-h-0 sm:px-3 sm:py-1.5"
          >
            Violentmonkey <ExternalLink size={10} />
          </a>
        </div>
      ),
    },
    {
      number: '02',
      title: t('Install MDL Exporter'),
      body: t(
        'Open the script page on Greasy Fork and click “Install this script”. Confirm the install in your userscript manager if it asks.',
      ),
      extra: (
        <div className="mt-4 flex flex-wrap gap-2">
          <a
            href={GREASYFORK_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-ember/35 bg-ember/10 px-4 font-mono text-[10px] uppercase tracking-[0.1em] text-ember transition-colors hover:bg-ember/15 sm:min-h-0 sm:px-3 sm:py-1.5"
          >
            Greasy Fork <ExternalLink size={10} />
          </a>
          <a
            href={USERSCRIPT_RAW}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line px-4 font-mono text-[10px] uppercase tracking-[0.1em] text-bone/80 transition-colors hover:border-ember/40 hover:text-ember sm:min-h-0 sm:px-3 sm:py-1.5"
          >
            {t('Raw userscript')} <ExternalLink size={10} />
          </a>
        </div>
      ),
    },
    {
      number: '03',
      title: t('Export your dramalist'),
      body: t(
        'Open your MyDramaList dramalist page and click the MDL Exporter button on the page. Choose what to include (watch dates, metadata, full cast), start the export and wait for the JSON download to finish.',
      ),
      extra: (
        <div className="mt-4 space-y-1.5">
          <p className="truncate font-mono text-[10px] text-mute/70">
            mydramalist.com/dramalist/&lt;username&gt;
          </p>
          <p className="text-[11px] leading-relaxed text-mute/80">
            {t('Keep the tab open while metadata is fetched.')}
          </p>
        </div>
      ),
    },
    {
      number: '04',
      title: t('Upload the JSON here'),
      body: t(
        'Drop the downloaded .json file into the upload box above. MDLWrap instantly builds your story slides and full stats dashboard in your browser.',
      ),
      extra: (
        <p className="mt-4 text-[11px] leading-relaxed text-sage">
          {t(
            'Missing posters? Open Poster studio after loading to add them by URL, upload an image, or fetch them via Kuryana.',
          )}
        </p>
      ),
    },
  ];

  return (
    <div className="hero-glow relative min-h-screen overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(244,239,228,0.7) 1px, transparent 1px), linear-gradient(90deg, rgba(244,239,228,0.7) 1px, transparent 1px)',
          backgroundSize: '120px 120px',
          maskImage: 'radial-gradient(ellipse at 50% 0%, black, transparent 72%)',
        }}
      />

      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between gap-2 px-5 py-3 sm:px-8 sm:py-6 lg:px-12">
        <a href="#" className="group flex min-h-11 items-center gap-2.5" aria-label={t('MDLWrap home')}>
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-ember text-ink transition-transform group-hover:-rotate-6">
            <Film size={18} strokeWidth={2.2} />
          </span>
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.24em] text-bone">
            MDL<span className="text-ember">/</span>Wrap
          </span>
        </a>
        <nav className="flex items-center gap-2 sm:gap-3">
          <LanguageToggle />
          <span className="hidden items-center gap-1.5 rounded-full border border-sage/20 bg-sage/[0.07] px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-sage sm:inline-flex">
            <ShieldCheck size={12} />
            {t('100% local')}
          </span>
        </nav>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl px-5 pb-20 pt-6 sm:px-8 sm:pb-24 sm:pt-16 lg:px-12 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-[1.12fr_0.88fr] lg:gap-16">
          {/* Hero copy */}
          <div>
            <div className="mb-6 flex items-center gap-3">
              <span className="h-px w-8 bg-ember/70" />
              <Eyebrow>{t('The yearly recap for your drama list')}</Eyebrow>
            </div>
            <h1 className="font-display text-[3.6rem] leading-[0.9] tracking-[-0.025em] text-bone sm:text-7xl lg:text-[5.6rem]">
              {t('Your drama year,')}
              <br />
              <span className="italic text-ember">{t('unwrapped.')}</span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-relaxed text-bone/70 sm:text-lg">
              {t('Turn an export from')}{' '}
              <a
                href={EXPORTER_REPO}
                target="_blank"
                rel="noreferrer"
                className="text-bone underline decoration-ember/60 underline-offset-4 transition-colors hover:text-ember"
              >
                MDL Exporter
              </a>{' '}
              {t(
                'into a cinematic story of your watching year — the hours, the obsessions, the hottest takes, and the title that owned your heart.',
              )}
            </p>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.14em] text-mute">
              <span>
                <span className="text-ember">12</span> {t('core stats')}
              </span>
              <span className="text-mute/35">/</span>
              <span>
                <span className="text-ember">10</span> {t('bonus obsessions')}
              </span>
              <span className="text-mute/35">/</span>
              <span>
                <span className="text-ember">2</span> {t('ways to view')}
              </span>
            </div>

            <div className="mt-8 flex flex-col gap-2.5 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-bone px-5 text-sm font-semibold text-ink transition-all hover:bg-white active:scale-[0.98] sm:h-11 sm:w-auto"
              >
                <Upload size={16} />
                {t('Upload your JSON')}
              </button>
              <button
                type="button"
                onClick={loadSample}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-line-strong px-5 text-sm font-medium text-bone/90 transition-colors hover:border-ember/50 hover:text-bone active:scale-[0.98] sm:h-11 sm:w-auto"
              >
                <Sparkles size={15} className="text-ember" />
                {t('Try with sample data')}
              </button>
              {hasData ? (
                <button
                  type="button"
                  onClick={onResume}
                  className="inline-flex h-11 w-full items-center justify-center gap-1.5 px-2 text-sm text-mute transition-colors hover:text-bone sm:w-auto"
                >
                  {t('Resume last recap')}
                  <ArrowRight size={14} />
                </button>
              ) : null}
            </div>

            <div className="mt-8 flex items-start gap-3 rounded-2xl border border-line bg-black/20 p-4 text-xs leading-relaxed text-mute sm:max-w-lg">
              <LockKeyhole size={15} className="mt-0.5 shrink-0 text-sage" />
              <p>
                <span className="text-bone">{t('Your list stays yours.')}</span>{' '}
                {t(
                  'Everything is parsed and calculated right here in your browser. No uploads, no accounts, no tracking.',
                )}
              </p>
            </div>
          </div>

          {/* Upload card */}
          <div className="relative">
            <div className="pointer-events-none absolute inset-0 -z-10 rounded-[2.5rem] bg-ember/[0.06] blur-3xl" />
            <Panel className="card-glow relative overflow-hidden p-5 sm:p-7">
              <div className="mb-5 flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-mute">
                  {t('Now showing')}
                </span>
                <div className="flex gap-1" aria-hidden="true">
                  {Array.from({ length: 7 }).map((_, index) => (
                    <span key={index} className="h-1.5 w-1.5 rounded-full bg-bone/15" />
                  ))}
                </div>
              </div>

              <div
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={(event) => {
                  event.preventDefault();
                  setDragActive(false);
                }}
                onDrop={onDrop}
                className={cn(
                  'relative flex flex-col items-center justify-center rounded-2xl border border-dashed px-5 py-10 text-center transition-all sm:px-8 sm:py-12',
                  dragActive
                    ? 'border-ember bg-ember/[0.08]'
                    : 'border-bone/20 bg-black/20 hover:border-bone/35',
                )}
              >
                <input
                  ref={inputRef}
                  type="file"
                  accept=".json,application/json"
                  className="sr-only"
                  aria-label={t('Upload MDL Exporter JSON')}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) void handleFile(file);
                    event.target.value = '';
                  }}
                />

                <span
                  className={cn(
                    'flex h-14 w-14 items-center justify-center rounded-2xl border transition-colors',
                    dragActive
                      ? 'border-ember/40 bg-ember/15 text-ember'
                      : 'border-line bg-white/[0.04] text-bone/80',
                  )}
                >
                  {busy ? (
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-bone/25 border-t-ember" />
                  ) : (
                    <FileJson size={24} strokeWidth={1.6} />
                  )}
                </span>

                <h2 className="mt-5 font-display text-2xl leading-tight text-bone sm:text-[1.75rem]">
                  {busy ? t('Reading your list…') : t('Drop your export here')}
                </h2>
                <p className="mt-2 max-w-xs text-xs leading-relaxed text-mute">
                  {dragActive
                    ? t('Release to unwrap your year.')
                    : t('Use the .json file downloaded from MDL Exporter (schema v1.0.0).')}
                </p>

                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  disabled={busy}
                  className="mt-5 inline-flex h-11 items-center gap-2 rounded-full border border-line-strong bg-bone/[0.06] px-5 text-sm font-medium text-bone transition-colors hover:border-ember/50 hover:bg-ember/10 active:scale-[0.98] disabled:opacity-50 sm:h-10 sm:text-xs"
                >
                  <Upload size={14} />
                  {t('Choose JSON file')}
                </button>
              </div>

              {error ? (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-rose/25 bg-rose/[0.08] p-3.5 text-xs leading-relaxed text-rose"
                >
                  {error}
                </div>
              ) : null}

              <div className="mt-5 flex flex-col gap-2.5 border-t border-line pt-5 text-xs sm:flex-row sm:items-center sm:justify-between">
                <span className="text-mute">{t('No export handy yet?')}</span>
                <button
                  type="button"
                  onClick={loadSample}
                  className="inline-flex h-11 items-center gap-1.5 self-start font-medium text-ember transition-colors hover:text-bone sm:self-auto"
                >
                  {t('Preview with sample data')}
                  <ArrowRight size={13} />
                </button>
              </div>
            </Panel>
          </div>
        </div>

        {/* Export tutorial */}
        <section id="how-to-export" className="mt-24 scroll-mt-8 sm:mt-32">
          <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Eyebrow>{t('Export tutorial')}</Eyebrow>
              <h2 className="mt-3 font-display text-3xl tracking-tight text-bone sm:text-4xl">
                {t('From MyDramaList to recap in four steps.')}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mute">
                {t(
                  'MDLWrap reads a JSON file made by the free MDL Exporter userscript. Install it once, then export your list whenever you want a fresh recap.',
                )}
              </p>
            </div>
            <a
              href={GREASYFORK_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 self-stretch rounded-full bg-ember px-5 text-sm font-semibold text-ink transition-all hover:bg-[#ffc66b] active:scale-[0.98] sm:h-11 sm:self-auto"
            >
              <Download size={15} />
              {t('Install from Greasy Fork')}
              <ExternalLink size={13} />
            </a>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <Panel key={step.number} className="p-6" hover>
                <span className="font-mono text-xs text-ember">{step.number}</span>
                <h3 className="mt-4 text-base font-semibold text-bone">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-mute">{step.body}</p>
                {step.extra}
              </Panel>
            ))}
          </div>

          <Panel className="mt-4 p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <Lightbulb size={15} className="text-ember" />
              <h3 className="text-sm font-semibold text-bone">
                {t('Good to know before you export')}
              </h3>
            </div>
            <ul className="mt-4 grid gap-x-8 gap-y-3 text-sm leading-relaxed text-mute sm:grid-cols-2">
              <li>
                <span className="text-bone">{t("Don't see the export button?")}</span>{' '}
                {t(
                  'Make sure your userscript manager is enabled and MDL Exporter is switched on, then refresh your dramalist page.',
                )}
              </li>
              <li>
                <span className="text-bone">{t('Export taking a while?')}</span>{' '}
                {t(
                  'Metadata fetching visits each title page. Use the safe speed preset if MyDramaList rate-limits you, and keep the tab open until the JSON downloads.',
                )}
              </li>
              <li>
                <span className="text-bone">{t('Where did the file go?')}</span>{' '}
                {t("Check your browser's Downloads folder for a file named like")}{' '}
                <span className="font-mono text-[11px] text-bone/80">
                  mdl-export-&lt;username&gt;-&lt;date&gt;.json
                </span>
                .
              </li>
              <li>
                <span className="text-bone">{t('Exported without metadata?')}</span>{' '}
                {t(
                  'You can still upload it — titles just show fewer details, and you can add missing posters in Poster studio. The',
                )}{' '}
                <a
                  href={EXPORTER_REPO}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-1 text-bone underline decoration-ember/60 underline-offset-4 transition-colors hover:text-ember sm:min-h-0"
                >
                  {t('MDL Exporter GitHub repo')}
                  <ExternalLink size={11} />
                </a>{' '}
                {t('has the full options guide.')}
              </li>
            </ul>
          </Panel>
        </section>
      </main>

      <footer className="relative z-10 border-t border-line">
        <div className="mx-auto max-w-7xl px-5 py-6 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-2 text-[11px] text-mute/70 sm:flex-row sm:items-center sm:justify-between">
            <p>{t('MDLWrap — a love letter to finishing a drama at 3 a.m.')}</p>
            <p>
              {t(
                'Not affiliated with MyDramaList. Your export stays on your device unless you choose to fetch posters.',
              )}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line/60 pt-4 text-[11px] text-mute/70">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-mute/60">
              {t('Credits')}
            </span>
            <a
              href={GITHUB_PROFILE}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-1 text-bone/85 underline decoration-ember/50 underline-offset-4 transition-colors hover:text-ember sm:min-h-0"
            >
              GitHub · @Kh1zZ
              <ExternalLink size={10} />
            </a>
            <a
              href={WRAP_REPO}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-1 text-bone/85 underline decoration-ember/50 underline-offset-4 transition-colors hover:text-ember sm:min-h-0"
            >
              {t('MDLWrap source')}
              <ExternalLink size={10} />
            </a>
            <a
              href={EXPORTER_REPO}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-1 text-bone/85 underline decoration-ember/50 underline-offset-4 transition-colors hover:text-ember sm:min-h-0"
            >
              MDL Exporter
              <ExternalLink size={10} />
            </a>
            <a
              href={KURYANA_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-1 text-bone/85 underline decoration-ember/50 underline-offset-4 transition-colors hover:text-ember sm:min-h-0"
            >
              Kuryana {t('(poster enrichment)')}
              <ExternalLink size={10} />
            </a>
            <span className="text-mute/50">{t('Built with React, Vite & Tailwind CSS')}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
