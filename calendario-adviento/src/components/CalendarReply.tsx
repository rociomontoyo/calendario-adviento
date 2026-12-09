import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Heart, Send } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';

const SUPABASE_URL = 'https://wmffqokuwkxlpkgwojyl.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_lwLiNQIv6qEwgcLafwRYdA_XbA8qoAq';

const replySchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, 'Escribe algo para nosotras.')
    .max(800, 'Tu respuesta puede tener hasta 800 caracteres.'),
});

type ReplyValues = z.infer<typeof replySchema>;

async function saveSupabaseReply(day: number, message: string) {
  const endpoint = `${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/calendar_comments`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_PUBLISHABLE_KEY,
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({ day, message }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new Error(`HTTP ${response.status}: ${errorText || 'Error al guardar'}`);
  }
}

export function CalendarReply({ day }: { day: number }) {
  const [sent, setSent] = useState(false);
  const [requestError, setRequestError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const form = useForm<ReplyValues>({
    resolver: zodResolver(replySchema),
    defaultValues: { message: '' },
  });

  const submitReply = async (values: ReplyValues) => {
    setSent(false);
    setRequestError('');
    setIsSaving(true);

    try {
      await saveSupabaseReply(day, values.message.trim());
      form.reset({ message: '' });
      setSent(true);
    } catch (err) {
      const detail = err instanceof Error ? err.message : '';
      setRequestError(
        detail
          ? `No se pudo guardar tu respuesta (${detail}).`
          : 'No se pudo guardar tu respuesta. Prueba de nuevo dentro de un momento.',
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section
      className="mt-7 border-t border-[#9b8272]/25 pt-6"
      aria-labelledby={`reply-title-${day}`}
    >
      <div className="mb-4 flex items-start gap-3">
        <span
          className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#a75c61]/20 bg-[#f3e4dc] text-[#94515a]"
          aria-hidden="true"
        >
          <Heart size={15} strokeWidth={1.7} />
        </span>
        <div>
          <p className="eyebrow mb-1 text-[#98545c]">solo para nosotras</p>
          <h3
            id={`reply-title-${day}`}
            className="serif text-[25px] leading-none text-[#52363b]"
          >
            Tu respuesta al día {day}
          </h3>
          <p className="mt-2 text-xs leading-5 text-[#837168]">
            Déjame aquí lo que te nazca. Este rinconcito es nuestro.
          </p>
        </div>
      </div>

      <Form {...form}>
        <form className="space-y-3" onSubmit={form.handleSubmit(submitReply)}>
          <FormField
            control={form.control}
            name="message"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="eyebrow text-[#7e665f]">
                  Lo que quieres decirme
                </FormLabel>
                <FormControl>
                  <textarea
                    {...field}
                    data-testid="textarea-calendar-reply"
                    className="field min-h-[112px] resize-y leading-6"
                    maxLength={800}
                    placeholder="Escribe algo solo nuestro…"
                    aria-label={`Tu respuesta para el día ${day}`}
                    onChange={(event) => {
                      field.onChange(event);
                      setSent(false);
                      setRequestError('');
                    }}
                  />
                </FormControl>
                <FormDescription className="flex justify-between text-[11px] text-[#958278]">
                  <span>Hasta 800 caracteres, con todo nuestro cariño.</span>
                  <span data-testid="text-reply-character-count">
                    {field.value.length}/800
                  </span>
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {sent && (
            <p
              role="status"
              data-testid="status-reply-success"
              className="text-sm text-[#55715a]"
            >
              Tu respuesta ya está guardada. La leeré pensando en nosotras.
            </p>
          )}
          {requestError && (
            <p
              role="alert"
              data-testid="status-reply-error"
              className="text-sm text-[#9a414c]"
            >
              {requestError}
            </p>
          )}

          <button
            type="submit"
            data-testid="button-submit-calendar-reply"
            className="primary-button"
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <span
                  className="h-3.5 w-3.5 animate-pulse rounded-full bg-[#fff8ed]/70"
                  aria-hidden="true"
                />{' '}
                Guardando nuestra nota…
              </>
            ) : (
              <>
                <Send size={14} /> Dejar mi respuesta
              </>
            )}
          </button>
        </form>
      </Form>
    </section>
  );
}

export default CalendarReply;
