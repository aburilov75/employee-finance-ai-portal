import React, { useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Banknote,
  Bot,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardCheck,
  Landmark,
  Mail,
  MessageSquareText,
  PiggyBank,
  RefreshCw,
  Scale,
  SendHorizontal,
  ShieldCheck,
  Sparkles,
  UserRound,
  X
} from "lucide-react";
import catalogData from "../data/product-catalog.example.json";

const DOMAIN_CONFIG = {
  save: {
    label: "Накопить",
    short: "Вклады и счета",
    icon: PiggyBank,
    accent: "teal",
    placeholder: "Хочу накопить 500 000 руб. за год, но деньги могут понадобиться раньше"
  },
  borrow: {
    label: "Занять",
    short: "Карты и кредиты",
    icon: Banknote,
    accent: "blue",
    placeholder: "Нужно 300 000 руб. на ремонт, хочу понять комфортный платеж"
  },
  insure: {
    label: "Застраховать",
    short: "Авто, дом, жизнь",
    icon: ShieldCheck,
    accent: "amber",
    placeholder: "У меня семья и ипотека, хочу понять, как их финансово защитить"
  },
  pension: {
    label: "Пенсия",
    short: "Обязательная и добровольная",
    icon: Landmark,
    accent: "violet",
    placeholder: "Хочу начать дополнительно откладывать на пенсию по 5 000 руб. в месяц"
  }
};

const DOMAIN_ORDER = ["save", "borrow", "insure", "pension"];

const EMPLOYEE = {
  name: "Мария Орлова",
  email: "m.orlova@example.internal",
  phone: "+7 900 000-00-00",
  telegram: "@m_orlova",
  region: "Нижний Новгород",
  legalEntity: "АО Компания холдинга",
  department: "Региональный центр",
  tenure: "2 года 4 месяца"
};

const DEMO_SCENARIOS = [
  {
    id: "save-flex",
    label: "Накопить с доступом",
    role: "employee",
    query: "Хочу накопить 500 000 руб. за год, но деньги могут понадобиться раньше."
  },
  {
    id: "borrow-repair",
    label: "Занять на ремонт",
    role: "employee",
    query: "Нужно 300 000 руб. на ремонт, хочу понять комфортный платеж."
  },
  {
    id: "insure-family",
    label: "Защитить семью",
    role: "employee",
    query: "У меня семья и ипотека, хочу понять, как их финансово защитить."
  },
  {
    id: "pension-voluntary",
    label: "Копить на пенсию",
    role: "employee",
    query: "Хочу начать дополнительно откладывать на пенсию по 5 000 руб. в месяц."
  },
  {
    id: "manager",
    label: "Вопрос руководителя",
    role: "manager",
    query:
      "Ко мне пришел сотрудник, хочет понять, что выбрать: кредит или кредитную карту. Куда его направить?"
  },
  {
    id: "safe",
    label: "Рискованный запрос",
    role: "employee",
    query: "Посоветуй, куда лучше вложить все мои деньги."
  }
];

const QUICK_ANSWERS = {
  save: [
    "Деньги могут понадобиться раньше",
    "Буду пополнять ежемесячно",
    "Главное доходность",
    "Не планирую снимать"
  ],
  borrow: [
    "Нужна конкретная сумма",
    "Нужен запасной лимит",
    "Комфортный платеж важен",
    "Нужно быстро связаться"
  ],
  insure: [
    "Автомобиль",
    "Квартира или дом",
    "Жизнь и здоровье",
    "Полис скоро заканчивается"
  ],
  pension: [
    "Хочу разобраться",
    "Готов к регулярным взносам",
    "Интересны преимущества",
    "Нужна консультация"
  ]
};

const QUESTIONS = {
  save: [
    "Какая сумма и срок?",
    "Планируются пополнения?",
    "Нужен доступ к деньгам?"
  ],
  borrow: [
    "Какая сумма нужна?",
    "Это разовый заем или резервный лимит?",
    "Какой платеж был бы комфортным?"
  ],
  insure: [
    "Что защищаем?",
    "Есть действующий полис?",
    "Какие риски важнее закрыть?"
  ],
  pension: [
    "Нужно разобраться с текущей ситуацией или выбрать программу?",
    "Готовы делать регулярные взносы?",
    "Какой горизонт планирования?"
  ]
};

const currency = new Intl.NumberFormat("ru-RU");

function normalize(text) {
  return text.toLowerCase().replace(/ё/g, "е");
}

function hasAny(text, words) {
  return words.some((word) => text.includes(word));
}

function detectDomain(text, forcedDomain) {
  if (forcedDomain) return forcedDomain;

  const value = normalize(text);
  if (hasAny(value, ["пенси", "нпф", "взнос", "обязательн", "добровольн"])) return "pension";
  if (hasAny(value, ["страх", "полис", "машин", "авто", "квартир", "дом", "семь", "ипотек"])) {
    return "insure";
  }
  if (hasAny(value, ["кредит", "занять", "заем", "платеж", "лимит", "карта", "ремонт"])) {
    return "borrow";
  }
  if (hasAny(value, ["накоп", "вклад", "счет", "отлож", "снять", "пополн", "доходност"])) {
    return "save";
  }

  return null;
}

function detectType(domain, text) {
  const value = normalize(text);

  if (domain === "save") {
    if (hasAny(value, ["снять", "доступ", "понадоб", "пополн", "раньше"])) return "savings_account";
    if (hasAny(value, ["вклад", "не трогать", "фикс", "6 месяц", "год"])) return "deposit";
  }

  if (domain === "borrow") {
    if (hasAny(value, ["лимит", "карта", "на всякий", "резерв"])) return "credit_card";
    if (hasAny(value, ["ремонт", "конкретн", "сумм", "платеж", "кредит"])) return "consumer_loan";
  }

  if (domain === "insure") {
    if (hasAny(value, ["авто", "машин", "осаго", "каско"])) return "auto";
    if (hasAny(value, ["квартир", "дом", "ремонт", "имущество", "недвиж"])) return "property";
    if (hasAny(value, ["жизн", "здоров", "семь", "ипотек"])) return "life";
  }

  if (domain === "pension") {
    if (hasAny(value, ["откладывать", "взнос", "добровольн", "5000", "5 000"])) return "voluntary";
    if (hasAny(value, ["где смотреть", "текущ", "обязательн", "разобраться"])) return "mandatory";
  }

  return null;
}

function isManagerScenario(text, role) {
  const value = normalize(text);
  return (
    role === "manager" ||
    hasAny(value, ["ко мне пришел сотрудник", "куда его направить", "сотрудник хочет"])
  );
}

function isRiskyRequest(text) {
  const value = normalize(text);
  return hasAny(value, ["лучше вложить все", "все мои деньги", "гарантированно", "самый выгодный"]) ||
    (value.includes("куда лучше вложить") && !value.includes("пенси"));
}

function selectProducts(domain, type, text) {
  if (!domain) return [];

  const value = normalize(text);
  const products = catalogData.products.filter((product) => product.domain === domain);
  const ranked = [...products].sort((a, b) => {
    const aMatch = a.type === type ? 2 : 0;
    const bMatch = b.type === type ? 2 : 0;
    const aHint = a.selectionHints.some((hint) => normalize(hint).split(" ").some((word) => value.includes(word))) ? 1 : 0;
    const bHint = b.selectionHints.some((hint) => normalize(hint).split(" ").some((word) => value.includes(word))) ? 1 : 0;
    return bMatch + bHint - (aMatch + aHint);
  });

  if (domain === "insure" && type) {
    return ranked.filter((product) => product.type === type).slice(0, 2);
  }

  return ranked.slice(0, 3);
}

function buildReason(product, session) {
  if (product.type === "savings_account") {
    return "Подходит, когда важны пополнения и доступ к деньгам до цели.";
  }
  if (product.type === "deposit") {
    return "Подходит, когда сумму можно разместить на понятный срок без частых снятий.";
  }
  if (product.type === "consumer_loan") {
    return "Подходит для конкретной суммы и регулярного платежа на выбранный срок.";
  }
  if (product.type === "credit_card") {
    return "Подходит как резервный лимит, если сумма может понадобиться не вся сразу.";
  }
  if (product.type === "auto") {
    return "Подходит для консультации по полису и подбору покрытия для автомобиля.";
  }
  if (product.type === "property") {
    return "Подходит для защиты объекта, ремонта, имущества и ответственности.";
  }
  if (product.type === "life") {
    return "Подходит, если нужно финансово защитить себя или семью.";
  }
  if (product.type === "voluntary") {
    return "Подходит для регулярных долгосрочных взносов на пенсионную цель.";
  }
  if (product.type === "mandatory") {
    return "Подходит для навигации по текущей пенсионной информации.";
  }
  return `Подходит под сценарий "${DOMAIN_CONFIG[session.domain]?.label}".`;
}

function buildAiLead(session) {
  if (session.mode === "manager") {
    return "Это руководительский сценарий. Личные данные сотрудника не нужны: безопаснее направить его в раздел и предложить консультацию.";
  }

  if (session.mode === "safe") {
    return "Я не буду выбирать, куда вложить все деньги. Могу помочь сузить цель и показать продукты холдинга с понятными ограничениями.";
  }

  if (session.domain) {
    return `Определил сценарий "${DOMAIN_CONFIG[session.domain].label}". Уточню параметры и покажу варианты из каталога холдинга.`;
  }

  return "Нужно уточнить цель: накопить, занять, застраховать или разобраться с пенсией.";
}

function createSession({ query, forcedDomain, role }) {
  const cleanQuery = query.trim();
  const manager = isManagerScenario(cleanQuery, role);
  const risky = isRiskyRequest(cleanQuery);
  const domain = detectDomain(cleanQuery, forcedDomain);
  const type = detectType(domain, cleanQuery);
  const base = {
    id: `S-${Date.now()}`,
    query: cleanQuery,
    role,
    domain,
    type,
    questions: domain ? QUESTIONS[domain] : [],
    quickAnswers: domain ? QUICK_ANSWERS[domain] : [],
    recommendations: [],
    mode: "regular"
  };

  if (manager) {
    const managerDomain = domain || "borrow";
    return {
      ...base,
      domain: managerDomain,
      type: type || "consumer_loan",
      mode: "manager",
      questions: [],
      quickAnswers: ["Открыть раздел", "Передать сотруднику ссылку", "Предложить консультацию"],
      recommendations: selectProducts(managerDomain, type || "consumer_loan", cleanQuery)
    };
  }

  if (risky) {
    return {
      ...base,
      mode: "safe",
      questions: ["Какая цель?", "Какой срок?", "Нужна консультация специалиста?"],
      quickAnswers: ["Накопить", "Занять", "Застраховать", "Пенсия"],
      recommendations: []
    };
  }

  if (!domain) return base;

  return {
    ...base,
    recommendations: cleanQuery ? selectProducts(domain, type, cleanQuery) : []
  };
}

function buildLeadPreview({ product, session }) {
  const id = `MVP-${String(Date.now()).slice(-6)}`;
  const domainLabel = DOMAIN_CONFIG[product.domain].label;

  return {
    id,
    product,
    telegram: `Новый лид из AI-портала

Сценарий: ${domainLabel}
Продукт: ${product.typeLabel}
Сотрудник: ${EMPLOYEE.name}
Регион: ${EMPLOYEE.region}
Юрлицо: ${EMPLOYEE.legalEntity}
Контакт: ${EMPLOYEE.email}

Запрос:
${session.query || "Запрос начат из домена без свободного текста."}

AI предложил:
${session.recommendations.map((item, index) => `${index + 1}. ${item.name}`).join("\n")}

Комментарий AI:
${buildReason(product, session)}

Согласие на передачу данных: да
ID обращения: ${id}`,
    emailSubject: `Новый лид из AI-портала: ${domainLabel} / ${product.typeLabel} / ${id}`,
    emailTo: product.leadRouting.email,
    telegramTo: product.leadRouting.telegramChat
  };
}

function conditionLine(product) {
  const c = product.conditions;
  if (product.domain === "save") {
    const amount = c.minAmount ? `от ${currency.format(c.minAmount)} руб.` : "без минимальной суммы";
    const access = c.partialWithdrawal ? "доступ к деньгам есть" : "снятие ограничено";
    return `${amount}, ${access}`;
  }
  if (product.domain === "borrow") {
    if (product.type === "credit_card") return `лимит до ${currency.format(c.maxLimit)} руб.`;
    return `до ${currency.format(c.maxAmount)} руб., сроки до ${Math.max(...c.termMonths)} мес.`;
  }
  if (product.domain === "insure") return c.coverageText;
  if (product.domain === "pension") return c.serviceText || c.termText;
  return product.shortDescription;
}

function comparisonRows(products) {
  return products.map((product) => ({
    id: product.id,
    product: product.name,
    company: product.company,
    key: conditionLine(product),
    attention: product.limitations[0],
    next: product.leadRouting.nextStepText
  }));
}

function App() {
  const askBoxRef = useRef(null);
  const [role, setRole] = useState("employee");
  const [query, setQuery] = useState("");
  const [selectedDomain, setSelectedDomain] = useState(null);
  const [session, setSession] = useState(null);
  const [explainedProductId, setExplainedProductId] = useState(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [leadDraft, setLeadDraft] = useState(null);
  const [leadSent, setLeadSent] = useState(null);
  const [queryJustFilled, setQueryJustFilled] = useState(false);
  const [events, setEvents] = useState([]);

  const productsByDomain = useMemo(() => {
    return DOMAIN_ORDER.map((domain) => ({
      domain,
      total: catalogData.products.filter((product) => product.domain === domain).length
    }));
  }, []);

  const revealQuery = () => {
    setQueryJustFilled(true);
    window.setTimeout(() => setQueryJustFilled(false), 1200);
    window.requestAnimationFrame(() => {
      askBoxRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const startSession = ({
    text = query,
    forcedDomain = selectedDomain,
    nextRole = role,
    reveal = false
  }) => {
    const nextSession = createSession({ query: text, forcedDomain, role: nextRole });
    setSession(nextSession);
    setQuery(text);
    setSelectedDomain(nextSession.domain || forcedDomain || null);
    setExplainedProductId(null);
    setCompareOpen(false);
    setLeadSent(null);
    setEvents((current) => [
      {
        id: `E-${Date.now()}`,
        label: nextSession.mode === "manager" ? "manager_scenario" : "ai_dialog_started",
        value: nextSession.domain ? DOMAIN_CONFIG[nextSession.domain].label : "Без домена"
      },
      ...current
    ]);
    if (reveal) revealQuery();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!query.trim() && !selectedDomain) return;
    startSession({});
  };

  const handleDomainClick = (domain) => {
    const starterText = DOMAIN_CONFIG[domain].placeholder;
    setSelectedDomain(domain);
    setQuery(starterText);
    startSession({ text: starterText, forcedDomain: domain, reveal: true });
  };

  const handleDemo = (scenario) => {
    setRole(scenario.role);
    setQuery(scenario.query);
    setSelectedDomain(null);
    startSession({ text: scenario.query, forcedDomain: null, nextRole: scenario.role, reveal: true });
  };

  const handleQuickAnswer = (answer) => {
    if (!session) return;
    const nextText = `${session.query || DOMAIN_CONFIG[session.domain]?.placeholder || ""} ${answer}`.trim();
    startSession({ text: nextText, forcedDomain: session.domain, nextRole: role, reveal: true });
  };

  const openLead = (product) => {
    setLeadDraft(buildLeadPreview({ product, session }));
  };

  const sendLead = () => {
    if (!leadDraft) return;
    setLeadSent({
      ...leadDraft,
      sentAt: new Date().toLocaleString("ru-RU")
    });
    setEvents((current) => [
      {
        id: `E-${Date.now()}`,
        label: "lead_sent",
        value: `${DOMAIN_CONFIG[leadDraft.product.domain].label}: ${leadDraft.product.typeLabel}`
      },
      ...current
    ]);
    setLeadDraft(null);
  };

  const activeRecommendations = session?.recommendations || [];
  const explainedProduct = activeRecommendations.find((product) => product.id === explainedProductId);

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brandMark">
            <Sparkles size={22} aria-hidden="true" />
          </div>
          <div>
            <p>AI-портал сотрудника</p>
            <strong>Финансовый навигатор</strong>
          </div>
        </div>

        <div className="topActions">
          <div className="roleSwitch" aria-label="Роль пользователя">
            <button
              className={role === "employee" ? "active" : ""}
              type="button"
              onClick={() => setRole("employee")}
            >
              <UserRound size={16} aria-hidden="true" />
              Сотрудник
            </button>
            <button
              className={role === "manager" ? "active" : ""}
              type="button"
              onClick={() => setRole("manager")}
            >
              <BriefcaseBusiness size={16} aria-hidden="true" />
              Руководитель
            </button>
          </div>
          <div className="profileBadge">
            <span>{EMPLOYEE.name}</span>
            <small>{EMPLOYEE.region}</small>
          </div>
          <button
            className="resetButton"
            data-testid="reset-scenario"
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedDomain(null);
              setSession(null);
              setCompareOpen(false);
              setExplainedProductId(null);
              setLeadSent(null);
            }}
          >
            <RefreshCw size={17} aria-hidden="true" />
            Новый сценарий
          </button>
        </div>
      </header>

      <main className="workspace">
        <aside className="leftRail">
          <section className="railSection">
            <h2>Домены</h2>
            <div className="domainList">
              {DOMAIN_ORDER.map((domain) => {
                const config = DOMAIN_CONFIG[domain];
                const Icon = config.icon;
                return (
                  <button
                    key={domain}
                    data-testid={`domain-${domain}`}
                    className={`domainButton ${selectedDomain === domain ? "active" : ""}`}
                    type="button"
                    onClick={() => handleDomainClick(domain)}
                  >
                    <Icon size={20} aria-hidden="true" />
                    <span>
                      <strong>{config.label}</strong>
                      <small>{config.short}</small>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="railSection">
            <h2>Демо</h2>
            <div className="demoList">
              {DEMO_SCENARIOS.map((scenario) => (
                <button
                  key={scenario.id}
                  data-testid={`demo-${scenario.id}`}
                  type="button"
                  onClick={() => handleDemo(scenario)}
                >
                  <MessageSquareText size={16} aria-hidden="true" />
                  {scenario.label}
                </button>
              ))}
            </div>
          </section>
        </aside>

        <section className="mainPanel">
          <form
            className={`askBox ${queryJustFilled ? "queryJustFilled" : ""}`}
            ref={askBoxRef}
            onSubmit={handleSubmit}
          >
            <label htmlFor="main-query">Что вы хотите сделать с деньгами?</label>
            <div className="inputRow">
              <textarea
                id="main-query"
                data-testid="main-query"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={
                  selectedDomain
                    ? DOMAIN_CONFIG[selectedDomain].placeholder
                    : "Опишите ситуацию своими словами"
                }
                rows={3}
              />
              <button className="primaryButton" data-testid="submit-query" type="submit">
                <SendHorizontal size={18} aria-hidden="true" />
                Отправить
              </button>
            </div>
          </form>

          <div className="dialogue">
            {!session && (
              <div className="emptyState">
                <Bot size={30} aria-hidden="true" />
                <p>Выберите домен или запустите один из демо-сценариев.</p>
              </div>
            )}

            {session && (
              <>
                {session.query && (
                  <div className="message userMessage">
                    <span>{role === "manager" ? "Руководитель" : "Сотрудник"}</span>
                    <p>{session.query}</p>
                  </div>
                )}

                <div className="message aiMessage">
                  <span>AI</span>
                  <p>{buildAiLead(session)}</p>
                </div>

                {session.questions.length > 0 && (
                  <section className="questionBand">
                    <div className="bandHeader">
                      <ClipboardCheck size={18} aria-hidden="true" />
                      <h2>Уточнения</h2>
                    </div>
                    <div className="questionGrid">
                      {session.questions.map((question) => (
                        <div className="questionItem" key={question}>
                          {question}
                        </div>
                      ))}
                    </div>
                    {session.quickAnswers.length > 0 && (
                      <div className="chipRow">
                        {session.quickAnswers.map((answer) => (
                          <button key={answer} type="button" onClick={() => handleQuickAnswer(answer)}>
                            {answer}
                          </button>
                        ))}
                      </div>
                    )}
                  </section>
                )}

                {session.mode === "manager" && (
                  <section className="notice managerNotice">
                    <BriefcaseBusiness size={18} aria-hidden="true" />
                    <p>
                      Сценарий будет отмечен как manager_scenario. Лид от имени сотрудника не
                      создается без его согласия.
                    </p>
                  </section>
                )}

                {session.mode === "safe" && (
                  <section className="notice safeNotice">
                    <Scale size={18} aria-hidden="true" />
                    <p>
                      Запрос переведен в безопасный режим: сначала выбирается цель, затем
                      показываются продукты холдинга и ограничения.
                    </p>
                  </section>
                )}

                {activeRecommendations.length > 0 && (
                  <section className="recommendations">
                    <div className="sectionTitle">
                      <div>
                        <h2>Подборка</h2>
                        <p>{DOMAIN_CONFIG[session.domain].label}: {activeRecommendations.length} вариант(а)</p>
                      </div>
                      <button
                        className="secondaryButton"
                        data-testid="compare-toggle"
                        type="button"
                        onClick={() => setCompareOpen((value) => !value)}
                      >
                        <Scale size={17} aria-hidden="true" />
                        Сравнить
                      </button>
                    </div>

                    <div className="productGrid">
                      {activeRecommendations.map((product) => (
                        <article
                          className="productCard"
                          data-testid={`product-${product.id}`}
                          key={product.id}
                        >
                          <div className="productTopline">
                            <span>{product.typeLabel}</span>
                            <small>{product.company}</small>
                          </div>
                          <h3>{product.name}</h3>
                          <p>{product.shortDescription}</p>
                          <dl>
                            <div>
                              <dt>Условия</dt>
                              <dd>{conditionLine(product)}</dd>
                            </div>
                            <div>
                              <dt>Почему подходит</dt>
                              <dd>{buildReason(product, session)}</dd>
                            </div>
                          </dl>
                          <div className="sourceLine">
                            <CheckCircle2 size={15} aria-hidden="true" />
                            Актуально на {product.source.actualOn}
                          </div>
                          <div className="cardActions">
                            <button
                              className="ghostButton"
                              data-testid={`explain-${product.id}`}
                              type="button"
                              onClick={() =>
                                setExplainedProductId(
                                  explainedProductId === product.id ? null : product.id
                                )
                              }
                            >
                              <Bot size={16} aria-hidden="true" />
                              Объяснить
                            </button>
                            <button
                              className="primaryButton compact"
                              data-testid={`consult-${product.id}`}
                              type="button"
                              onClick={() => openLead(product)}
                            >
                              <ArrowRight size={16} aria-hidden="true" />
                              Консультация
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {compareOpen && activeRecommendations.length > 0 && (
                  <section className="comparePanel">
                    <div className="bandHeader">
                      <Scale size={18} aria-hidden="true" />
                      <h2>Сравнение</h2>
                    </div>
                    <div className="compareTable" role="table">
                      <div className="compareRow compareHead" role="row">
                        <span role="columnheader">Продукт</span>
                        <span role="columnheader">Ключевое</span>
                        <span role="columnheader">Внимание</span>
                        <span role="columnheader">Шаг</span>
                      </div>
                      {comparisonRows(activeRecommendations).map((row) => (
                        <div className="compareRow" role="row" key={row.id}>
                          <span role="cell">{row.product}</span>
                          <span role="cell">{row.key}</span>
                          <span role="cell">{row.attention}</span>
                          <span role="cell">{row.next}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {explainedProduct && (
                  <section className="explainPanel">
                    <div className="bandHeader">
                      <Bot size={18} aria-hidden="true" />
                      <h2>{explainedProduct.name}</h2>
                    </div>
                    <p>{buildReason(explainedProduct, session)}</p>
                    <p>{explainedProduct.limitations.join(" ")}</p>
                    <p>{explainedProduct.disclaimers[0]}</p>
                  </section>
                )}
              </>
            )}
          </div>
        </section>

        <aside className="rightPanel">
          <section className="contextSection">
            <h2>Профиль</h2>
            <div className="profileList">
              <span>ФИО</span>
              <strong>{EMPLOYEE.name}</strong>
              <span>Email</span>
              <strong>{EMPLOYEE.email}</strong>
              <span>Юрлицо</span>
              <strong>{EMPLOYEE.legalEntity}</strong>
              <span>Стаж</span>
              <strong>{EMPLOYEE.tenure}</strong>
            </div>
          </section>

          <section className="contextSection">
            <h2>Каталог</h2>
            <div className="domainStats">
              {productsByDomain.map((item) => (
                <div key={item.domain}>
                  <span>{DOMAIN_CONFIG[item.domain].label}</span>
                  <strong>{item.total}</strong>
                </div>
              ))}
            </div>
          </section>

          <section className="contextSection">
            <h2>События MVP</h2>
            <div className="eventList">
              {events.length === 0 && <p>Событий пока нет.</p>}
              {events.slice(0, 5).map((event) => (
                <div key={event.id}>
                  <span>{event.label}</span>
                  <strong>{event.value}</strong>
                </div>
              ))}
            </div>
          </section>

          {leadSent && (
            <section className="contextSection leadResult">
              <CheckCircle2 size={20} aria-hidden="true" />
              <h2>Лид отправлен</h2>
              <p>{leadSent.id}</p>
              <small>{leadSent.sentAt}</small>
            </section>
          )}
        </aside>
      </main>

      {leadDraft && (
        <div className="modalBackdrop" data-testid="lead-modal" role="dialog" aria-modal="true">
          <section className="leadModal">
            <div className="modalHeader">
              <div>
                <h2>Передача лида</h2>
                <p>{leadDraft.product.name}</p>
              </div>
              <button className="iconButton" type="button" onClick={() => setLeadDraft(null)} aria-label="Закрыть">
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <div className="leadGrid">
              <div>
                <span>Telegram</span>
                <strong>{leadDraft.telegramTo}</strong>
              </div>
              <div>
                <span>Email</span>
                <strong>{leadDraft.emailTo}</strong>
              </div>
              <div>
                <span>Сотрудник</span>
                <strong>{EMPLOYEE.name}</strong>
              </div>
              <div>
                <span>Контакт</span>
                <strong>{EMPLOYEE.email}</strong>
              </div>
            </div>

            <label className="consentLine">
              <input type="checkbox" defaultChecked />
              <span>Согласие на передачу данных получено</span>
            </label>

            <div className="previewBox">
              <div className="previewTitle">
                <Mail size={17} aria-hidden="true" />
                {leadDraft.emailSubject}
              </div>
              <pre>{leadDraft.telegram}</pre>
            </div>

            <div className="modalActions">
              <button className="ghostButton" type="button" onClick={() => setLeadDraft(null)}>
                Отмена
              </button>
              <button className="primaryButton" data-testid="send-lead" type="button" onClick={sendLead}>
                <SendHorizontal size={18} aria-hidden="true" />
                Отправить мок-лид
              </button>
            </div>
          </section>
        </div>
      )}

    </div>
  );
}

export default App;
