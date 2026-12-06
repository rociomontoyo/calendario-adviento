import { useEffect, useMemo, useRef, useState } from 'react';
import { ClerkProvider, SignIn, SignUp, useAuth, useClerk } from '@clerk/react';
import { publishableKeyFromHost } from '@clerk/react/internal';
import { esES } from '@clerk/localizations';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { Camera, ChevronLeft, ChevronRight, Heart, ImagePlus, LockKeyhole, MessageCircle, Pencil, RotateCcw, Save, Sparkles, X, ZoomIn } from 'lucide-react';
import { Link, Redirect, Route, Router as WouterRouter, Switch, useLocation } from 'wouter';
import { CalendarReply } from './components/CalendarReply';
import { CommentInbox } from './components/CommentInbox';
import rooftopsPhoto from '@assets/WhatsApp_Image_2026-11-17_at_21.00.23_(1)_1794945670413.jpeg';
import homePhoto from '@assets/WhatsApp_Image_2026-11-17_at_21.00.23_(2)_1794945670414.jpeg';
import playfulPhoto from '@assets/WhatsApp_Image_2026-11-17_at_21.00.23_(3)_1794945670414.jpeg';
import kitchenPhoto from '@assets/WhatsApp_Image_2026-11-17_at_21.00.23_(4)_1794945670414.jpeg';
import couchPhoto from '@assets/WhatsApp_Image_2026-11-17_at_21.00.23_(5)_1794945670414.jpeg';
import cuddlePhoto from '@assets/WhatsApp_Image_2026-11-17_at_21.00.23_(6)_1794945670415.jpeg';
import partyPhoto from '@assets/WhatsApp_Image_2026-11-17_at_21.00.23_1794945670415.jpeg';

type Category = 'frase bonita' | 'foto' | 'anécdota' | 'piropo' | 'aniversario' | 'regalo' | 'reto' | 'navidad';
type Surprise = { day: number; category: Category; title: string; content: string; image?: string };
type Mode = 'preview' | 'edit';

const STORAGE_KEY = 'nuestro-diciembre-surprises-v3';
const PREVIOUS_STORAGE_KEY = 'nuestro-diciembre-surprises-v2';
const LEGACY_STORAGE_KEY = 'nuestro-diciembre-surprises-v1';
const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');
const queryClient = new QueryClient();
const clerkAppearance = {
  options: {
    logoPlacement: 'inside' as const,
    logoLinkUrl: basePath || '/',
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: '#95525c',
    colorForeground: '#51363b',
    colorMutedForeground: '#827168',
    colorDanger: '#a33b43',
    colorBackground: '#fbf7ed',
    colorInput: '#fffdf7',
    colorInputForeground: '#452f33',
    colorNeutral: '#51363b',
    fontFamily: '"DM Sans", sans-serif',
    borderRadius: '12px',
  },
  elements: {
    cardBox: { backgroundColor: '#fbf7ed', border: '1px solid #d8cabb', borderRadius: '18px', boxShadow: '0 18px 55px rgba(37, 22, 26, .14)', width: 'min(440px, 100%)' },
    headerTitle: { color: '#51363b', fontFamily: '"Instrument Serif", serif' },
    headerSubtitle: { color: '#827168' },
    formFieldLabel: { color: '#594047' },
    formFieldInput: { color: '#452f33', backgroundColor: '#fffdf7', borderColor: '#d8cabb' },
    formButtonPrimary: { backgroundColor: '#95525c', color: '#fffaf1' },
    footerActionText: { color: '#827168' },
    footerActionLink: { color: '#95525c' },
    dividerText: { color: '#827168' },
    socialButtonsBlockButtonText: { color: '#51363b' },
  },
};
const categoryIcon: Record<Category, string> = {
  'frase bonita': 'Una frase para guardar',
  foto: 'Un lugar nuestro',
  anécdota: 'Un recuerdo favorito',
  piropo: 'Un piropo sin motivo',
  aniversario: 'Nuestra fecha especial',
  regalo: 'Un regalo para ti',
  reto: 'Un reto para nosotras',
  navidad: 'Una sorpresa navideña',
};
const categoryLabel: Record<Category, string> = {
  'frase bonita': 'frase bonita',
  foto: 'foto',
  'anécdota': 'anécdota',
  piropo: 'piropo',
  aniversario: 'ANIVERSARIO',
  regalo: 'regalo',
  reto: 'reto',
  navidad: 'Feliz Navidad',
};

const seeds: Omit<Surprise, 'day'>[] = [
  { category: 'frase bonita', title: 'Mi lugar favorito', content: 'Mi lugar favorito no sale en ningún mapa. Es donde estás tú, incluso si solo nos quedan cinco minutos antes de dormir.' },
  { category: 'foto', title: 'Un día que guardo', content: 'Esta foto nuestra entre tejados me recuerda lo bien que se siente salir a descubrir sitios juntas.', image: rooftopsPhoto },
  { category: 'piropo', title: 'Qué suerte la mía', content: 'Tienes esa forma de hacer que cualquier plan normal termine siendo mi plan favorito.' },
  { category: 'reto', title: 'El reto de esta noche', content: 'Esta noche te quiero desnuda. Ese es el reto de hoy: olvidarnos un rato del mundo y disfrutar juntas de nuestro viaje.' },
  { category: 'regalo', title: '30 minutos para ti', content: 'Tu regalo de hoy: 30 minutos de masaje, sin prisas y solo para nosotras. Tú te relajas y yo me encargo de cuidarte.' },
  { category: 'foto', title: 'Un mundo de nosotras', content: 'Esta foto en casa me encanta porque hasta en los momentos más sencillos nos lo pasamos bien.', image: homePhoto },
  { category: 'aniversario', title: 'Feliz aniversario, mi amor', content: 'Hoy celebramos nuestra historia, todo lo que hemos vivido y todo lo bonito que nos queda por compartir. Gracias por elegirme y hacer que cada día juntas sea especial. Te volvería a elegir una y mil veces.' },
  { category: 'anécdota', title: 'Nuestra primera noche juntas', content: 'Nuestra primera vez durmiendo juntas fue imposible de olvidar: no pegamos ojo por la pasión. Hay noches que se quedan con nosotras para siempre.' },
  { category: 'frase bonita', title: 'Mi equipo', content: 'Contigo no tengo que tenerlo todo resuelto. Qué bonito es saber que estamos en el mismo equipo y que nos elegimos cada día.' },
  { category: 'piropo', title: 'Pequeño aviso', content: 'Hoy solo paso a recordarte que eres preciosa. Sí, también cuando estás concentrada y no te das cuenta.' },
  { category: 'foto', title: 'Una tarde de estas', content: 'Una foto espontánea de nosotras, con nuestras caras de siempre y ninguna preocupación por posar.', image: playfulPhoto },
  { category: 'anécdota', title: 'La cobra más graciosa', content: 'El día que me hiciste una cobra fue tan gracioso que todavía me río al recordarlo. Hasta nuestros momentos más inesperados terminan siendo una anécdota de las dos.' },
  { category: 'frase bonita', title: 'Sin hacer ruido', content: 'Te quiero en las grandes ocasiones, claro. Pero sobre todo en el martes cualquiera, con sueño y la compra por guardar.' },
  { category: 'piropo', title: 'Tu risa primero', content: 'Tu risa debería tener un sitio propio en casa. Es de mis sonidos preferidos del mundo.' },
  { category: 'foto', title: 'Ese sitio', content: 'Una imagen de un día cualquiera en casa que, por estar juntas, se convirtió en un recuerdo bonito.', image: kitchenPhoto },
  { category: 'anécdota', title: 'Nuestro primer beso', content: 'El día de nuestro primer beso fue súper especial. Sentí mariposas y supe que ese momento se iba a quedar conmigo para siempre.' },
  { category: 'frase bonita', title: 'La calma también eres tú', content: 'Hay días que se ordenan con un abrazo tuyo. No arreglas el mundo, pero haces que yo pueda con él.' },
  { category: 'piropo', title: 'Tal cual eres', content: 'No hay versión mejorada de ti. La que se equivoca, insiste, se ríe fuerte y se emociona por cosas pequeñas ya me tiene.' },
  { category: 'anécdota', title: 'Nuestro finde en Benidorm', content: 'Nuestro finde en Benidorm fue de los mejores días del verano. Lo recuerdo como uno de esos viajes en los que todo se disfruta más porque estamos juntas.' },
  { category: 'foto', title: 'Un domingo lento', content: 'Nosotras en el sofá, sin prisa y abrazadas. No hace falta nada más para que sea un buen día.', image: couchPhoto },
  { category: 'frase bonita', title: 'A tu lado', content: 'No necesito que cada día sea inolvidable. Me basta con que, al final, podamos contárnoslo y reírnos juntas.' },
  { category: 'piropo', title: 'La mirada cómplice', content: 'Me basta una mirada tuya desde el otro lado de la habitación para saber que nos entendemos sin decir una palabra.' },
  { category: 'anécdota', title: 'Nos pillaron en Magma', content: 'El día que nuestras amigas nos pillaron en Magma fue súper gracioso. Todavía me río al recordarlo; solo nosotras podíamos convertir aquello en una anécdota así.' },
  { category: 'foto', title: 'Un abrazo en imagen', content: 'Esta foto me recuerda lo bien que se está cerquita de ti, sin importar qué hora sea.', image: cuddlePhoto },
  { category: 'navidad', title: 'Feliz Navidad, mi amor', content: 'Feliz Navidad, mi vida. Me encanta compartir estas fechas contigo y construir nuestras propias tradiciones. Ojalá nos queden muchísimas Navidades juntas, llenas de abrazos, risas y recuerdos bonitos. Te quiero.' },
  { category: 'anécdota', title: 'Nuestras noches en Beniarda', content: 'Las noches en Beniarda eran muy alocadas; con nosotras, cada noche acababa siendo una historia para recordar.' },
  { category: 'anécdota', title: 'Nuestra primera cita en Flamingo', content: 'Nuestra primera cita en el restaurante Flamingo fue divertidísima. Me encanta recordar lo fácil que fue reírnos juntas y pensar que aquella cita fue el comienzo de tantas historias nuestras.' },
  { category: 'foto', title: 'La postal de nosotras', content: 'Nuestra postal de una noche divertida: juntas, arregladas y listas para inventarnos otra historia.', image: partyPhoto },
  { category: 'frase bonita', title: 'Todo lo que viene', content: 'Me ilusiona lo que ya vivimos y, todavía más, todas las cosas pequeñas que aún nos esperan por vivir juntas.' },
  { category: 'anécdota', title: 'El concierto de Vanesita', content: 'En el concierto de Vanesita disfrutamos un montón. Me encantó compartir esa música contigo y vivirlo juntas; es uno de esos recuerdos que todavía me ponen de buen humor.' },
  { category: 'frase bonita', title: 'Hasta el próximo diciembre', content: 'Treinta y un días se quedan cortos para todo lo que quiero decirte. Así que seguimos mañana, nosotras dos, y todos los días que vengan.' },
];

const previousCopy: Partial<Record<number, { titles?: string[]; contents?: string[] }>> = {
  4: {
    titles: ['La primera vez que...'],
    contents: ['Me acuerdo de la primera vez que me hiciste reír de verdad. Pensé: ojalá esta risa me acompañe muchísimo tiempo. Y mira.'],
  },
  6: {
    titles: ['Nuestro pequeño mundo'],
    contents: ['Un huequito reservado para una foto de esos dos que, sin hacer nada especial, lo hacen todo especial.'],
  },
  8: {
    titles: ['El plan improvisado'],
    contents: [
      'Aquel plan que no era plan, el camino equivocado y las risas por cualquier tontería. Lo repetiría sin cambiar ni una coma.',
      'Aquel plan que no era plan, el camino equivocado y las risas por cualquier tontería. Lo repetiría contigo mil veces, siempre juntas.',
    ],
  },
  9: {
    titles: ['Mi equipo'],
    contents: [
      'Contigo no tengo que tenerlo todo resuelto. Qué descanso tan bonito es saber que estamos en el mismo equipo.',
      'Contigo no tengo que tenerlo todo resuelto. Qué bonito es saber que estamos en el mismo equipo y que nos elegimos cada día.',
    ],
  },
  11: {
    titles: ['Una tarde de estas'],
    contents: [
      'Este día pide una foto espontánea: sin posar, sin prisa, tal como somos cuando estamos a gusto.',
      'Este día pide una foto espontánea: sin posar, sin prisa, tal como somos cuando estamos juntas y a gusto.',
    ],
  },
  12: {
    titles: ['Tu manera de contar'],
    contents: ['Me encanta cuando cuentas algo con todo el cuerpo: las manos, la cara, la pausa dramática. Podría escucharte horas.'],
  },
  15: {
    titles: ['Ese sitio'],
    contents: [
      'Pon aquí una foto del lugar al que volveríamos aunque solo fuera para sentarnos un rato juntos.',
      'Pon aquí una foto del lugar al que volveríamos aunque solo fuera para sentarnos un rato juntas.',
    ],
  },
  16: {
    titles: ['La sobremesa eterna'],
    contents: ['Una cosa llevó a otra y acabamos hablando hasta que se hizo tardísimo. No recuerdo el tema exacto; sí recuerdo lo bien que estaba.'],
  },
  19: {
    titles: ['Nuestra palabra secreta'],
    contents: [
      'Tenemos expresiones que nadie más entiende y que, por eso mismo, siempre me hacen sentir en casa.',
      'Tenemos expresiones que nadie más entiende y que, por eso mismo, siempre nos hacen sentir en casa a las dos.',
    ],
  },
  20: {
    titles: ['Un domingo lento'],
    contents: [
      'Guarda aquí una imagen de esos domingos sin agenda, con ropa cómoda y la sensación de que no falta nada.',
      'Guarda aquí una imagen de esos domingos sin agenda, con ropa cómoda y nosotras dos sintiendo que no falta nada.',
    ],
  },
  21: {
    titles: ['A tu lado'],
    contents: [
      'No necesito que cada día sea inolvidable. Me basta con que, al final, podamos contárnoslo.',
      'No necesito que cada día sea inolvidable. Me basta con que, al final, podamos contárnoslo y reírnos juntas.',
    ],
  },
  22: {
    titles: ['La mirada cómplice'],
    contents: [
      'Me basta una mirada tuya desde el otro lado de la habitación para saber que estamos pensando lo mismo.',
      'Me basta una mirada tuya desde el otro lado de la habitación para saber que nos entendemos sin decir una palabra.',
    ],
  },
  23: {
    titles: ['La canción de camino'],
    contents: [
      'Esa canción que apareció justo a tiempo y convirtió el trayecto en una escena nuestra. La próxima vez la pongo yo.',
      'Esa canción que apareció justo a tiempo y convirtió nuestro camino en una escena de nosotras. La próxima vez la pongo yo.',
    ],
  },
  24: {
    titles: ['Un abrazo en imagen'],
    contents: [
      'Una foto para volver a ese abrazo que duró un segundo más de lo esperado.',
      'Una foto para volver a ese abrazo nuestro que duró un segundo más de lo esperado.',
    ],
  },
  25: {
    titles: ['Mi sí de cada día'],
    contents: [
      'Quererte no es una gran decisión que tomé una vez. Es el sí pequeño que me sale cada día cuando te miro.',
      'Quererte no es una gran decisión que tomé una vez. Es el sí pequeño que nos damos cada día cuando nos miramos.',
    ],
  },
  26: {
    titles: ['La cocina contigo'],
    contents: ['Cocinar contigo siempre incluye una receta, algo que se quema un poco y una conversación que se me olvida terminar.'],
  },
  28: {
    titles: ['La postal de nosotros'],
    contents: ['Aquí cabe nuestra postal imperfecta: quizá movida, quizá con los ojos cerrados, pero exactamente nuestra.'],
  },
  29: {
    titles: ['Todo lo que viene'],
    contents: [
      'Me ilusiona lo que ya vivimos y, todavía más, todas las cosas pequeñas que aún no sabemos que nos esperan.',
      'Me ilusiona lo que ya vivimos y, todavía más, todas las cosas pequeñas que aún nos esperan por vivir juntas.',
    ],
  },
  30: {
    titles: ['Un detalle que no olvido'],
    contents: ['A veces vuelvo a aquel gesto tuyo que quizá para ti fue pequeño. Para mí fue la prueba de que sabes querer bonito.'],
  },
  31: {
    titles: ['Hasta el próximo diciembre'],
    contents: [
      'Treinta y un días se quedan cortos para todo lo que quiero decirte. Así que seguimos mañana, y pasado, y todos los días que vengan.',
      'Treinta y un días se quedan cortos para todo lo que quiero decirte. Así que seguimos mañana, nosotras dos, y todos los días que vengan.',
    ],
  },
};

function makeLegacySeed(): Surprise[] {
  return seeds.map((item, index) => ({ ...item, day: index + 1 }));
}

function makeSeed(): Surprise[] {
  const legacySeeds = makeLegacySeed();
  const calendar = legacySeeds.slice(0, 25);
  calendar[9] = { ...legacySeeds[29], day: 10 };
  return calendar;
}

function loadSurprises(): Surprise[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed: unknown = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length === 25) {
        return parsed.map((value, index) => ({ ...(value as Surprise), day: index + 1 }));
      }
    }

    const previousStored = localStorage.getItem(PREVIOUS_STORAGE_KEY);
    if (previousStored) {
      const parsed: unknown = JSON.parse(previousStored);
      if (Array.isArray(parsed) && parsed.length === 25) {
        return parsed.map((value, index) => ({
          ...(value as Surprise),
          ...(index === 24 ? { category: 'navidad' as const } : {}),
          day: index + 1,
        }));
      }
    }

    const legacyStored = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacyStored) {
      const parsed: unknown = JSON.parse(legacyStored);
      if (Array.isArray(parsed) && parsed.length === 31) {
        const legacySeeds = makeLegacySeed();
        const currentSeeds = makeSeed();
        const normalized = parsed.map((value, index) => {
          const surprise = value as Surprise;
          const old = previousCopy[index + 1];
          const legacySeed = legacySeeds[index];
          return {
            ...surprise,
            day: index + 1,
            ...(old?.titles?.includes(surprise.title) ? { title: legacySeed.title } : {}),
            ...(old?.contents?.includes(surprise.content) ? { content: legacySeed.content } : {}),
            ...(surprise.image === undefined && legacySeed.image ? { image: legacySeed.image } : {}),
          };
        });

        return currentSeeds.map((current, index) => {
          if (index === 9) return { ...(normalized[29] ?? current), day: 10 };
          if (index === 3 || index === 4 || index === 6 || index === 24) return current;
          return { ...(normalized[index] ?? current), day: index + 1 };
        });
      }
    }
  } catch {
    // A damaged or unavailable local save should never keep the calendar from opening.
  }
  return makeSeed();
}

function CalendarApp() {
  const { isSignedIn } = useAuth();
  const [, setLocation] = useLocation();
  const [surprises, setSurprises] = useState<Surprise[]>(loadSurprises);
  const creatorMode = new URLSearchParams(window.location.search).get('modo') === 'crear';
  const [mode, setMode] = useState<Mode>(creatorMode ? 'edit' : 'preview');
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [photoExpanded, setPhotoExpanded] = useState(false);
  const [saveNote, setSaveNote] = useState('');
  const [today, setToday] = useState(() => new Date());
  const openThroughDay = today.getMonth() < 11 ? 0 : today.getMonth() === 11 ? Math.min(today.getDate(), 25) : 25;
  const canOpenDay = (day: number) => mode === 'edit' || day <= openThroughDay;

  useEffect(() => {
    const refreshDate = () => setToday(new Date());
    const timer = window.setInterval(refreshDate, 60_000);
    document.addEventListener('visibilitychange', refreshDate);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refreshDate);
    };
  }, []);

  const selected = useMemo(
    () => selectedDay === null ? null : surprises.find((item) => item.day === selectedDay) ?? null,
    [selectedDay, surprises],
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(surprises));
      setSaveNote('Tus cambios se guardan en este dispositivo.');
    } catch {
      setSaveNote('No se pudo guardar. Prueba con una imagen más pequeña.');
    }
  }, [surprises]);

  useEffect(() => {
    if (selectedDay === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (photoExpanded) setPhotoExpanded(false);
        else setSelectedDay(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedDay, photoExpanded]);

  useEffect(() => {
    if (!photoExpanded) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [photoExpanded]);

  useEffect(() => {
    if (mode === 'preview' && selectedDay !== null && selectedDay > openThroughDay) {
      setSelectedDay(null);
    }
  }, [mode, openThroughDay, selectedDay]);

  const updateSelected = (patch: Partial<Surprise>) => {
    if (selectedDay === null) return;
    setSurprises((current) => current.map((item) => item.day === selectedDay ? { ...item, ...patch } : item));
  };
  const openDay = (day: number) => {
    if (canOpenDay(day)) {
      setPhotoExpanded(false);
      setSelectedDay(day);
    }
  };
  const closeDialog = () => {
    setPhotoExpanded(false);
    setSelectedDay(null);
  };
  const navigateDay = (step: number) => {
    if (selectedDay === null) return;
    const nextDay = selectedDay + step;
    if (nextDay >= 1 && nextDay <= 25 && canOpenDay(nextDay)) {
      setPhotoExpanded(false);
      setSelectedDay(nextDay);
    }
  };
  const availabilityText = mode === 'edit'
    ? 'Toca cualquier fecha para preparar su sorpresa.'
    : openThroughDay === 0
      ? 'La primera sorpresa se abre el 1 de diciembre.'
      : openThroughDay === 25
        ? 'Ya podéis abrir las 25 sorpresas.'
        : `Hoy podéis abrir hasta el día ${openThroughDay}. La siguiente se desbloquea mañana.`;
  const resetCalendar = () => {
    if (window.confirm('¿Volvemos a los textos originales? Se perderán tus cambios guardados.')) {
      setSurprises(makeSeed());
      setSaveNote('Calendario restaurado a los textos originales.');
    }
  };

  return (
    <main className="app-shell">
      <div className="content-wrap">
        <header className="flex flex-wrap items-center justify-between gap-4 pt-7 sm:pt-9">
          <Link href="/calendario" aria-label="Nuestro diciembre, inicio" className="flex items-center gap-3 text-inherit no-underline">
            <span className="grid h-10 w-10 place-items-center rounded-full border border-[#a75c61]/30 bg-[#f7e6df] text-[#944d58]">
              <Heart size={17} strokeWidth={1.7} />
            </span>
            <span>
              <span className="block serif text-[20px] leading-none">nuestro diciembre</span>
              <span className="eyebrow mt-1.5 block text-[#89756a]">una cosa bonita al día</span>
            </span>
          </Link>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/inbox" className="quiet-button !px-3 !py-2" data-testid="button-open-inbox"><MessageCircle size={14} /> {isSignedIn ? 'Respuestas' : 'Mi bandeja'}</Link>
            {creatorMode && (
              <div className="mode-switch" role="group" aria-label="Modo del calendario">
                <button type="button" data-testid="button-mode-preview" className={mode === 'preview' ? 'active' : ''} aria-pressed={mode === 'preview'} onClick={() => setMode('preview')}>
                  <Heart size={14} /> Para ella
                </button>
                <button type="button" data-testid="button-mode-edit" className={mode === 'edit' ? 'active' : ''} aria-pressed={mode === 'edit'} onClick={() => setMode('edit')}>
                  <Pencil size={13} /> Personalizar
                </button>
              </div>
            )}
          </div>
        </header>

        <section className="relative grid items-end gap-6 pb-8 pt-14 sm:grid-cols-[1fr_auto] sm:pb-11 sm:pt-20">
          <div className="fade-up max-w-[660px]">
            <p className="eyebrow mb-4 flex items-center gap-2 text-[#98545c]"><span className="h-px w-7 bg-[#98545c]/55" /> diciembre, del 1 al 25</p>
            <h1 className="serif max-w-[650px] text-[clamp(3.4rem,9vw,7.2rem)] leading-[.83] tracking-[-.045em] text-[#4d3038]">
              Veinticinco días,<br /><em className="text-[#a45a60]">siendo nosotras.</em>
            </h1>
            <p className="mt-6 max-w-[465px] text-[14px] leading-7 text-[#75645b] sm:text-[15px]">
              Un pequeño secreto para abrir despacito. Cada día guarda algo de nosotras: una frase, una foto, un recuerdo o una razón más para querernos.
            </p>
          </div>
          <div className="relative hidden h-[190px] w-[182px] items-center justify-center sm:flex">
            <span className="absolute left-5 top-0 h-[145px] w-[116px] rotate-[-9deg] rounded-[3px] border border-[#b6a483]/60 bg-[#e5d9bc] shadow-[0_12px_26px_rgba(71,47,42,.1)]" />
            <span className="absolute left-11 top-4 h-[145px] w-[116px] rotate-[7deg] rounded-[3px] border border-[#c7b89b] bg-[#f8f0dc] shadow-[0_12px_26px_rgba(71,47,42,.1)]" />
              <span className="relative z-10 flex h-[145px] w-[116px] rotate-[1deg] flex-col items-center justify-center border border-[#bdab8d] bg-[#efe4c9] text-[#7e5550] shadow-[0_12px_26px_rgba(71,47,42,.12)]">
              <span className="serif text-[56px] leading-none">25</span><span className="eyebrow mt-2 text-[8px]">razones</span>
            </span>
            <span className="ornament right-1 top-0 text-2xl">✳</span>
            <span className="ornament bottom-0 left-2 text-3xl">·</span>
          </div>
        </section>

        <section aria-labelledby="calendar-heading" className="pb-12">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-[#9b8272]/25 pb-3">
            <div>
              <h2 id="calendar-heading" className="serif text-[28px] leading-none text-[#52363b]">Una sorpresa al día</h2>
              <p className="mt-2 text-xs text-[#837168]">{availabilityText}</p>
              {mode === 'preview' && <p className="mt-1 text-xs text-[#837168]">La caja para responder aparece al final de cada sorpresa, cuando se desbloquea.</p>}
            </div>
            <div className="flex items-center gap-2">
              {mode === 'preview' && <Link href="/inbox" className="quiet-button !px-3 !py-2" data-testid="button-open-inbox-calendar"><MessageCircle size={13} /> Ver respuestas</Link>}
              <span className="pill"><Sparkles size={12} /> 25 sorpresas</span>
              {mode === 'edit' && <button type="button" className="quiet-button !px-3 !py-2" data-testid="button-reset-calendar" onClick={resetCalendar}><RotateCcw size={13} /> Restaurar</button>}
            </div>
          </div>

          <div className="calendar-grid" aria-label="Calendario de diciembre">
            {surprises.map((surprise, index) => (
              <button
                key={surprise.day}
                type="button"
                data-testid={`button-open-day-${surprise.day}`}
                className={`day-card p-3.5 fade-up is-${surprise.category.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(' ', '-')}${canOpenDay(surprise.day) ? '' : ' is-locked'}`}
                disabled={!canOpenDay(surprise.day)}
                style={{ animationDelay: `${Math.min(index * 18, 300)}ms` }}
                aria-label={canOpenDay(surprise.day) ? `${mode === 'edit' ? 'Editar' : 'Abrir'} día ${surprise.day}: ${surprise.title}` : `Día ${surprise.day}, cerrado hasta el ${surprise.day} de diciembre`}
                aria-disabled={!canOpenDay(surprise.day)}
                onClick={() => openDay(surprise.day)}
              >
                <span className="day-spark" aria-hidden="true">{canOpenDay(surprise.day) ? (surprise.category === 'foto' ? '○' : surprise.category === 'aniversario' || surprise.category === 'piropo' ? '♡' : surprise.category === 'regalo' || surprise.category === 'navidad' ? '✦' : surprise.category === 'reto' ? '!' : surprise.category === 'anécdota' ? '…' : '✳') : <LockKeyhole size={14} />}</span>
                <span className="day-num">{String(surprise.day).padStart(2, '0')}</span>
                <span className={`day-label${surprise.category === 'navidad' ? ' day-label-christmas' : ''}`}>{canOpenDay(surprise.day) ? categoryLabel[surprise.category] : 'cerrado'}</span>
              </button>
            ))}
          </div>
          <div className="mt-6 flex flex-col justify-between gap-2 border-t border-[#9b8272]/25 pt-4 text-[11px] text-[#8a776e] sm:flex-row">
            <span className="flex items-center gap-2"><span className="inline-block h-2 w-2 rounded-full bg-[#a45a60]" /> {mode === 'edit' ? 'Modo creadora: prepara las sorpresas de nosotras.' : 'Las fechas futuras permanecen cerradas hasta su día.'}</span>
            <span role="status" data-testid="status-local-save">{saveNote || 'Tus cambios se guardan en este dispositivo.'}</span>
          </div>
        </section>

        <footer className="flex flex-col items-center gap-2 border-t border-[#9b8272]/25 py-7 text-center">
          <span className="serif text-[21px] italic text-[#8f5158]">hecho con cariño, para nosotras</span>
          <span className="eyebrow text-[8px] text-[#9b897e]">una pequeña tradición nuestra</span>
        </footer>
      </div>

      {selected && (
        <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closeDialog(); }}>
          <section className="dialog-card" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
            <div className="flex items-center justify-between border-b border-[#d9cbbb] px-5 py-4 sm:px-7">
              <div className="eyebrow text-[#92515b]">diciembre · {String(selected.day).padStart(2, '0')}</div>
              <div className="flex items-center gap-2">
                {mode === 'preview' && <button type="button" className="quiet-button !h-9 !w-9 !p-0" aria-label="Día anterior" data-testid="button-previous-day" onClick={() => navigateDay(-1)}><ChevronLeft size={17} /></button>}
                {mode === 'preview' && <button type="button" className="quiet-button !h-9 !w-9 !p-0" aria-label="Día siguiente" data-testid="button-next-day" onClick={() => navigateDay(1)}><ChevronRight size={17} /></button>}
                <button type="button" className="quiet-button !h-9 !w-9 !p-0" aria-label="Cerrar" data-testid="button-close-dialog" onClick={closeDialog}><X size={17} /></button>
              </div>
            </div>

            {mode === 'edit' ? (
              <div className="p-5 sm:p-7">
                <div className="mb-6">
                  <p className="eyebrow mb-2 text-[#a16963]">tu sorpresa, tus palabras</p>
                  <h2 id="dialog-title" className="serif text-4xl text-[#51363b]">Día {selected.day}</h2>
                  <p className="mt-2 text-sm leading-6 text-[#827168]">Personaliza la fecha. Todo queda guardado en este navegador.</p>
                </div>
                <div className="space-y-4">
                  <label className="block">
                    <span className="eyebrow mb-2 block text-[#7e665f]">Tipo de sorpresa</span>
                    <select className="field" data-testid="select-day-category" value={selected.category} onChange={(event) => updateSelected({ category: event.target.value as Category })}>
                      <option value="frase bonita">Frase bonita</option>
                      <option value="foto">Foto</option>
                      <option value="anécdota">Anécdota</option>
                      <option value="piropo">Piropo</option>
                      <option value="aniversario">ANIVERSARIO</option>
                      <option value="regalo">Regalo</option>
                      <option value="reto">Reto</option>
                      <option value="navidad">Feliz Navidad</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="eyebrow mb-2 block text-[#7e665f]">Título</span>
                    <input className="field" data-testid="input-day-title" maxLength={70} value={selected.title} onChange={(event) => updateSelected({ title: event.target.value })} placeholder="Ponle un título a este recuerdo" />
                  </label>
                  <label className="block">
                    <span className="eyebrow mb-2 block text-[#7e665f]">Lo que quieres decirle</span>
                    <textarea className="field min-h-[132px] resize-y leading-6" data-testid="textarea-day-content" maxLength={1500} value={selected.content} onChange={(event) => updateSelected({ content: event.target.value })} placeholder="Escribe algo solo vuestro..." />
                    <span className="mt-1 block text-right text-[10px] text-[#9a887d]">{selected.content.length}/1500</span>
                  </label>
                  {selected.category === 'foto' && (
                    <div className="rounded-xl border border-[#e0d2c2] bg-[#f5eee2] p-4">
                      <div className="mb-3 flex items-start gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#e8d8c5] text-[#8c5555]"><Camera size={16} /></span>
                        <div>
                          <p className="text-sm font-semibold text-[#594047]">Una foto de nosotras</p>
                          <p className="mt-1 text-xs leading-5 text-[#88766b]">Añade una imagen a este día de foto. Se guarda en este navegador.</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="file-label" htmlFor={`photo-upload-${selected.day}`}><ImagePlus size={15} /> {selected.image ? 'Cambiar foto' : 'Elegir foto'}</label>
                        <input
                          id={`photo-upload-${selected.day}`}
                          className="file-input"
                          type="file"
                          accept="image/*"
                          data-testid="input-day-photo"
                          onChange={(event) => {
                            const file = event.currentTarget.files?.[0];
                            if (!file) return;
                            if (file.size > 4_000_000) {
                              setSaveNote('La imagen pesa más de 4 MB. Elige una más pequeña.');
                              event.currentTarget.value = '';
                              return;
                            }
                            const reader = new FileReader();
                            reader.onload = () => {
                              if (typeof reader.result === 'string') {
                                updateSelected({ image: reader.result, category: 'foto' });
                                setSaveNote('Foto añadida. Se guarda en este dispositivo.');
                              }
                            };
                            reader.readAsDataURL(file);
                            event.currentTarget.value = '';
                          }}
                        />
                        {selected.image && <button type="button" className="text-xs font-semibold text-[#95525c] underline underline-offset-4" data-testid="button-remove-photo" onClick={() => updateSelected({ image: '' })}>Quitar foto</button>}
                      </div>
                      {selected.image && (
                        <button
                          type="button"
                          className="photo-expand-button editor-photo-button"
                          aria-label="Ampliar foto para verla completa"
                          onClick={() => setPhotoExpanded(true)}
                        >
                          <img src={selected.image} alt="Vista previa de la foto de esta sorpresa" className="editor-photo-preview" />
                          <span className="photo-zoom-hint"><ZoomIn size={14} /> Ver foto completa</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-[#ded0c0] pt-5">
                  <span className="flex items-center gap-2 text-[11px] text-[#85736a]"><Save size={13} /> Guardado automático</span>
                  <button type="button" className="primary-button" data-testid="button-done-editing" onClick={closeDialog}>Listo <ChevronRight size={15} /></button>
                </div>
              </div>
            ) : (
              <div className="p-6 sm:p-9">
                <div className="mb-6 flex items-center gap-2">
                  <span className="pill"><Sparkles size={12} /> {categoryIcon[selected.category]}</span>
                  <span className="eyebrow text-[#a08472]">un secreto para ti</span>
                </div>
                {selected.category === 'foto' && selected.image && (
                  <button
                    type="button"
                    className="photo-expand-button"
                    aria-label="Ampliar foto para verla completa"
                    onClick={() => setPhotoExpanded(true)}
                  >
                    <img src={selected.image} alt="Un recuerdo de nosotras" className="dialog-photo rounded-sm" />
                    <span className="photo-zoom-hint"><ZoomIn size={14} /> Ver foto completa</span>
                  </button>
                )}
                {!selected.image && selected.category === 'foto' && (
                  <div className="mb-7 flex min-h-[148px] flex-col items-center justify-center rounded-sm border border-dashed border-[#c9b39e] bg-[#f2eadc] px-6 text-center">
                    <Camera size={22} strokeWidth={1.4} className="mb-3 text-[#9c6562]" />
                    <p className="serif text-xl text-[#73555a]">Aquí va una foto de nosotras</p>
                    <p className="mt-1 max-w-sm text-xs leading-5 text-[#907d72]">Entra en Personalizar para poner una imagen que sea solo vuestra.</p>
                  </div>
                )}
                <p className="eyebrow mb-3 text-[#a16963]">día {String(selected.day).padStart(2, '0')} · {categoryLabel[selected.category]}</p>
                <h2 id="dialog-title" className="serif mb-5 text-[clamp(2.7rem,8vw,4.4rem)] leading-[.92] text-[#4d3038]">{selected.title || 'Una sorpresa para ti'}</h2>
                <p className="max-w-[490px] whitespace-pre-wrap text-[15px] leading-7 text-[#725f57]">{selected.content}</p>
                {mode === 'preview' && <CalendarReply key={selected.day} day={selected.day} />}
                <div className="mt-8 flex items-center justify-between border-t border-[#ded0c0] pt-5">
                  {selected.day > 1 && <button type="button" className="quiet-button" data-testid="button-previous-surprise" onClick={() => navigateDay(-1)}><ChevronLeft size={15} /> Anterior</button>}
                  <span className="serif text-lg italic text-[#a15b61]">con todo mi cariño</span>
                  {selected.day < openThroughDay && <button type="button" className="quiet-button" data-testid="button-next-surprise" onClick={() => navigateDay(1)}>Siguiente <ChevronRight size={15} /></button>}
                </div>
              </div>
            )}
          </section>
        </div>
      )}
      {photoExpanded && selected?.category === 'foto' && selected.image && (
        <div
          className="photo-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Foto completa del día ${selected.day}`}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPhotoExpanded(false);
          }}
        >
          <button
            type="button"
            className="photo-lightbox-close"
            aria-label="Cerrar foto ampliada"
            onClick={() => setPhotoExpanded(false)}
          >
            <X size={21} />
          </button>
          <img src={selected.image} alt="Foto completa de nosotras" className="photo-lightbox-image" />
          <p className="photo-lightbox-help">Pulsa Escape o toca fuera de la foto para cerrar</p>
        </div>
      )}
    </main>
  );
}

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || '/'
    : path;
}

function HomeRoute() {
  const { isLoaded, isSignedIn } = useAuth();
  const creatorMode = new URLSearchParams(window.location.search).get('modo') === 'crear';
  if (isLoaded && isSignedIn && !creatorMode) return <Redirect to="/inbox" />;
  return <CalendarApp />;
}

function InboxRoute() {
  const { isLoaded, isSignedIn } = useAuth();
  const { signOut } = useClerk();
  const [, setLocation] = useLocation();

  if (!isLoaded) {
    return <main className="auth-shell"><p className="serif text-2xl text-[#51363b]">Abriendo tu bandeja…</p></main>;
  }

  if (!isSignedIn) {
    return (
      <main className="auth-shell">
        <div className="auth-card">
          <span className="grid h-12 w-12 place-items-center rounded-full border border-[#a75c61]/30 bg-[#f7e6df] text-[#944d58]"><Heart size={20} /></span>
          <p className="eyebrow mt-5 text-[#98545c]">nuestro diciembre</p>
          <h1 className="serif mt-2 text-4xl text-[#51363b]">Tu bandeja es privada</h1>
          <p className="mt-3 text-sm leading-6 text-[#827168]">Inicia sesión con tu cuenta para leer las respuestas que te dejen en el calendario.</p>
          <button type="button" className="primary-button mt-6 w-full justify-center" data-testid="button-inbox-sign-in" onClick={() => setLocation('/sign-in')}>Entrar a mi cuenta <ChevronRight size={15} /></button>
          <Link href="/" className="mt-5 inline-block text-sm font-semibold text-[#95525c] underline underline-offset-4">Volver al calendario</Link>
        </div>
      </main>
    );
  }

  return (
    <CommentInbox
      onOpenCalendar={() => setLocation('/calendario?modo=crear')}
      onSignOut={() => { void signOut({ redirectUrl: basePath || '/' }); }}
    />
  );
}

function SignInPage() {
  return (
    <main className="auth-shell">
      <div className="auth-card">
        <p className="eyebrow text-[#98545c]">nuestro diciembre</p>
        <h1 className="serif mt-2 text-4xl text-[#51363b]">Bandeja de respuestas</h1>
        <p className="mb-6 mt-3 text-sm leading-6 text-[#827168]">Entra para leer los comentarios que te deja en cada sorpresa.</p>
        <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
        <Link href="/" className="mt-5 inline-block text-sm font-semibold text-[#95525c] underline underline-offset-4">Volver al calendario</Link>
      </div>
    </main>
  );
}

function SignUpPage() {
  return (
    <main className="auth-shell">
      <div className="auth-card">
        <p className="eyebrow text-[#98545c]">nuestro diciembre</p>
        <h1 className="serif mt-2 text-4xl text-[#51363b]">Crea tu acceso privado</h1>
        <p className="mb-6 mt-3 text-sm leading-6 text-[#827168]">Esta cuenta te permitirá leer las respuestas del calendario.</p>
        <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
        <Link href="/" className="mt-5 inline-block text-sm font-semibold text-[#95525c] underline underline-offset-4">Volver al calendario</Link>
      </div>
    </main>
  );
}

function NotFound() {
  return (
    <main className="auth-shell">
      <div className="auth-card">
        <p className="eyebrow text-[#98545c]">nuestro diciembre</p>
        <h1 className="serif mt-2 text-4xl text-[#51363b]">No encontramos esta página</h1>
        <Link href="/" className="mt-5 inline-block text-sm font-semibold text-[#95525c] underline underline-offset-4">Volver al calendario</Link>
      </div>
    </main>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const client = useQueryClient();
  const previousUserId = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (previousUserId.current !== undefined && previousUserId.current !== userId) {
        client.clear();
      }
      previousUserId.current = userId;
    });
    return unsubscribe;
  }, [addListener, client]);

  return null;
}

function ClerkRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={esES}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <Switch>
          <Route path="/" component={HomeRoute} />
          <Route path="/calendario" component={CalendarApp} />
          <Route path="/inbox" component={InboxRoute} />
          <Route path="/sign-in/*?" component={SignInPage} />
          <Route path="/sign-up/*?" component={SignUpPage} />
          <Route component={NotFound} />
        </Switch>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <ClerkRoutes />
    </WouterRouter>
  );
}

export default App;
