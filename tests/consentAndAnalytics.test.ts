import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CONSENT_STORAGE_KEY,
  CONSENT_VALIDITY_MS,
  buildGoogleConsentState,
  parseStoredConsent,
  readStoredConsent,
  saveStoredConsent,
} from '../src/services/consent';
import {
  ALLOWED_EVENT_PARAMS,
  initializeGa4WithConsent,
  resetAnalyticsStateForTests,
  revokeGa4Consent,
  sanitizeAnalyticsUrl,
  sanitizeEventParams,
  shouldEnableAnalyticsRuntime,
  trackAnalyticsEvent,
  trackPageView,
} from '../src/services/analytics';

function createMemoryStorage(): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  };
}

test('1. Consentimento inicial negado e modo básico mantém flags publicitárias negadas', () => {
  const initial = buildGoogleConsentState(false);
  assert.deepEqual(initial, {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });

  const granted = buildGoogleConsentState(true);
  assert.deepEqual(granted, {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
});

test('2. Persistência, recusa, expiração de 180 dias e revogação do consentimento', () => {
  const storage = createMemoryStorage();
  const t0 = Date.parse('2026-12-27T12:00:00.000Z');

  // Aceite salvo por 180 dias
  const saved = saveStoredConsent(true, storage, t0);
  assert.equal(saved.analytics, true);
  assert.equal(saved.expiresAt, t0 + CONSENT_VALIDITY_MS);

  const readValid = readStoredConsent(storage, t0 + 10_000);
  assert.equal(readValid?.analytics, true);

  // Recusa sobrescreve e persiste
  saveStoredConsent(false, storage, t0 + 20_000);
  const readRejected = readStoredConsent(storage, t0 + 30_000);
  assert.equal(readRejected?.analytics, false);

  // Após 180 dias, o registro expira e é removido
  const readExpired = parseStoredConsent(
    storage.getItem(CONSENT_STORAGE_KEY),
    t0 + 20_000 + CONSENT_VALIDITY_MS + 1,
  );
  assert.equal(readExpired, null);
  assert.equal(
    readStoredConsent(storage, t0 + 20_000 + CONSENT_VALIDITY_MS + 1),
    null,
  );
  assert.equal(storage.getItem(CONSENT_STORAGE_KEY), null);
});

test('3. Bloqueio de carregamento fora de produção e fora do domínio oficial', () => {
  assert.equal(
    shouldEnableAnalyticsRuntime({
      isProd: false,
      hostname: 'www.chalejkpiri.com.br',
      measurementId: 'G-MPJTGYTBPQ',
    }),
    false,
  );
  assert.equal(
    shouldEnableAnalyticsRuntime({
      isProd: true,
      hostname: 'localhost',
      measurementId: 'G-MPJTGYTBPQ',
    }),
    false,
  );
  assert.equal(
    shouldEnableAnalyticsRuntime({
      isProd: true,
      hostname: 'chale-jk-git-feature-reservas.vercel.app',
      measurementId: 'G-MPJTGYTBPQ',
    }),
    false,
  );
  assert.equal(
    shouldEnableAnalyticsRuntime({
      isProd: true,
      hostname: 'www.chalejkpiri.com.br',
      measurementId: '',
    }),
    false,
  );
  assert.equal(
    shouldEnableAnalyticsRuntime({
      isProd: true,
      hostname: 'www.chalejkpiri.com.br',
      measurementId: 'G-MPJTGYTBPQ',
    }),
    true,
  );
});

test('4. Prevenção de inicialização duplicada, page_view duplicado e revogação com remoção de cookies', () => {
  resetAnalyticsStateForTests();

  const appendedScripts: Array<{ src: string; attrs: Record<string, string> }> = [];
  const gtagCalls: unknown[][] = [];
  let cookieJar = '_ga=GA1.1.12345.67890; _ga_MPJTGYTBPQ=GS1.1.1; other=keep';

  const prevWindow = (globalThis as Record<string, unknown>).window;
  const prevDocument = (globalThis as Record<string, unknown>).document;

  const mockWindow: Record<string, unknown> = {
    location: {
      hostname: 'www.chalejkpiri.com.br',
      origin: 'https://www.chalejkpiri.com.br',
      search: '?utm_source=google&nome=Maria&checkin=2027-01-10',
    },
    dataLayer: [],
  };
  const mockDocument = {
    head: {
      appendChild: (el: { src: string; attrs: Record<string, string> }) => {
        appendedScripts.push(el);
      },
    },
    querySelector: (selector: string) =>
      selector === 'script[data-ga4-script="true"]' && appendedScripts.length > 0
        ? appendedScripts[0]
        : null,
    createElement: () => {
      const attrs: Record<string, string> = {};
      return {
        async: false,
        src: '',
        attrs,
        setAttribute: (k: string, v: string) => {
          attrs[k] = v;
        },
      };
    },
    get cookie() {
      return cookieJar;
    },
    set cookie(val: string) {
      const [pair] = val.split(';');
      const [name] = pair.split('=');
      if (val.includes('1970')) {
        cookieJar = cookieJar
          .split(';')
          .map((c) => c.trim())
          .filter((c) => c && !c.startsWith(`${name}=`))
          .join('; ');
      }
    },
  };

  (globalThis as Record<string, unknown>).window = mockWindow;
  (globalThis as Record<string, unknown>).document = mockDocument;

  try {
    const env = {
      isProd: true,
      hostname: 'www.chalejkpiri.com.br',
      measurementId: 'G-MPJTGYTBPQ',
    };

    // Intercepta gtag após stub inicial
    const first = initializeGa4WithConsent('G-MPJTGYTBPQ', env);
    assert.equal(first, true);
    assert.equal(appendedScripts.length, 1);
    assert.equal(
      appendedScripts[0]?.src,
      'https://www.googletagmanager.com/gtag/js?id=G-MPJTGYTBPQ',
    );

    const dataLayer = mockWindow.dataLayer as IArguments[];
    assert.equal(dataLayer.length, 4);
    for (const entry of dataLayer) {
      assert.equal(Array.isArray(entry), false);
      assert.equal(Object.prototype.toString.call(entry), '[object Arguments]');
    }
    assert.equal(dataLayer[0][0], 'consent');
    assert.equal(dataLayer[0][1], 'default');
    assert.equal(dataLayer[1][0], 'consent');
    assert.equal(dataLayer[1][1], 'update');
    assert.equal(dataLayer[2][0], 'js');
    assert.equal(dataLayer[3][0], 'config');
    assert.equal(dataLayer[3][1], 'G-MPJTGYTBPQ');

    const origGtag = mockWindow.gtag as (...args: unknown[]) => void;
    mockWindow.gtag = (...args: unknown[]) => {
      gtagCalls.push(args);
      origGtag(...args);
    };

    // Segunda chamada não duplica script nem config
    const second = initializeGa4WithConsent('G-MPJTGYTBPQ', env);
    assert.equal(second, true);
    assert.equal(appendedScripts.length, 1);

    // page_view envia URL sanitizada e evita duplicata na mesma rota/título
    const pv1 = trackPageView('/', 'Home', env);
    const pv2 = trackPageView('/', 'Home', env);
    assert.equal(pv1, true);
    assert.equal(pv2, false);

    const pvCall = gtagCalls.find((c) => c[0] === 'event' && c[1] === 'page_view');
    assert.ok(pvCall);
    assert.equal(
      (pvCall[2] as Record<string, string>).page_path,
      '/?utm_source=google',
    );

    // Revogação bloqueia coleta e limpa cookies _ga*
    revokeGa4Consent('G-MPJTGYTBPQ');
    assert.equal(mockWindow['ga-disable-G-MPJTGYTBPQ'], true);
    assert.equal(cookieJar.includes('_ga'), false);
    assert.equal(cookieJar.includes('other=keep'), true);
    assert.equal(trackPageView('/privacidade', 'Privacidade', env), false);
  } finally {
    (globalThis as Record<string, unknown>).window = prevWindow;
    (globalThis as Record<string, unknown>).document = prevDocument;
    resetAnalyticsStateForTests();
  }
});

test('5. Sanitização remove dados pessoais, mensagens WhatsApp e datas individuais de reserva', () => {
  const { pageLocation, pagePath } = sanitizeAnalyticsUrl(
    'https://www.chalejkpiri.com.br/reveillon-em-pirenopolis?utm_source=instagram&utm_medium=bio&nome=Joao&telefone=62999999999&email=a@b.com&checkin=2026-12-29&checkout=2027-01-01&text=Ola',
  );
  assert.equal(
    pagePath,
    '/reveillon-em-pirenopolis?utm_source=instagram&utm_medium=bio',
  );
  assert.equal(
    pageLocation,
    'https://www.chalejkpiri.com.br/reveillon-em-pirenopolis?utm_source=instagram&utm_medium=bio',
  );

  const sanitizedParams = sanitizeEventParams({
    channel: 'whatsapp',
    nome: 'Joel',
    telefone: '+55 62 99260-0095',
    email: 'hospede@exemplo.com',
    checkin: '2027-02-10',
    whatsapp_url: 'https://wa.me/5562992600095?text=Oi',
    nights: 3,
  });
  assert.deepEqual(sanitizedParams, {
    channel: 'whatsapp',
    nights: 3,
  });
});

test('6. Eventos personalizados respeitam consentimento, revogação, allowlist e distinção comercial', () => {
  resetAnalyticsStateForTests();
  const gtagCalls: unknown[][] = [];

  const prevWindow = (globalThis as Record<string, unknown>).window;
  const prevDocument = (globalThis as Record<string, unknown>).document;

  const mockWindow: Record<string, unknown> = {
    location: {
      hostname: 'www.chalejkpiri.com.br',
      origin: 'https://www.chalejkpiri.com.br',
      search: '',
    },
    dataLayer: [],
  };
  const mockDocument = {
    head: { appendChild: () => {} },
    querySelector: () => null,
    createElement: () => ({ async: false, src: '', setAttribute: () => {} }),
    cookie: '',
  };

  (globalThis as Record<string, unknown>).window = mockWindow;
  (globalThis as Record<string, unknown>).document = mockDocument;

  try {
    const env = {
      isProd: true,
      hostname: 'www.chalejkpiri.com.br',
      measurementId: 'G-MPJTGYTBPQ',
    };

    // Sem consentimento -> nenhum evento personalizado é disparado
    assert.equal(
      trackAnalyticsEvent(
        'booking_start',
        {
          section: 'booking_section',
          placement: 'date_bar',
          page_type: 'home',
          booking_type: 'standard',
        },
        env,
      ),
      false,
    );

    initializeGa4WithConsent('G-MPJTGYTBPQ', env);
    const origGtag = mockWindow.gtag as (...args: unknown[]) => void;
    mockWindow.gtag = (...args: unknown[]) => {
      gtagCalls.push(args);
      origGtag(...args);
    };

    // Pré-reserva envia booking_whatsapp_click com nights_count válido e NÃO dispara whatsapp_inquiry_click
    assert.equal(
      trackAnalyticsEvent(
        'booking_whatsapp_click',
        {
          section: 'booking_summary',
          placement: 'modal_actions',
          channel: 'whatsapp',
          page_type: 'home',
          booking_type: 'standard',
          nights_count: 3,
        },
        env,
      ),
      true,
    );

    // Allowlist remove campos não permitidos e textos livres/sensíveis mesmo se injetados em runtime
    const filtered = sanitizeEventParams(
      {
        section: 'booking_summary',
        placement: 'modal_actions',
        channel: 'whatsapp',
        page_type: 'home',
        booking_type: 'standard',
        nights_count: 3,
        faq_id: 'nao-permitido-aqui',
        extra_livre: 'texto livre do usuario',
        telefone: '62999999999',
      },
      'booking_whatsapp_click',
    );
    assert.deepEqual(filtered, {
      section: 'booking_summary',
      placement: 'modal_actions',
      channel: 'whatsapp',
      page_type: 'home',
      booking_type: 'standard',
      nights_count: 3,
    });
    assert.equal(ALLOWED_EVENT_PARAMS.whatsapp_inquiry_click.includes('nights_count'), false);

    // nights_count inválido (0 ou decimal) é descartado
    assert.deepEqual(
      sanitizeEventParams({ nights_count: 0, page_type: 'home' }, 'booking_dates_selected'),
      { page_type: 'home' },
    );

    // Após revogação, eventos voltam a ser bloqueados
    revokeGa4Consent('G-MPJTGYTBPQ');
    assert.equal(
      trackAnalyticsEvent(
        'faq_open',
        {
          section: 'faq',
          placement: 'accordion',
          faq_id: 'checkin',
          page_type: 'home',
        },
        env,
      ),
      false,
    );

    // Nova tentativa após novo aceite registra booking_start e airbnb_channel_click promocional
    initializeGa4WithConsent('G-MPJTGYTBPQ', env);
    assert.equal(
      trackAnalyticsEvent(
        'booking_start',
        {
          section: 'promotion_package',
          placement: 'choose_dates_cta',
          page_type: 'promotion',
          booking_type: 'promotion',
        },
        env,
      ),
      true,
    );
    assert.equal(
      trackAnalyticsEvent(
        'airbnb_channel_click',
        {
          section: 'promotion_package',
          placement: 'package_card',
          channel: 'airbnb',
          page_type: 'promotion',
          booking_type: 'promotion',
        },
        env,
      ),
      true,
    );

    const eventNames = gtagCalls
      .filter((c) => c[0] === 'event')
      .map((c) => c[1]);
    assert.deepEqual(eventNames, [
      'booking_whatsapp_click',
      'booking_start',
      'airbnb_channel_click',
    ]);
  } finally {
    (globalThis as Record<string, unknown>).window = prevWindow;
    (globalThis as Record<string, unknown>).document = prevDocument;
    resetAnalyticsStateForTests();
  }
});
