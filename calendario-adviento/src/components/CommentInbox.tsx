import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Heart, LogOut, MessageCircle, RefreshCw } from 'lucide-react';

const SUPABASE_URL = 'https://wmffqokuwkxlpkgwojyl.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_lwLiNQIv6qEwgcLafwRYdA_XbA8qoAq';

type CommentInboxProps = {
  onOpenCalendar: () => void;
  onSignOut: () => void;
};

type SavedReply = {
  id: string;
  day: number;
  message: string;
  createdAt: string;
};

async function fetchSupabaseComments(): Promise<SavedReply[]> {
  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/calendar_comments?select=id,day,message,created_at&order=created_at.desc`,
    {
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
      },
    },
  );

  if (!response.ok) {
    throw new Error(`Error al leer respuestas: ${response.status}`);
  }

  const data = await response.json();
  if (!Array.isArray(data)) return [];

  return data.map((item) => ({
    id: String(item.id),
    day: Number(item.day),
    message: String(item.message ?? ''),
    createdAt: String(item.created_at ?? new Date().toISOString()),
  }));
}

function formatTimestamp(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Fecha no disponible';
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function CommentInbox({ onOpenCalendar, onSignOut }: CommentInboxProps) {
  const [comments, setComments] = useState<SavedReply[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  const loadComments = useCallback(async (showSpinner = true) => {
    if (showSpinner) setIsLoading(true);
    setIsError(false);
    try {
      const items = await fetchSupabaseComments();
      setComments(items);
    } catch {
      setIsError(true);
    } finally {
      if (showSpinner) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadComments(true);
    const interval = window.setInterval(() => {
      void loadComments(false);
    }, 15_000);
    return () => window.clearInterval(interval);
  }, [loadComments]);

  return (
    <main className="app-shell min-h-[100dvh]">
      <div className="content-wrap">
        <header className="flex items-center justify-between gap-3 pt-7 sm:pt-9">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full border border-[#a75c61]/30 bg-[#f7e6df] text-[#944d58]" aria-hidden="true">
              <Heart size={17} strokeWidth={1.7} />
            </span>
            <div>
              <span className="serif block text-[20px] leading-none text-[#4d3038]">nuestro diciembre</span>
              <span className="eyebrow mt-1.5 block text-[#89756a]">un rincón solo nuestro</span>
            </div>
          </div>
          <button type="button" data-testid="button-sign-out" onClick={onSignOut} className="quiet-button !px-3 !py-2">
            <LogOut size={14} /> <span className="hidden sm:inline">Salir</span>
          </button>
        </header>

        <section className="mx-auto max-w-[780px] pb-12 pt-12 sm:pt-16">
          <button type="button" data-testid="button-back-to-calendar" onClick={onOpenCalendar} className="quiet-button mb-8 !px-3 !py-2">
            <ArrowLeft size={14} /> Volver al calendario
          </button>

          <div className="mb-8 border-b border-[#9b8272]/25 pb-7">
            <p className="eyebrow mb-4 flex items-center gap-2 text-[#98545c]"><span className="h-px w-7 bg-[#98545c]/55" /> cartas que nos dejamos</p>
            <h1 className="serif text-[clamp(3rem,8vw,5.6rem)] leading-[.86] tracking-[-.035em] text-[#4d3038]">
              Unas palabras<br /><em className="text-[#a45a60]">de nosotras.</em>
            </h1>
            <p className="mt-5 max-w-[480px] text-sm leading-7 text-[#75645b]">
              Aquí guardamos tus respuestas a cada sorpresa. Pequeñas notas para volver a leer juntas, cuando nos apetezca.
            </p>
          </div>

          {isLoading ? (
            <div role="status" data-testid="status-comments-loading" className="space-y-4" aria-label="Cargando las respuestas">
              {[0, 1, 2].map((item) => (
                <div key={item} className="rounded-[4px_4px_20px_4px] border border-[#9b8272]/20 bg-[#fffaf0]/65 p-5 sm:p-6">
                  <div className="mb-4 h-3 w-24 animate-pulse rounded bg-[#e8ddcd]" />
                  <div className="mb-2 h-4 w-full animate-pulse rounded bg-[#eee5d8]" />
                  <div className="h-4 w-3/4 animate-pulse rounded bg-[#eee5d8]" />
                </div>
              ))}
              <span className="sr-only">Cargando las respuestas de nosotras.</span>
            </div>
          ) : isError ? (
            <div role="alert" data-testid="status-comments-error" className="rounded-[4px_4px_22px_4px] border border-[#bd8c82]/40 bg-[#f7e9e2] px-6 py-8 text-center">
              <p className="serif text-3xl text-[#653d43]">No pudimos abrir nuestras notas</p>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#806b61]">Puede que la conexión esté descansando. Probemos otra vez.</p>
              <button type="button" data-testid="button-retry-comments" onClick={() => void loadComments(true)} className="quiet-button mt-5">
                <RefreshCw size={14} /> Volver a intentarlo
              </button>
            </div>
          ) : comments.length === 0 ? (
            <div data-testid="state-comments-empty" className="relative overflow-hidden rounded-[4px_4px_26px_4px] border border-[#b8a58f]/45 bg-[#f8f0df] px-6 py-12 text-center sm:px-10">
              <span className="mx-auto mb-5 grid h-12 w-12 place-items-center rounded-full border border-[#a45a60]/25 bg-[#f2e3dd] text-[#a45a60]" aria-hidden="true">
                <MessageCircle size={19} strokeWidth={1.5} />
              </span>
              <p className="eyebrow text-[#98545c]">todavía está en blanco</p>
              <h2 className="serif mt-3 text-4xl leading-none text-[#52363b]">La primera nota está por llegar</h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#837168]">Cuando respondas a una sorpresa, la guardaremos aquí para tenerla cerquita y volver a leerla juntas.</p>
              <button type="button" data-testid="button-open-calendar-empty" onClick={onOpenCalendar} className="primary-button mt-6">
                <Heart size={14} /> Ir a nuestro calendario
              </button>
            </div>
          ) : (
            <div className="space-y-4" aria-label="Respuestas de nosotras">
              <div className="mb-5 flex items-center justify-between gap-3">
                <p className="serif text-[25px] text-[#52363b]" data-testid="text-comments-count">
                  {comments.length} {comments.length === 1 ? 'nota nuestra' : 'notas nuestras'}
                </p>
                <span className="pill"><Heart size={12} /> para volver a leer</span>
              </div>
              {comments.map((comment) => (
                <article
                  key={comment.id}
                  data-testid={`card-calendar-comment-${comment.id}`}
                  className="relative rounded-[4px_4px_22px_4px] border border-[#9b8272]/25 bg-[rgba(255,252,244,.78)] px-5 py-5 shadow-[0_5px_16px_rgba(77,48,44,.035)] sm:px-7 sm:py-6"
                >
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[#9b8272]/20 pb-3">
                    <span className="eyebrow text-[#98545c]" data-testid={`text-comment-day-${comment.id}`}>diciembre · {String(comment.day).padStart(2, '0')}</span>
                    <time className="text-[11px] text-[#938176]" data-testid={`text-comment-timestamp-${comment.id}`} dateTime={comment.createdAt}>
                      {formatTimestamp(comment.createdAt)}
                    </time>
                  </div>
                  <p className="whitespace-pre-wrap break-words text-[15px] leading-7 text-[#5d4645]" data-testid={`text-comment-message-${comment.id}`}>{comment.message}</p>
                  <span className="pointer-events-none absolute bottom-3 right-4 font-serif text-xl italic text-[#a45a60]/45" aria-hidden="true">nosotras</span>
                </article>
              ))}
            </div>
          )}

          <footer className="mt-12 flex flex-col items-center gap-2 border-t border-[#9b8272]/25 py-7 text-center">
            <span className="serif text-[21px] italic text-[#8f5158]">todo lo bonito vuelve a nosotras</span>
            <span className="eyebrow text-[8px] text-[#9b897e]">una pequeña tradición nuestra</span>
          </footer>
        </section>
      </div>
    </main>
  );
}
