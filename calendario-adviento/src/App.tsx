import { useEffect, useMemo, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Camera, ChevronLeft, ChevronRight, Heart, ImagePlus, LockKeyhole, MessageCircle, Pencil, RotateCcw, Save, Sparkles, X, ZoomIn } from 'lucide-react';
import { Link, Route, Router as WouterRouter, Switch, useLocation } from 'wouter';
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
const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');
const queryClient = new QueryClient();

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
  { category: 'anécdota', title: 'La cobra más graciosa', content:
