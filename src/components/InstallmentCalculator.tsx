import { useState, useMemo } from "react";
import { Calculator, CreditCard, Banknote, ChevronDown, Star } from "lucide-react";

const RATES_WITH_DOWNPAYMENT: Record<number, number> = {
  3: 15, 4: 16, 5: 17, 6: 21, 7: 24, 8: 27, 9: 30, 10: 33, 11: 36, 12: 40,
};

const RATES_WITHOUT_DOWNPAYMENT: Record<number, number> = {
  3: 20, 4: 23, 5: 25, 6: 27, 7: 31, 8: 33, 9: 36, 10: 38, 11: 44, 12: 48,
};



const roundTo50 = (n: number) => Math.round(n / 50) * 50;

const formatNumber = (n: number) =>
  new Intl.NumberFormat("ru-RU").format(Math.round(n));

export default function InstallmentCalculator() {
  const [price, setPrice] = useState<string>("");
  const [months, setMonths] = useState(6);
  const [withDown, setWithDown] = useState(true);
  const [downPaymentInput, setDownPaymentInput] = useState<string>("");
  const [showTerms, setShowTerms] = useState(false);

  const numPrice = Number(price.replace(/\s/g, "")) || 0;
  const numDownPayment = Number(downPaymentInput.replace(/\s/g, "")) || 0;

  const result = useMemo(() => {
    if (!numPrice) return null;
    const rates = withDown ? RATES_WITH_DOWNPAYMENT : RATES_WITHOUT_DOWNPAYMENT;
    const markup = rates[months] / 100;
    const downPayment = withDown ? Math.min(numDownPayment, numPrice) : 0;
    const remaining = numPrice - downPayment;
    const totalWithMarkup = remaining * (1 + markup);
    const monthly = roundTo50(totalWithMarkup / months);
    const downPercent = numPrice > 0 ? (downPayment / numPrice) * 100 : 0;
    return {
      downPayment,
      downPercent,
      totalWithMarkup: totalWithMarkup + downPayment,
      monthly,
      markup: rates[months],
    };
  }, [numPrice, months, withDown, numDownPayment]);

  const handlePriceInput = (val: string) => {
    const digits = val.replace(/\D/g, "");
    setPrice(digits);
  };

  const handleDownPaymentInput = (val: string) => {
    const digits = val.replace(/\D/g, "");
    setDownPaymentInput(digits);
  };

  const displayPrice = price
    ? new Intl.NumberFormat("ru-RU").format(Number(price))
    : "";

  const displayDownPayment = downPaymentInput
    ? new Intl.NumberFormat("ru-RU").format(Number(downPaymentInput))
    : "";


  return (
    <div className="w-full max-w-lg mx-auto">
      {/* Header */}
      <div className="text-center mb-8 animate-fade-in-up">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary mb-4 shadow-lg shadow-primary/20">
          <Star className="w-8 h-8 text-gold" />
        </div>
        <h1 className="text-3xl font-bold text-foreground tracking-tight">
          Исламская рассрочка Yusra
        </h1>
      </div>

      {/* Card */}
      <div className="bg-card rounded-2xl border border-border shadow-xl shadow-primary/5 overflow-hidden">
        {/* Type toggle */}
        <div className="p-1.5 m-5 mb-0 bg-secondary rounded-xl flex gap-1">
          <button
            onClick={() => setWithDown(true)}
            className={`flex-1 py-3 px-4 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
              withDown
                ? "bg-primary text-primary-foreground shadow-md"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Banknote className="w-4 h-4" />
            Со взносом
          </button>
          <button
            onClick={() => setWithDown(false)}
            className={`flex-1 py-3 px-4 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
              !withDown
                ? "bg-primary text-primary-foreground shadow-md"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <CreditCard className="w-4 h-4" />
            Без взноса
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Price input */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
              Стоимость товара
            </label>
            <div className="relative">
              <input
                type="text"
                inputMode="numeric"
                value={displayPrice}
                onChange={(e) => handlePriceInput(e.target.value)}
                placeholder="Введите сумму"
                className="w-full h-14 px-4 pr-12 bg-secondary border-2 border-transparent rounded-xl text-xl font-bold text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-gold transition-colors"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold">
                ₽
              </span>
            </div>
          </div>

          {/* Down payment input - only when withDown */}
          {withDown && (
            <div className="animate-fade-in-up">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
                Первый взнос
                {result && numPrice > 0 && numDownPayment > 0 && (
                  <span className="text-gold ml-1 normal-case">
                    ({result.downPercent.toFixed(0)}% от стоимости)
                  </span>
                )}
              </label>
              <div className="relative">
                <input
                  type="text"
                  inputMode="numeric"
                  value={displayDownPayment}
                  onChange={(e) => handleDownPaymentInput(e.target.value)}
                  placeholder="Введите сумму взноса"
                  className="w-full h-14 px-4 pr-12 bg-secondary border-2 border-transparent rounded-xl text-xl font-bold text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-gold transition-colors"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold">
                  ₽
                </span>
              </div>
              {numDownPayment > 0 && numPrice > 0 && numDownPayment >= numPrice && (
                <p className="text-xs text-destructive mt-1">Взнос не может быть больше стоимости товара</p>
              )}
            </div>
          )}

          {/* Month selector */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
              Срок рассрочки — {months} мес.
            </label>
            <div className="grid grid-cols-5 gap-1.5">
              {Object.keys(withDown ? RATES_WITH_DOWNPAYMENT : RATES_WITHOUT_DOWNPAYMENT).map((m) => {
                const mon = Number(m);
                return (
                  <button
                    key={mon}
                    onClick={() => setMonths(mon)}
                    className={`py-2.5 rounded-lg text-sm font-semibold transition-all ${
                      months === mon
                        ? "bg-gold text-accent-foreground shadow-md shadow-gold/30 scale-105"
                        : "bg-secondary text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    {mon}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Results */}
          {result && numPrice > 0 && (
            <div className="space-y-3 animate-fade-in-up">
              <div className="h-px bg-border" />

              {withDown && (
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm text-muted-foreground">
                    Первый взнос ({result.downPercent.toFixed(0)}%)
                  </span>
                  <span className="font-bold text-foreground">
                    {formatNumber(result.downPayment)} ₽
                  </span>
                </div>
              )}

              <div className="flex justify-between items-center py-2">
                <span className="text-sm text-muted-foreground">
                  Наценка
                </span>
                <span className="font-semibold text-emerald-light">
                  {result.markup}%
                </span>
              </div>

              <div className="flex justify-between items-center py-2">
                <span className="text-sm text-muted-foreground">
                  Итого к оплате
                </span>
                <span className="font-bold text-foreground">
                  {formatNumber(result.totalWithMarkup)} ₽
                </span>
              </div>

              <div className="h-px bg-border" />

              {/* Monthly highlight */}
              <div className="bg-primary rounded-xl p-5 text-center geometric-pattern">
                <p className="text-primary-foreground/70 text-xs uppercase tracking-wider mb-1">
                  Ежемесячный платёж
                </p>
                <p className="text-4xl font-extrabold text-gold">
                  {formatNumber(result.monthly)}
                  <span className="text-lg ml-1 text-gold-light">₽/мес</span>
                </p>
                <p className="text-primary-foreground/50 text-xs mt-2">
                  на {months} месяцев
                </p>
              </div>
            </div>
          )}

          {/* Rate table toggle */}
          <button
            onClick={() => setShowTerms(!showTerms)}
            className="w-full flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors py-2"
          >
            <Calculator className="w-4 h-4" />
            Таблица наценок
            <ChevronDown
              className={`w-4 h-4 transition-transform ${showTerms ? "rotate-180" : ""}`}
            />
          </button>

          {showTerms && (
            <div className="bg-secondary rounded-xl overflow-hidden animate-fade-in-up">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-3 text-xs text-muted-foreground font-semibold">
                      Срок
                    </th>
                    <th className="text-right p-3 text-xs text-muted-foreground font-semibold">
                      Со взносом
                    </th>
                    <th className="text-right p-3 text-xs text-muted-foreground font-semibold">
                      Без взноса
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => (
                    <tr
                      key={m}
                      className={`border-b border-border/50 transition-colors ${
                        m === months ? "bg-gold/10" : ""
                      }`}
                    >
                      <td className="p-3 font-medium text-foreground">
                        {m} мес
                      </td>
                      <td className="p-3 text-right font-semibold text-foreground">
                        {RATES_WITH_DOWNPAYMENT[m]}%
                      </td>
                      <td className="p-3 text-right font-semibold text-foreground">
                        {RATES_WITHOUT_DOWNPAYMENT[m]}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="text-center mt-6 space-y-2">
        <p className="text-xs text-muted-foreground">
          Оформление за 5–15 минут через WhatsApp
        </p>
        <p className="text-xs text-muted-foreground/60">
          Паспорт + номера покупателя и поручителя
        </p>
      </div>
    </div>
  );
}
